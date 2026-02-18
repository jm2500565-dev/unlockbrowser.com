
import React, { useState, useEffect, useCallback } from 'react';

interface Props {
  onBack: () => void;
  onGameOver: (score: number) => void;
  highScore: number;
}

const BISCUIT_STAGES: Record<number, string> = {
  2: '🥣',    // Flour
  4: '🥚',    // Egg
  8: '🧈',    // Butter
  16: '🍶',   // Milk
  32: '🍫',   // Choc Chip
  64: '🍪',   // Cookie
  128: '🍰',  // Cake
  256: '🧁',  // Cupcake
  512: '🍩',  // Donut
  1024: '🥨', // Pretzel
  2048: '🏆'  // Golden Biscuit
};

const COLORS: Record<number, string> = {
  2: 'bg-amber-100 text-amber-900',
  4: 'bg-amber-200 text-amber-900',
  8: 'bg-orange-300 text-orange-900',
  16: 'bg-orange-400 text-orange-50',
  32: 'bg-orange-500 text-white',
  64: 'bg-orange-600 text-white',
  128: 'bg-yellow-400 text-yellow-900',
  256: 'bg-yellow-500 text-white',
  512: 'bg-amber-600 text-white',
  1024: 'bg-amber-700 text-white',
  2048: 'bg-amber-800 text-white ring-4 ring-yellow-400'
};

export const Biscuit2048: React.FC<Props> = ({ onBack, onGameOver, highScore }) => {
  const [grid, setGrid] = useState<(number | null)[][]>(Array(4).fill(null).map(() => Array(4).fill(null)));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const spawn = useCallback((currentGrid: (number | null)[][]) => {
    const emptyCells: [number, number][] = [];
    currentGrid.forEach((row, r) => row.forEach((cell, c) => {
      if (cell === null) emptyCells.push([r, c]);
    }));
    if (emptyCells.length === 0) return currentGrid;
    const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const newGrid = currentGrid.map(row => [...row]);
    newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
    return newGrid;
  }, []);

  const initGame = useCallback(() => {
    let newGrid = Array(4).fill(null).map(() => Array(4).fill(null));
    newGrid = spawn(newGrid);
    newGrid = spawn(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameOver(false);
  }, [spawn]);

  useEffect(() => {
    initGame();
  }, []);

  const move = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (gameOver) return;

    setGrid(prevGrid => {
      let currentGrid = prevGrid.map(row => [...row]);
      let moved = false;
      let newScore = score;

      const rotate = (g: (number | null)[][]) => g[0].map((_, colIndex) => g.map(row => row[colIndex]).reverse());
      
      let rotations = 0;
      if (direction === 'up') rotations = 1;
      else if (direction === 'left') rotations = 2;
      else if (direction === 'down') rotations = 3;

      for (let i = 0; i < rotations; i++) currentGrid = rotate(currentGrid);

      for (let r = 0; r < 4; r++) {
        let row = currentGrid[r].filter(c => c !== null) as number[];
        for (let i = 0; i < row.length - 1; i++) {
          if (row[i] === row[i + 1]) {
            row[i] *= 2;
            newScore += row[i];
            row.splice(i + 1, 1);
            moved = true;
          }
        }
        const newRow = [...row, ...Array(4 - row.length).fill(null)];
        if (JSON.stringify(currentGrid[r]) !== JSON.stringify(newRow)) moved = true;
        currentGrid[r] = newRow;
      }

      for (let i = 0; i < (4 - rotations) % 4; i++) currentGrid = rotate(currentGrid);

      if (moved) {
        setScore(newScore);
        const finalGrid = spawn(currentGrid);
        
        // Check game over
        let canMove = false;
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            if (finalGrid[r][c] === null) canMove = true;
            if (c < 3 && finalGrid[r][c] === finalGrid[r][c+1]) canMove = true;
            if (r < 3 && finalGrid[r][c] === finalGrid[r+1][c]) canMove = true;
          }
        }
        if (!canMove) {
            setGameOver(true);
            onGameOver(newScore);
        }
        return finalGrid;
      }
      return prevGrid;
    });
  }, [gameOver, score, spawn, onGameOver]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') move('up');
      if (e.key === 'ArrowDown') move('down');
      if (e.key === 'ArrowLeft') move('left');
      if (e.key === 'ArrowRight') move('right');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [move]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md">
      <div className="w-full flex justify-between items-center px-2">
        <button onClick={onBack} className="text-amber-500 hover:underline">← Arcade</button>
        <div className="flex gap-4 text-right">
          <div className="bg-amber-900/40 px-3 py-1 rounded-lg">
            <div className="text-[10px] text-gray-500 uppercase font-bold">Score</div>
            <div className="text-xl font-bold">{score}</div>
          </div>
          <div className="bg-amber-900/40 px-3 py-1 rounded-lg border border-amber-500/20">
            <div className="text-[10px] text-amber-500 uppercase font-bold">Best</div>
            <div className="text-xl font-bold">{highScore}</div>
          </div>
        </div>
      </div>

      <div className="glass-panel p-4 rounded-2xl aspect-square w-full relative grid grid-cols-4 gap-3 bg-black/40">
        {grid.flat().map((cell, i) => (
          <div 
            key={i} 
            className={`aspect-square rounded-lg flex flex-col items-center justify-center transition-all duration-100 ${cell ? COLORS[cell] || 'bg-amber-900 text-white' : 'bg-white/5'}`}
          >
            {cell && (
              <>
                <span className="text-3xl mb-1">{BISCUIT_STAGES[cell] || '🍪'}</span>
                <span className="text-xs font-black opacity-80">{cell}</span>
              </>
            )}
          </div>
        ))}

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
            <h3 className="text-4xl font-black text-amber-500 mb-2">Oven's Out!</h3>
            <p className="text-gray-400 mb-6">You've run out of space to knead the dough.</p>
            <button onClick={initGame} className="w-full py-3 bg-amber-600 rounded-xl font-bold hover:bg-amber-500 transition-colors">Try Again</button>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-gray-500 italic">
        Use Arrow Keys to merge similar ingredients and create the ultimate Biscuit!
      </div>
    </div>
  );
};
