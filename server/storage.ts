import { type User, type InsertUser, type BridgeTransfer, type InsertBridgeTransfer } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createBridgeTransfer(transfer: InsertBridgeTransfer): Promise<BridgeTransfer>;
  getBridgeTransfer(id: string): Promise<BridgeTransfer | undefined>;
  getBridgeTransfersByWallet(walletAddress: string): Promise<BridgeTransfer[]>;
  updateBridgeTransferStatus(id: string, status: string, txHash?: string): Promise<BridgeTransfer | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private bridgeTransfers: Map<string, BridgeTransfer>;

  constructor() {
    this.users = new Map();
    this.bridgeTransfers = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createBridgeTransfer(insertTransfer: InsertBridgeTransfer): Promise<BridgeTransfer> {
    const id = randomUUID();
    const transfer: BridgeTransfer = {
      ...insertTransfer,
      id,
      status: insertTransfer.status || "pending",
      txHash: insertTransfer.txHash || null,
      createdAt: new Date(),
    };
    this.bridgeTransfers.set(id, transfer);
    return transfer;
  }

  async getBridgeTransfer(id: string): Promise<BridgeTransfer | undefined> {
    return this.bridgeTransfers.get(id);
  }

  async getBridgeTransfersByWallet(walletAddress: string): Promise<BridgeTransfer[]> {
    return Array.from(this.bridgeTransfers.values())
      .filter((transfer) => transfer.walletAddress === walletAddress)
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
  }

  async updateBridgeTransferStatus(id: string, status: string, txHash?: string): Promise<BridgeTransfer | undefined> {
    const transfer = this.bridgeTransfers.get(id);
    if (!transfer) return undefined;
    
    const updated: BridgeTransfer = {
      ...transfer,
      status,
      txHash: txHash || transfer.txHash,
    };
    this.bridgeTransfers.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
