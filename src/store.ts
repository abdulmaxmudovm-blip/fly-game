import { create } from 'zustand';

export type GameMode = 'bot' | 'multiplayer';
export type Difficulty = 'easy' | 'medium' | 'hard';

interface GameState {
  gameStarted: boolean;
  gameMode: GameMode;
  difficulty: Difficulty;
  level: number;
  score: number;
  p1Health: number;
  p2Health: number;
  isGameOver: boolean;
  winner: string | null;
  
  startGame: (mode: GameMode, diff: Difficulty) => void;
  nextLevel: () => void;
  damagePlayer: (player: 1 | 2, amount: number) => void;
  addScore: (amount: number) => void;
  resetGame: () => void;
  setGameOver: (winner: string | null) => void;
}

export const useStore = create<GameState>((set) => ({
  gameStarted: false,
  gameMode: 'bot',
  difficulty: 'medium',
  level: 1,
  score: 0,
  p1Health: 100,
  p2Health: 100,
  isGameOver: false,
  winner: null,

  startGame: (mode, diff) => set({ 
    gameStarted: true, 
    gameMode: mode, 
    difficulty: diff, 
    level: 1, 
    score: 0, 
    p1Health: 100, 
    p2Health: 100, 
    isGameOver: false, 
    winner: null 
  }),
  
  nextLevel: () => set((state) => ({ 
    level: Math.min(state.level + 1, 7),
    p1Health: 100,
    p2Health: 100
  })),

  damagePlayer: (player, amount) => set((state) => {
    const newHealth = player === 1 
      ? Math.max(0, state.p1Health - amount) 
      : Math.max(0, state.p2Health - amount);
    
    if (newHealth <= 0) {
      return { 
        [player === 1 ? 'p1Health' : 'p2Health']: 0,
        isGameOver: true,
        winner: state.gameMode === 'multiplayer' ? (player === 1 ? 'Player 2' : 'Player 1') : 'Enemies'
      };
    }
    
    return { [player === 1 ? 'p1Health' : 'p2Health']: newHealth };
  }),

  addScore: (amount) => set((state) => ({ score: state.score + amount })),

  resetGame: () => set({ 
    gameStarted: false, 
    isGameOver: false, 
    winner: null,
    level: 1,
    score: 0
  }),

  setGameOver: (winner) => set({ isGameOver: true, winner }),
}));
