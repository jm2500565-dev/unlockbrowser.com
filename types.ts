
export interface Upgrade {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  cps: number;
  count: number;
  icon: string;
}

export interface GameState {
  crumbs: number;
  totalCrumbs: number;
  upgrades: Upgrade[];
  startTime: number;
  lastSaved: number;
  highScores: {
    snake: number;
    memory: number;
    biscuit2048: number;
    dodge: number;
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type GameID = 'clicker' | 'snake' | 'memory' | 'library' | 'biscuit2048' | 'dodge';
