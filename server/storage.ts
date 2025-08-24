import { type Hospital } from "@shared/schema";

// This application doesn't need persistent storage
// We'll use Google APIs directly and cache results in memory temporarily

export interface IStorage {
  // Cache for temporary data if needed
  getCachedHospitals(key: string): Promise<Hospital[] | undefined>;
  setCachedHospitals(key: string, hospitals: Hospital[]): Promise<void>;
}

export class MemStorage implements IStorage {
  private hospitalCache: Map<string, { hospitals: Hospital[], timestamp: number }>;

  constructor() {
    this.hospitalCache = new Map();
  }

  async getCachedHospitals(key: string): Promise<Hospital[] | undefined> {
    const cached = this.hospitalCache.get(key);
    if (cached && Date.now() - cached.timestamp < 300000) { // 5 minutes cache
      return cached.hospitals;
    }
    return undefined;
  }

  async setCachedHospitals(key: string, hospitals: Hospital[]): Promise<void> {
    this.hospitalCache.set(key, {
      hospitals,
      timestamp: Date.now(),
    });
  }
}

export const storage = new MemStorage();
