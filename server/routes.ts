import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBridgeTransferSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/bridge/transfer", async (req, res) => {
    try {
      const parsed = insertBridgeTransferSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const transfer = await storage.createBridgeTransfer(parsed.data);
      res.json(transfer);
    } catch (error) {
      res.status(500).json({ error: "Failed to create transfer" });
    }
  });

  app.get("/api/bridge/transfers/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      const transfers = await storage.getBridgeTransfersByWallet(walletAddress);
      res.json(transfers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transfers" });
    }
  });

  app.get("/api/bridge/transfer/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const transfer = await storage.getBridgeTransfer(id);
      if (!transfer) {
        return res.status(404).json({ error: "Transfer not found" });
      }
      res.json(transfer);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transfer" });
    }
  });

  app.patch("/api/bridge/transfer/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status, txHash } = req.body;
      const transfer = await storage.updateBridgeTransferStatus(id, status, txHash);
      if (!transfer) {
        return res.status(404).json({ error: "Transfer not found" });
      }
      res.json(transfer);
    } catch (error) {
      res.status(500).json({ error: "Failed to update transfer" });
    }
  });

  return httpServer;
}
