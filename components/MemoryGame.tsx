
import React, { useState, useEffect } from 'react';

interface Props {
  onBack: () => void;
  onGameOver: (score: number) => void;
  highScore: number;
}

const ICONS = ['🍪', '🍰', '🥐', '🧁', '🍩', '🥖', '🥯', '🥨'];
const CARDS = [...ICONS, ...ICONS];

export const MemoryGame: React.FC<Props> = ({ onBack, onGameOver, highScore }) => {
  const [cards, setCards] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [solved, setSolved] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    shuffle();
  }, []);

  useEffect(() => {
    let interval: number;
    if (isStarted && solved.length < cards.length) {
      interval = window.setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isStarted, solved, cards]);

  const shuffle = () => {
    const shuffled = [...CARDS].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setSolved([]);
    setMoves(0);
    setTimer(0);
    setIsStarted(false);
  };

  const handleFlip = (index: number) => {
    if (!isStarted) setIsStarted(true);
    if (flipped.length === 2 || flipped.includes(index) || solved.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      if (cards[newFlipped[0]] === cards[newFlipped[1]]) {
        setSolved(s => [...s, ...newFlipped]);
        setFlipped([]);
        if (solved.length + 2 === cards.length) {
            onGameOver(timer);
        }
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-2xl">
      <div className="w-full flex justify-between items-center px-2">
        <button onClick={onBack} className="text-amber-500 hover:underline">← Arcade</button>
        <div className="flex gap-6 text-right">
          <div><div className="text-[10px] text-gray-500 uppercase">Moves</div><div className="font-bold">{moves}</div></div>
          <div><div className="text-[10px] text-gray-500 uppercase">Time</div><div className="font-bold">{timer}s</div></div>
          <div><div className="text-[10px] text-amber-500 uppercase">Best</div><div className="font-bold">{highScore === 0 ? '--' : highScore + 's'}</div></div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 w-full p-4 glass-panel rounded-3xl bg-black/20">
        {cards.map((card, i) => {
          const isFlipped = flipped.includes(i) || solved.includes(i);
          return (
            <div 
              key={i}
              onClick={() => handleFlip(i)}
              className="aspect-square relative cursor-pointer group"
              style={{ perspective: '1000px' }}
            >
              <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                {/* Back of card */}
                <div className="absolute inset-0 bg-amber-900/40 rounded-xl border border-white/5 flex items-center justify-center text-3xl backface-hidden group-hover:bg-amber-800/50 transition-colors">
                  ?
                </div>
                {/* Front of card */}
                <div className="absolute inset-0 bg-amber-600 rounded-xl border border-white/20 flex items-center justify-center text-4xl rotate-y-180 backface-hidden shadow-xl">
                  {card}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {solved.length === cards.length && cards.length > 0 && (
        <div className="text-center animate-bounce">
          <h3 className="text-3xl font-black text-amber-400 mb-2">Master Baker!</h3>
          <p className="text-gray-400 mb-4">Completed in {timer} seconds.</p>
          <button onClick={shuffle} className="px-6 py-2 bg-amber-600 rounded-full font-bold">New Batch</button>
        </div>
      )}

      <style jsx>{`
        .rotate-y-180 { transform: rotateY(180deg); }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
};
