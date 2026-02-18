
import React, { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  onBack: () => void;
  onGameOver: (score: number) => void;
  highScore: number;
}

const GRAVITY = 0.6;
const JUMP = -8;
const OBSTACLE_WIDTH = 60;
const OBSTACLE_GAP = 160;
const SPAWN_RATE = 1500;

export const DoughDodge: React.FC<Props> = ({ onBack, onGameOver, highScore }) => {
  const [pos, setPos] = useState(250);
  const [vel, setVel] = useState(0);
  const [obstacles, setObstacles] = useState<{ x: number, gapY: number }[]>([]);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  
  const gameRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(null);
  const lastSpawnRef = useRef(0);

  const reset = () => {
    setPos(250);
    setVel(0);
    setObstacles([]);
    setScore(0);
    setGameState('idle');
  };

  const flap = useCallback(() => {
    if (gameState === 'idle') setGameState('playing');
    if (gameState === 'playing') setVel(JUMP);
    if (gameState === 'gameover') reset();
  }, [gameState]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') flap();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [flap]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const loop = (time: number) => {
      setPos(prev => {
        const next = prev + vel;
        if (next < 0 || next > 480) {
           setGameState('gameover');
           onGameOver(score);
           return prev;
        }
        return next;
      });
      setVel(prev => prev + GRAVITY);

      if (time - lastSpawnRef.current > SPAWN_RATE) {
        setObstacles(prev => [...prev, { x: 500, gapY: Math.random() * 200 + 100 }]);
        lastSpawnRef.current = time;
      }

      setObstacles(prev => {
        const updated = prev.map(o => ({ ...o, x: o.x - 4 })).filter(o => o.x > -100);
        
        // Check collision
        const headX = 100; // Fixed player X
        const headY = pos;
        const radius = 20;

        for (const o of updated) {
          // If in range of obstacle horizontally
          if (headX + radius > o.x && headX - radius < o.x + OBSTACLE_WIDTH) {
            // Check vertical gap
            if (headY - radius < o.gapY || headY + radius > o.gapY + OBSTACLE_GAP) {
               setGameState('gameover');
               onGameOver(score);
            }
          }
          // Score increment
          if (!o.scored && o.x + OBSTACLE_WIDTH < headX) {
             setScore(s => s + 1);
             (o as any).scored = true;
          }
        }

        return updated;
      });

      animationRef.current = requestAnimationFrame(loop);
    };

    animationRef.current = requestAnimationFrame(loop);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [gameState, vel, pos, score, onGameOver]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl">
      <div className="w-full flex justify-between items-center px-2">
        <button onClick={onBack} className="text-amber-500 hover:underline">← Arcade</button>
        <div className="flex gap-4">
           <div className="text-xs text-gray-500 uppercase">Score: <span className="text-white font-bold">{score}</span></div>
           <div className="text-xs text-amber-500 uppercase">Best: <span className="font-bold">{highScore}</span></div>
        </div>
      </div>

      <div 
        ref={gameRef}
        onClick={flap}
        className="relative w-full h-[500px] glass-panel bg-sky-900/20 rounded-3xl overflow-hidden cursor-pointer border-amber-500/10"
      >
        {/* The Dough */}
        <div 
          className="absolute left-[100px] w-10 h-10 bg-amber-200 rounded-full flex items-center justify-center text-2xl shadow-lg transition-transform"
          style={{ top: pos, transform: `rotate(${vel * 3}deg)` }}
        >
          🥐
        </div>

        {/* Obstacles (Rolling Pins) */}
        {obstacles.map((o, i) => (
          <React.Fragment key={i}>
            {/* Top Pin */}
            <div 
              className="absolute bg-gradient-to-b from-amber-800 to-amber-900 border-x-4 border-amber-950"
              style={{ left: o.x, top: 0, width: OBSTACLE_WIDTH, height: o.gapY, borderRadius: '0 0 8px 8px' }}
            >
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-4 bg-amber-700 rounded-t-full"></div>
            </div>
            {/* Bottom Pin */}
            <div 
              className="absolute bg-gradient-to-t from-amber-800 to-amber-900 border-x-4 border-amber-950"
              style={{ left: o.x, top: o.gapY + OBSTACLE_GAP, width: OBSTACLE_WIDTH, height: 500 - (o.gapY + OBSTACLE_GAP), borderRadius: '8px 8px 0 0' }}
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-4 bg-amber-700 rounded-b-full"></div>
            </div>
          </React.Fragment>
        ))}

        {gameState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
            <h3 className="text-3xl font-black text-amber-500 mb-4">READY TO BAKE?</h3>
            <p className="text-gray-200 animate-pulse">Click or Space to Flap</p>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md">
            <h3 className="text-5xl font-black text-red-500 mb-2 italic">FLATTENED!</h3>
            <p className="text-2xl mb-6">Score: {score}</p>
            <button onClick={reset} className="px-12 py-4 bg-amber-600 rounded-full font-bold hover:bg-amber-500 transition-all shadow-xl">Try Again</button>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-gray-500 italic">
        The rolling pins are coming! Don't let your pastry touch the floor or the tools.
      </div>
    </div>
  );
};
