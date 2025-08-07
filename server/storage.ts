import { 
  type User, 
  type InsertUser, 
  type AnalysisJob, 
  type InsertAnalysisJob,
  type AnalysisResult,
  type InsertAnalysisResult,
  type SystemStats
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Analysis Jobs
  createAnalysisJob(job: InsertAnalysisJob): Promise<AnalysisJob>;
  getAnalysisJob(id: string): Promise<AnalysisJob | undefined>;
  updateAnalysisJobStatus(id: string, status: string, progress?: number, results?: any, error?: string): Promise<void>;
  getRecentAnalysisJobs(limit?: number): Promise<AnalysisJob[]>;
  getActiveAnalysisJobs(): Promise<AnalysisJob[]>;
  
  // Analysis Results
  createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult>;
  getAnalysisResultsByJobId(jobId: string): Promise<AnalysisResult[]>;
  
  // System Stats
  getSystemStats(): Promise<SystemStats>;
  updateSystemStats(stats: Partial<SystemStats>): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private analysisJobs: Map<string, AnalysisJob> = new Map();
  private analysisResults: Map<string, AnalysisResult> = new Map();
  private systemStats: SystemStats;

  constructor() {
    // Initialize with default user
    const defaultUser: User = {
      id: randomUUID(),
      username: "jane.doe",
      password: "password",
      role: "journalist",
      name: "Jane Doe"
    };
    this.users.set(defaultUser.id, defaultUser);

    // Initialize sample analysis jobs
    const sampleJob1: AnalysisJob = {
      id: randomUUID(),
      userId: defaultUser.id,
      filename: "climate-change-article.txt",
      contentType: "text/plain",
      status: "completed",
      progress: 100,
      results: {
        sentiment: { label: "NEGATIVE", confidence: 0.82 },
        classification: { label: "politics", confidence: 0.91 },
        bias: { bias_detected: true, confidence: 0.67, analysis: "Potential bias indicators found" },
        summarization: { summary: "Climate change impacts are accelerating globally, requiring immediate policy action to mitigate environmental damage.", confidence: 0.85 }
      },
      error: null,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000 + 5 * 60 * 1000) // completed 5 minutes later
    };

    const sampleJob2: AnalysisJob = {
      id: randomUUID(),
      userId: defaultUser.id,
      filename: "tech-innovation-report.pdf",
      contentType: "application/pdf",
      status: "completed",
      progress: 100,
      results: {
        sentiment: { label: "POSITIVE", confidence: 0.74 },
        classification: { label: "technology", confidence: 0.96 },
        bias: { bias_detected: false, confidence: 0.23, analysis: "Low bias detected" },
        summarization: { summary: "New AI developments are revolutionizing industries, creating opportunities for enhanced productivity and innovation.", confidence: 0.88 }
      },
      error: null,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      completedAt: new Date(Date.now() - 4 * 60 * 60 * 1000 + 3 * 60 * 1000)
    };

    const sampleJob3: AnalysisJob = {
      id: randomUUID(),
      userId: defaultUser.id,
      filename: "market-analysis.txt",
      contentType: "text/plain",
      status: "processing",
      progress: 65,
      results: null,
      error: null,
      createdAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
      completedAt: null
    };

    this.analysisJobs.set(sampleJob1.id, sampleJob1);
    this.analysisJobs.set(sampleJob2.id, sampleJob2);
    this.analysisJobs.set(sampleJob3.id, sampleJob3);

    // Initialize system stats
    this.systemStats = {
      id: randomUUID(),
      articlesAnalyzed: 1247,
      sentimentScore: 7.3,
      factChecks: 89,
      queueLength: 12,
      updatedAt: new Date()
    };
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || "journalist"
    };
    this.users.set(id, user);
    return user;
  }

  async createAnalysisJob(insertJob: InsertAnalysisJob): Promise<AnalysisJob> {
    const id = randomUUID();
    const job: AnalysisJob = {
      ...insertJob,
      id,
      status: "pending",
      progress: 0,
      results: null,
      error: null,
      createdAt: new Date(),
      completedAt: null
    };
    this.analysisJobs.set(id, job);
    return job;
  }

  async getAnalysisJob(id: string): Promise<AnalysisJob | undefined> {
    return this.analysisJobs.get(id);
  }

  async updateAnalysisJobStatus(id: string, status: string, progress = 0, results?: any, error?: string): Promise<void> {
    const job = this.analysisJobs.get(id);
    if (job) {
      job.status = status;
      job.progress = progress;
      if (results) job.results = results;
      if (error) job.error = error;
      if (status === "completed" || status === "failed") {
        job.completedAt = new Date();
      }
      this.analysisJobs.set(id, job);
    }
  }

  async getRecentAnalysisJobs(limit = 10): Promise<AnalysisJob[]> {
    return Array.from(this.analysisJobs.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getActiveAnalysisJobs(): Promise<AnalysisJob[]> {
    return Array.from(this.analysisJobs.values())
      .filter(job => job.status === "processing")
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createAnalysisResult(insertResult: InsertAnalysisResult): Promise<AnalysisResult> {
    const id = randomUUID();
    const result: AnalysisResult = {
      ...insertResult,
      id,
      processingTime: insertResult.processingTime || null,
      createdAt: new Date()
    };
    this.analysisResults.set(id, result);
    return result;
  }

  async getAnalysisResultsByJobId(jobId: string): Promise<AnalysisResult[]> {
    return Array.from(this.analysisResults.values())
      .filter(result => result.jobId === jobId);
  }

  async getSystemStats(): Promise<SystemStats> {
    return this.systemStats;
  }

  async updateSystemStats(stats: Partial<SystemStats>): Promise<void> {
    this.systemStats = { ...this.systemStats, ...stats, updatedAt: new Date() };
  }
}

export const storage = new MemStorage();
