import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("journalist"),
  name: text("name").notNull(),
});

export const analysisJobs = pgTable("analysis_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  filename: text("filename").notNull(),
  contentType: text("content_type").notNull(),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  progress: integer("progress").notNull().default(0),
  results: json("results"),
  error: text("error"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  completedAt: timestamp("completed_at"),
});

export const analysisResults = pgTable("analysis_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  taskType: text("task_type").notNull(), // sentiment, bias, classification, etc.
  confidence: real("confidence").notNull(),
  result: json("result").notNull(),
  modelUsed: text("model_used").notNull(),
  processingTime: integer("processing_time"), // in milliseconds
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const systemStats = pgTable("system_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  articlesAnalyzed: integer("articles_analyzed").notNull().default(0),
  sentimentScore: real("sentiment_score").notNull().default(7.0),
  factChecks: integer("fact_checks").notNull().default(0),
  queueLength: integer("queue_length").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  name: true,
});

export const insertAnalysisJobSchema = createInsertSchema(analysisJobs).pick({
  userId: true,
  filename: true,
  contentType: true,
});

export const insertAnalysisResultSchema = createInsertSchema(analysisResults).pick({
  jobId: true,
  taskType: true,
  confidence: true,
  result: true,
  modelUsed: true,
  processingTime: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type AnalysisJob = typeof analysisJobs.$inferSelect;
export type InsertAnalysisJob = z.infer<typeof insertAnalysisJobSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;
export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type SystemStats = typeof systemStats.$inferSelect;
