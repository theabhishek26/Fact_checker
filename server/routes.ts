import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import { storage } from "./storage.js";
import { analysisService } from "./services/analysis.js";
import { insertAnalysisJobSchema } from "@shared/schema";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients: Set<WebSocket> = new Set();

  wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('Client connected to WebSocket');

    ws.on('close', () => {
      clients.delete(ws);
      console.log('Client disconnected from WebSocket');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  // Broadcast function for real-time updates
  const broadcastUpdate = (data: any) => {
    const message = JSON.stringify(data);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // Get system statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      console.error("Failed to get stats:", error);
      res.status(500).json({ error: "Failed to retrieve statistics" });
    }
  });

  // Get recent analysis jobs
  app.get("/api/analysis/recent", async (req, res) => {
    try {
      const jobs = await storage.getRecentAnalysisJobs(10);
      res.json(jobs);
    } catch (error) {
      console.error("Failed to get recent analysis:", error);
      res.status(500).json({ error: "Failed to retrieve recent analysis" });
    }
  });

  // Get active analysis jobs
  app.get("/api/analysis/active", async (req, res) => {
    try {
      const jobs = await storage.getActiveAnalysisJobs();
      res.json(jobs);
    } catch (error) {
      console.error("Failed to get active analysis:", error);
      res.status(500).json({ error: "Failed to retrieve active analysis" });
    }
  });

  // Upload and analyze content
  app.post("/api/analysis/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      // For demo purposes, using a default user ID
      const defaultUser = await storage.getUserByUsername("jane.doe");
      if (!defaultUser) {
        return res.status(500).json({ error: "Default user not found" });
      }

      const jobData = {
        userId: defaultUser.id,
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      };

      // Validate job data
      const validatedJobData = insertAnalysisJobSchema.parse(jobData);
      const job = await storage.createAnalysisJob(validatedJobData);

      // Start processing in background
      setTimeout(async () => {
        await analysisService.processAnalysisJob(job.id, req.file!.buffer, broadcastUpdate);
      }, 1000);

      // Update queue length
      const stats = await storage.getSystemStats();
      await storage.updateSystemStats({
        queueLength: stats.queueLength + 1
      });

      res.json({ jobId: job.id, status: "queued" });
    } catch (error) {
      console.error("Upload failed:", error);
      const errorMessage = error instanceof Error ? error.message : "Upload failed";
      res.status(500).json({ error: errorMessage });
    }
  });

  // Get specific analysis job
  app.get("/api/analysis/:jobId", async (req, res) => {
    try {
      const job = await storage.getAnalysisJob(req.params.jobId);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const results = await storage.getAnalysisResultsByJobId(job.id);
      res.json({ ...job, analysisResults: results });
    } catch (error) {
      console.error("Failed to get analysis job:", error);
      res.status(500).json({ error: "Failed to retrieve analysis job" });
    }
  });

  // Get model performance data (simulated)
  app.get("/api/models/performance", async (req, res) => {
    try {
      const modelPerformance = [
        { name: "Text Classification", accuracy: 98.2, status: "operational" },
        { name: "Image Analysis", accuracy: 94.7, status: "operational" },
        { name: "Speech Recognition", accuracy: 87.3, status: "degraded" },
        { name: "Translation", accuracy: 96.1, status: "operational" },
        { name: "Video Processing", accuracy: 72.8, status: "degraded" }
      ];
      res.json(modelPerformance);
    } catch (error) {
      console.error("Failed to get model performance:", error);
      res.status(500).json({ error: "Failed to retrieve model performance" });
    }
  });

  // Get trending topics (simulated)
  app.get("/api/trending", async (req, res) => {
    try {
      const trendingTopics = [
        { topic: "Climate Policy", change: 24 },
        { topic: "Economic Growth", change: 12 },
        { topic: "Tech Innovation", change: 8 },
        { topic: "Healthcare", change: 5 }
      ];
      res.json(trendingTopics);
    } catch (error) {
      console.error("Failed to get trending topics:", error);
      res.status(500).json({ error: "Failed to retrieve trending topics" });
    }
  });

  return httpServer;
}
