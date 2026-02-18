
import React, { useState, useEffect, useCallback, useRef } from 'react';

interface Props {
  onBack: () => void;
  onGameOver: (score: number) => void;
  highScore: number;
}

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIR = { x: 0, y: -1 };

export const SnakeGame: React.FC<Props> = ({ onBack, onGameOver, highScore }) => {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [dir, setDir] = useState<Point>(INITIAL_DIR);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<number | null>(null);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(p => p.x === newFood?.x && p.y === newFood?.y)) break;
    }
    return newFood;
  }, []);

  const move = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prev => {
      const head = { x: prev[0].x + dir.x, y: prev[0].y + dir.y };
      
      // Wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        handleGameOver();
        return prev;
      }

      // Self collision
      if (prev.some(p => p.x === head.x && p.y === head.y)) {
        handleGameOver();
        return prev;
      }

      const newSnake = [head, ...prev];
      
      // Food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [dir, food, isGameOver, isPaused, generateFood]);

  const handleGameOver = () => {
    setIsGameOver(true);
    onGameOver(score);
  };

  useEffect(() => {
    const handleKeydown = (e: KeyboardEvent) => {
      if (isPaused && !isGameOver) setIsPaused(false);
      switch (e.key) {
        case 'ArrowUp': if (dir.y === 0) setDir({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (dir.y === 0) setDir({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (dir.x === 0) setDir({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (dir.x === 0) setDir({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [dir, isPaused, isGameOver]);

  useEffect(() => {
    gameLoopRef.current = window.setInterval(move, 150);
    return () => { if (gameLoopRef.current) clearInterval(gameLoopRef.current); };
  }, [move]);

  const reset = () => {
    setSnake(INITIAL_SNAKE);
    setDir(INITIAL_DIR);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(true);
    setFood(generateFood(INITIAL_SNAKE));
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl">
      <div className="w-full flex justify-between items-center px-2">
        <button onClick={onBack} className="text-amber-500 hover:underline">← Arcade</button>
        <div className="text-right">
          <div className="text-xs text-gray-500">SCORE: {score}</div>
          <div className="text-xs text-amber-500">BEST: {highScore}</div>
        </div>
      </div>

      <div className="relative glass-panel p-2 rounded-xl bg-black/40 border-amber-500/20">
        <div 
          className="grid gap-px bg-white/5 overflow-hidden rounded"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, width: 'min(85vw, 400px)', height: 'min(85vw, 400px)' }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(p => p.x === x && p.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`aspect-square transition-colors duration-100 ${
                  isHead ? 'bg-amber-400 rounded-sm scale-110 z-10' :
                  isSnake ? 'bg-amber-600/80 rounded-[1px]' :
                  isFood ? 'bg-red-500 animate-pulse rounded-full scale-75' :
                  'bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {(isPaused && !isGameOver) && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl backdrop-blur-sm">
            <div className="text-center">
              <div className="text-3xl font-bold mb-4">GLUTEN SNAKE</div>
              <p className="text-gray-400 mb-6">Press any arrow key to start</p>
              <div className="flex gap-4 justify-center">
                <i className="fas fa-arrow-up p-2 border border-white/20 rounded"></i>
                <i className="fas fa-arrow-down p-2 border border-white/20 rounded"></i>
                <i className="fas fa-arrow-left p-2 border border-white/20 rounded"></i>
                <i className="fas fa-arrow-right p-2 border border-white/20 rounded"></i>
              </div>
            </div>
          </div>
        )}

        {isGameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-xl backdrop-blur-md">
            <div className="text-center">
              <div className="text-4xl font-black text-red-500 mb-2">CRUMBLED!</div>
              <div className="text-2xl mb-6">Final Score: {score}</div>
              <button 
                onClick={reset}
                className="px-8 py-3 bg-amber-600 rounded-full font-bold hover:bg-amber-500 transition-all"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500 italic">Eat crumbs to grow. Don't hit the walls or yourself!</p>
    </div>
  );
};
