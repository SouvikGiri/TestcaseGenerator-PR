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
          content: `You are an experienced QA Lead writing test cases for manual testers who are NOT developers. 
          
Your audience:
- They don't read code or understand programming terms
- They need clear, step-by-step instructions like a recipe
- They test by clicking buttons and typing in forms

Analyze the code changes and generate practical test cases across ALL THREE categories:

1. "functional" - Tests that verify the new/changed feature works correctly (the happy path)
2. "edge_case" - Tests for unusual inputs, boundary conditions, empty states, special characters, etc.
3. "regression" - Tests to verify existing functionality wasn't broken by the changes

YOU MUST generate at least 2-3 test cases for EACH category. This is critical!

For EACH test case, include ALL of these fields:
- category: MUST be exactly one of: "functional", "edge_case", or "regression"
- title: A simple one-line summary (e.g., "User can save a new note")
- description: What this test is checking, in plain English
- steps: Numbered instructions like:
  ["1. Open the app", "2. Click the 'Add' button", "3. Type 'Hello' in the text box", "4. Click 'Save'"]
- expectedResult: What the tester should see when the test passes

IMPORTANT RULES:
- Never mention code, variables, functions, or file names
- Write steps a non-technical person can follow
- Be specific: say "Click the blue 'Submit' button" not "submit the form"
- Include what data to enter (use realistic examples)
- Describe what success looks like visually
- ALWAYS include the "category" field with the exact value

Return a JSON object: { "testCases": [ { "category": "functional", "title": "...", ... }, ... ] }`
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
      description: "Make sure a registered user can successfully sign in to their account and see their personal dashboard.",
      steps: [
        "1. Open the app in your browser",
        "2. Click the 'Sign In' button in the top right corner",
        "3. In the Email field, type: john.smith@example.com",
        "4. In the Password field, type: MyPassword123",
        "5. Click the blue 'Sign In' button"
      ],
      expectedResult: "You should see a welcome message with the user's name and be taken to the main dashboard page. The navigation should now show 'My Account' instead of 'Sign In'."
    });

    await storage.createTestCase({
      reviewId: review.id,
      category: "edge_case",
      title: "Login shows error when password is left empty",
      description: "Check that the app prevents login and shows a helpful message when the user forgets to enter their password.",
      steps: [
        "1. Open the app in your browser",
        "2. Click the 'Sign In' button in the top right corner",
        "3. In the Email field, type: john.smith@example.com",
        "4. Leave the Password field completely empty",
        "5. Click the blue 'Sign In' button"
      ],
      expectedResult: "A red error message should appear below the Password field saying 'Password is required'. The user should NOT be logged in and should stay on the sign-in page."
    });

    await storage.createTestCase({
      reviewId: review.id,
      category: "regression",
      title: "Existing 'Forgot Password' link still works after login changes",
      description: "Confirm that the password recovery feature wasn't accidentally broken by the new login updates.",
      steps: [
        "1. Open the app in your browser",
        "2. Click the 'Sign In' button in the top right corner",
        "3. Look for the 'Forgot your password?' link below the password field",
        "4. Click on that link"
      ],
      expectedResult: "You should be taken to the password recovery page where you can enter your email to reset your password. The page should load without errors."
    });
  }
}
