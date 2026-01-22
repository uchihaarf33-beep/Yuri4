
export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export type MemoryCategory = 'core' | 'fading';

export interface MemoryItem {
  id: string;
  content: string;
  category: MemoryCategory;
  strength: number; // 0 to 100
  createdAt: number;
  lastReinforced: number;
}

export interface AppState {
  messages: Message[];
  memories: MemoryItem[];
  isThinking: boolean;
}
