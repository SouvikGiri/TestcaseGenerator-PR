import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./replit_integrations/audio/client"; // Reusing the OpenAI client from the integration

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Create a review
  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      
      // Basic parsing of PR URL if provided to extract owner/repo/number
      let repositoryOwner = null;
      let repositoryName = null;
      let prNumber = null;
      let title = "Manual Diff Analysis";

      if (input.prUrl) {
        try {
          const url = new URL(input.prUrl);
          const parts = url.pathname.split('/').filter(Boolean);
          if (parts.length >= 4 && parts[2] === 'pull') {
            repositoryOwner = parts[0];
            repositoryName = parts[1];
            prNumber = parseInt(parts[3]);
            title = `PR #${prNumber}: ${repositoryOwner}/${repositoryName}`;
          }
        } catch (e) {
          // invalid url, just ignore specific parsing
        }
      }

      const review = await storage.createReview({
        prUrl: input.prUrl,
        diffContent: input.diffContent,
        repositoryOwner,
        repositoryName,
        prNumber,
        title,
        status: "pending"
      });

      // Trigger analysis immediately (could be a background job in a real app)
      // For now, we'll just start it and let the client poll or see status update
      analyzeReview(review.id, input.diffContent || "", input.prUrl || "");

      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get a review details
  app.get(api.reviews.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const review = await storage.getReview(id);
    
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const testCases = await storage.getTestCasesByReviewId(id);
    
    res.json({ review, testCases });
  });

  // List reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const reviews = await storage.listReviews();
    res.json(reviews);
  });

  // Seed the database if empty
  await seedDatabase();

  return httpServer;
}

// Background analysis function
async function analyzeReview(reviewId: number, diffContent: string, prUrl: string) {
  try {
    await storage.updateReviewStatus(reviewId, "processing");
    
    let contentToAnalyze = diffContent;
    
    // If no diff provided but URL is, we would typically fetch from GitHub here.
    // Since we don't have the GitHub integration fully authorized yet, we'll rely on diffContent.
    // Or we could try to fetch the public diff if the repo is public.
    if (!contentToAnalyze && prUrl) {
       // Attempt to fetch public diff
       try {
         // Appending .diff to a GitHub PR URL gets the raw diff
         const diffUrl = prUrl.endsWith('.diff') ? prUrl : `${prUrl}.diff`;
         const response = await fetch(diffUrl);
         if (response.ok) {
           contentToAnalyze = await response.text();
         } else {
           throw new Error("Could not fetch diff from URL. Please ensure it is public or paste the diff manually.");
         }
       } catch (e) {
          await storage.updateReviewStatus(reviewId, "failed");
          return;
       }
    }

    if (!contentToAnalyze) {
        await storage.updateReviewStatus(reviewId, "failed");
        return;
    }

    // Call OpenAI
    const response = await openai.chat.completions.create({
      model: "gpt-5.2", // Using the best model for code analysis
      messages: [
        {
          role: "system",
          content: `You are a QA Lead. Analyze the following git diff and generate a comprehensive test plan.
          Focus on:
          1. Functional Tests: What core features are changed?
          2. Edge Cases: Boundary conditions, null checks, error handling.
          3. Regression Tests: What existing functionality might break?

          Return a JSON object with a "testCases" array. Each item should have:
          - category: "functional", "edge_case", or "regression"
          - title: Short title
          - description: Detailed description
          - steps: Array of strings for steps to reproduce/test
          - expectedResult: What should happen
          `
        },
        {
          role: "user",
          content: `Here is the diff:\n\n${contentToAnalyze.substring(0, 50000)}` // Limit context if needed
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    if (result.testCases && Array.isArray(result.testCases)) {
      for (const tc of result.testCases) {
        await storage.createTestCase({
          reviewId,
          category: tc.category || "functional",
          title: tc.title || "Untitled Test",
          description: tc.description || "",
          steps: Array.isArray(tc.steps) ? tc.steps : [],
          expectedResult: tc.expectedResult || ""
        });
      }
    }

    await storage.updateReviewStatus(reviewId, "completed");

  } catch (error) {
    console.error("Analysis failed:", error);
    await storage.updateReviewStatus(reviewId, "failed");
  }
}

// Seed function
export async function seedDatabase() {
  const existingReviews = await storage.listReviews();
  if (existingReviews.length === 0) {
    const review = await storage.createReview({
      title: "Example PR: Add Login Feature",
      repositoryOwner: "acme",
      repositoryName: "web-app",
      prNumber: 101,
      prUrl: "https://github.com/acme/web-app/pull/101",
      diffContent: "mock diff",
      status: "completed"
    });

    await storage.createTestCase({
      reviewId: review.id,
      category: "functional",
      title: "User can log in with valid credentials",
      description: "Verify that a registered user can log in successfully.",
      steps: ["Navigate to /login", "Enter valid email", "Enter valid password", "Click Submit"],
      expectedResult: "User is redirected to dashboard"
    });

    await storage.createTestCase({
      reviewId: review.id,
      category: "edge_case",
      title: "Login with empty password",
      description: "Verify validation for required fields.",
      steps: ["Navigate to /login", "Enter email", "Leave password empty", "Click Submit"],
      expectedResult: "Error message 'Password is required' appears"
    });
  }
}
