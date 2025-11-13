export type CardType = 'basic' | 'unique' | 'neutral' | 'elite' | 'forbidden';

export type Enhancement = 'none' | 'spark' | 'divine-spark';

export interface Card {
  id: string;
  type: CardType;
  name: string;
  enhancement: Enhancement;
  isRemoved: boolean;
  isTransformed: boolean;
  isDuplicated: boolean;
}

export interface GameState {
  cards: Card[];
  tier: number;
  removeCount: number;
  duplicateCount: number;
  transformCount: number;
}