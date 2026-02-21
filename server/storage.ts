import { dummy } from "@shared/schema";

export interface IStorage {
  // Empty as we use local file system for actual app data
}

export class DatabaseStorage implements IStorage {
}

export const storage = new DatabaseStorage();
