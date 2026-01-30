import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  prUrl: text("pr_url"),
  repositoryOwner: text("repository_owner"),
  repositoryName: text("repository_name"),
  prNumber: integer("pr_number"),
  title: text("title"),
  diffContent: text("diff_content"), // Store the diff here if fetched or pasted
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
});

export const testCases = pgTable("test_cases", {
  id: serial("id").primaryKey(),
  reviewId: integer("review_id").notNull().references(() => reviews.id),
  category: text("category").notNull(), // functional, edge_case, regression
  title: text("title").notNull(),
  description: text("description").notNull(),
  steps: jsonb("steps").$type<string[]>(), // Array of strings
  expectedResult: text("expected_result").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===

export const insertReviewSchema = createInsertSchema(reviews).omit({ 
  id: true, 
  createdAt: true,
  status: true 
});

export const insertTestCaseSchema = createInsertSchema(testCases).omit({ 
  id: true, 
  createdAt: true 
});

// === TYPES ===

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type TestCase = typeof testCases.$inferSelect;
export type InsertTestCase = z.infer<typeof insertTestCaseSchema>;

// === API TYPES ===

export type CreateReviewRequest = {
  prUrl?: string;
  diffContent?: string;
};

export type TestPlanResponse = {
  review: Review;
  testCases: TestCase[];
};

export type GenerateTestsRequest = {
  reviewId: number;
};
