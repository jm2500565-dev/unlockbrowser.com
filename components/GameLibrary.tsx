
import React from 'react';
import { GameID, GameState } from '../types';

interface GameCard {
  id: GameID;
  title: string;
  description: string;
  icon: string;
  color: string;
  statsLabel: string;
}

const GAMES: GameCard[] = [
  { id: 'clicker', title: 'Biscuit Clicker', description: 'The original idle tycoon. Bake until the universe crumbles.', icon: '🍪', color: 'from-amber-500 to-amber-700', statsLabel: 'Crumbs Total' },
  { id: 'snake', title: 'Gluten Snake', description: 'Classic arcade action. Grow your dough by eating crumbs.', icon: '🐍', color: 'from-emerald-500 to-emerald-700', statsLabel: 'High Score' },
  { id: 'memory', title: 'Memory Baker', description: 'Test your mind. Match ingredients under the clock.', icon: '🧠', color: 'from-blue-500 to-blue-700', statsLabel: 'Best Time' },
  { id: 'biscuit2048', title: 'Biscuit 2048', description: 'Merge treats to create the ultimate confection.', icon: '🔢', color: 'from-purple-500 to-purple-700', statsLabel: 'Best Score' },
  { id: 'dodge', title: 'Dough Dodge', description: 'Flap through the kitchen and avoid the rolling pins.', icon: '🥖', color: 'from-orange-500 to-orange-700', statsLabel: 'Longest Run' },
];

interface Props {
  onSelect: (id: GameID) => void;
  highScores: GameState['highScores'];
}

export const GameLibrary: React.FC<Props> = ({ onSelect, highScores }) => {
  return (
    <div className="w-full max-w-6xl">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-bold mb-4">Choose Your Treat</h2>
        <p className="text-gray-400">All games are unlocked and unblocked for your enjoyment.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {GAMES.map((game) => {
          let scoreDisplay: React.ReactNode = '0';
          if (game.id === 'snake') scoreDisplay = highScores.snake;
          if (game.id === 'memory') scoreDisplay = highScores.memory === 0 ? '∞' : `${highScores.memory}s`;
          if (game.id === 'biscuit2048') scoreDisplay = highScores.biscuit2048;
          if (game.id === 'dodge') scoreDisplay = highScores.dodge;
          if (game.id === 'clicker') scoreDisplay = '∞';

          return (
            <div 
              key={game.id}
              onClick={() => onSelect(game.id)}
              className="group glass-panel rounded-3xl overflow-hidden cursor-pointer hover:scale-[1.02] transition-all hover:border-amber-500/30 flex flex-col"
            >
              <div className={`h-40 bg-gradient-to-br ${game.color} flex items-center justify-center text-6xl group-hover:scale-110 transition-transform`}>
                {game.icon}
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-2xl font-bold">{game.title}</h3>
                  <div className="px-2 py-1 bg-white/5 rounded text-[10px] text-gray-400 uppercase tracking-widest font-bold">Arcade</div>
                </div>
                <p className="text-gray-400 text-sm mb-6 line-clamp-2">{game.description}</p>
                
                <div className="flex items-center justify-between mt-auto">
                  <div className="text-xs text-gray-500">
                    {game.statsLabel}: <span className="text-white font-bold">
                      {scoreDisplay}
                    </span>
                  </div>
                  <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-colors">
                    Play Now
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        
        {/* Placeholder for coming soon */}
        <div className="glass-panel rounded-3xl border-dashed border-white/10 flex flex-col items-center justify-center p-8 opacity-50 grayscale">
          <div className="text-4xl mb-4">🥐</div>
          <h3 className="text-xl font-bold">Pastry Poker</h3>
          <p className="text-xs text-center text-gray-400">Coming in v2.3...</p>
        </div>
      </div>
    </div>
  );
};
