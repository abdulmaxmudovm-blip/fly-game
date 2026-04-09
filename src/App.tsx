import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'motion/react';
import { Rocket, Users, Cpu, Play, Settings, Trophy, Heart, Zap } from 'lucide-react';
import { useStore, GameMode, Difficulty } from './store';
import { Scene } from './Scene';

const HUD = () => {
  const { p1Health, p2Health, score, level, gameMode } = useStore();

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className="bg-black/40 backdrop-blur-md border border-blue-500/30 p-4 rounded-xl">
          <div className="text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">Player 1</div>
          <div className="flex items-center gap-3">
            <div className="w-48 h-3 bg-gray-800 rounded-full overflow-hidden border border-blue-900/50">
              <motion.div 
                className="h-full bg-blue-500"
                initial={{ width: '100%' }}
                animate={{ width: `${p1Health}%` }}
              />
            </div>
            <span className="text-white font-mono text-sm">{Math.ceil(p1Health)}%</span>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="text-white/50 text-[10px] uppercase tracking-[0.3em] mb-1">Sector</div>
          <div className="text-4xl font-black text-white italic">0{level}</div>
          <div className="text-emerald-400 font-mono text-xs mt-2">SCORE: {score.toLocaleString()}</div>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-pink-500/30 p-4 rounded-xl text-right">
          <div className="text-pink-400 text-xs font-bold uppercase tracking-wider mb-1">
            {gameMode === 'multiplayer' ? 'Player 2' : 'Bot Ally'}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white font-mono text-sm">{Math.ceil(p2Health)}%</span>
            <div className="w-48 h-3 bg-gray-800 rounded-full overflow-hidden border border-pink-900/50">
              <motion.div 
                className="h-full bg-pink-500"
                initial={{ width: '100%' }}
                animate={{ width: `${p2Health}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-8">
        <div className="flex items-center gap-2 text-white/40 text-[10px] uppercase tracking-widest">
          <Zap size={12} /> P1: ARROWS + SPACE
        </div>
        <div className="flex items-center gap-2 text-white/40 text-[10px] uppercase tracking-widest">
          <Zap size={12} /> P2: WASD + F
        </div>
      </div>
    </div>
  );
};

const MainMenu = () => {
  const { startGame } = useStore();
  const [mode, setMode] = useState<GameMode>('bot');
  const [diff, setDiff] = useState<Difficulty>('medium');

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950">
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-600 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md p-8 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-4 border border-blue-500/30">
            <Rocket className="text-blue-400" size={32} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic">STARBOUND<span className="text-blue-500">STRIKE</span></h1>
          <p className="text-slate-400 text-sm mt-2 font-medium">Next-Gen Space Combat Simulator</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-3 block">Select Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setMode('bot')}
                className={`flex items-center justify-center gap-2 p-4 rounded-xl border transition-all ${mode === 'bot' ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-900/20' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <Cpu size={18} />
                <span className="font-bold text-sm">VS BOT</span>
              </button>
              <button 
                onClick={() => setMode('multiplayer')}
                className={`flex items-center justify-center gap-2 p-4 rounded-xl border transition-all ${mode === 'multiplayer' ? 'bg-pink-600 border-pink-400 text-white shadow-lg shadow-pink-900/20' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <Users size={18} />
                <span className="font-bold text-sm">2 PLAYERS</span>
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-3 block">Difficulty</label>
            <div className="flex gap-2 p-1 bg-slate-900 rounded-xl border border-slate-800">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDiff(d)}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${diff === d ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={() => startGame(mode, diff)}
            className="w-full py-5 bg-white text-black rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-xl shadow-white/10"
          >
            <Play fill="black" size={20} />
            LAUNCH MISSION
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center text-[10px] font-bold text-slate-600 uppercase tracking-widest">
          <span>7 Sectors Available</span>
          <span>v1.0.4 Stable</span>
        </div>
      </motion.div>
    </div>
  );
};

const GameOver = () => {
  const { winner, resetGame, score } = useStore();

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <Trophy className="text-yellow-500 mx-auto mb-6" size={64} />
        <h2 className="text-5xl font-black text-white italic mb-2">MISSION COMPLETE</h2>
        <p className="text-slate-400 text-xl font-medium mb-8">Winner: <span className="text-blue-400">{winner}</span></p>
        
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl mb-10">
          <div className="text-slate-500 text-xs uppercase tracking-widest mb-1">Final Score</div>
          <div className="text-4xl font-mono font-bold text-white">{score.toLocaleString()}</div>
        </div>

        <button 
          onClick={resetGame}
          className="px-12 py-4 bg-blue-600 text-white rounded-full font-black text-lg hover:bg-blue-500 transition-colors shadow-xl shadow-blue-900/40"
        >
          RETURN TO BASE
        </button>
      </motion.div>
    </div>
  );
};

export default function App() {
  const { gameStarted, isGameOver } = useStore();

  return (
    <div className="w-full h-screen bg-black overflow-hidden relative font-sans">
      <AnimatePresence>
        {!gameStarted && <MainMenu />}
      </AnimatePresence>

      <div className="w-full h-full">
        <Canvas shadows gl={{ antialias: true }}>
          <Scene />
        </Canvas>
      </div>

      {gameStarted && <HUD />}
      
      <AnimatePresence>
        {isGameOver && <GameOver />}
      </AnimatePresence>

      {/* Mobile Controls Overlay (Simplified) */}
      <div className="absolute bottom-10 left-10 right-10 pointer-events-none md:hidden flex justify-between">
        <div className="w-32 h-32 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm pointer-events-auto" />
        <div className="w-32 h-32 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm pointer-events-auto flex items-center justify-center">
          <div className="w-16 h-16 bg-red-500/20 rounded-full border border-red-500/50 flex items-center justify-center">
            <Rocket className="text-red-400" size={24} />
          </div>
        </div>
      </div>
    </div>
  );
}
