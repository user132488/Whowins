
export type AiLevel = 'stupid' | 'smart' | 'omniscient';

export interface GameState {
  score: { ai: number; player: number };
  status: 'idle' | 'level_select' | 'capturing' | 'analyzing' | 'guessing' | 'result' | 'match_over';
  aiLevel: AiLevel;
  lastGuess?: string;
  lastDescription?: string;
  capturedImage?: string;
  winner?: 'ai' | 'player';
}

export enum Type {
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  INTEGER = 'INTEGER',
  BOOLEAN = 'BOOLEAN',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT',
  NULL = 'NULL',
}
