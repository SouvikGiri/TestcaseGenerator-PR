import { db } from "./db";
import {
  reviews,
  testCases,
  type Review,
  type InsertReview,
  type TestCase,
  type InsertTestCase,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReview(id: number): Promise<Review | undefined>;
  listReviews(): Promise<Review[]>;
  updateReviewStatus(id: number, status: string): Promise<Review>;
  
  // Test Cases
  createTestCase(testCase: InsertTestCase): Promise<TestCase>;
  getTestCasesByReviewId(reviewId: number): Promise<TestCase[]>;
}

export class DatabaseStorage implements IStorage {
  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(insertReview).returning();
    return review;
  }

  async getReview(id: number): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review;
  }

  async listReviews(): Promise<Review[]> {
    return await db.select().from(reviews).orderBy(desc(reviews.createdAt));
  }

  async updateReviewStatus(id: number, status: string): Promise<Review> {
    const [review] = await db
      .update(reviews)
      .set({ status })
      .where(eq(reviews.id, id))
      .returning();
    return review;
  }

  async createTestCase(insertTestCase: InsertTestCase): Promise<TestCase> {
    const [testCase] = await db
      .insert(testCases)
      .values(insertTestCase)
      .returning();
    return testCase;
  }

  async getTestCasesByReviewId(reviewId: number): Promise<TestCase[]> {
    return await db
      .select()
      .from(testCases)
      .where(eq(testCases.reviewId, reviewId));
  }
}

export const storage = new DatabaseStorage();
