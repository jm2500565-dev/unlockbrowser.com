
import React, { useState, useEffect, useCallback } from 'react';
import { BiscuitClicker } from './components/BiscuitClicker';
import { UpgradesList } from './components/UpgradesList';
import { AIChat } from './components/AIChat';
import { StatsPanel } from './components/StatsPanel';
import { GameLibrary } from './components/GameLibrary';
import { SnakeGame } from './components/SnakeGame';
import { MemoryGame } from './components/MemoryGame';
import { StealthView } from './components/StealthView';
import { Biscuit2048 } from './components/Biscuit2048';
import { DoughDodge } from './components/DoughDodge';
import { GameState, Upgrade, GameID } from './types';

const INITIAL_UPGRADES: Upgrade[] = [
  { id: 'baker', name: 'Apprentice Baker', description: 'Taps the biscuit occasionally.', baseCost: 15, cps: 0.5, count: 0, icon: '👨‍🍳' },
  { id: 'oven', name: 'Stone Oven', description: 'Bakes biscuits in bulk.', baseCost: 100, cps: 2, count: 0, icon: '🔥' },
  { id: 'shop', name: 'Patisserie', description: 'A small shop for biscuit lovers.', baseCost: 1100, cps: 8, count: 0, icon: '🏪' },
  { id: 'factory', name: 'Industrial Kitchen', description: 'Mass production of doughy goodness.', baseCost: 12000, cps: 47, count: 0, icon: '🏭' },
  { id: 'temple', name: 'Biscuit Temple', description: 'Pray to the Gods of Gluten.', baseCost: 130000, cps: 260, count: 0, icon: '🏛️' },
];

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('biscuit_save_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse save", e);
      }
    }
    return {
      crumbs: 0,
      totalCrumbs: 0,
      upgrades: INITIAL_UPGRADES,
      startTime: Date.now(),
      lastSaved: Date.now(),
      highScores: { snake: 0, memory: 0, biscuit2048: 0, dodge: 0 }
    };
  });

  const [activeTab, setActiveTab] = useState<'game' | 'stats' | 'chat'>('game');
  const [activeGame, setActiveGame] = useState<GameID>('library');
  const [isStealthMode, setIsStealthMode] = useState(false);

  // Boss Key (Esc) Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsStealthMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Update Page Title based on mode
  useEffect(() => {
    document.title = isStealthMode ? 'Production Report - Q3' : 'Biscuit Unblocked';
  }, [isStealthMode]);

  // Persistence
  useEffect(() => {
    localStorage.setItem('biscuit_save_v3', JSON.stringify(gameState));
  }, [gameState]);

  // Tick logic for Clicker
  useEffect(() => {
    const timer = setInterval(() => {
      const totalCPS = gameState.upgrades.reduce((acc, up) => acc + (up.cps * up.count), 0);
      if (totalCPS > 0) {
        setGameState(prev => ({
          ...prev,
          crumbs: prev.crumbs + (totalCPS / 10),
          totalCrumbs: prev.totalCrumbs + (totalCPS / 10)
        }));
      }
    }, 100);
    return () => clearInterval(timer);
  }, [gameState.upgrades]);

  const handleManualClick = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      crumbs: prev.crumbs + 1,
      totalCrumbs: prev.totalCrumbs + 1
    }));
  }, []);

  const buyUpgrade = useCallback((upgradeId: string) => {
    setGameState(prev => {
      const upgradeIndex = prev.upgrades.findIndex(u => u.id === upgradeId);
      if (upgradeIndex === -1) return prev;
      const upgrade = prev.upgrades[upgradeIndex];
      const cost = Math.floor(upgrade.baseCost * Math.pow(1.15, upgrade.count));
      if (prev.crumbs >= cost) {
        const newUpgrades = [...prev.upgrades];
        newUpgrades[upgradeIndex] = { ...upgrade, count: upgrade.count + 1 };
        return { ...prev, crumbs: prev.crumbs - cost, upgrades: newUpgrades };
      }
      return prev;
    });
  }, []);

  const updateHighScore = (game: keyof GameState['highScores'], score: number) => {
    setGameState(prev => ({
      ...prev,
      highScores: { ...prev.highScores, [game]: Math.max(prev.highScores[game], score) }
    }));
  };

  const totalCPS = gameState.upgrades.reduce((acc, up) => acc + (up.cps * up.count), 0);

  if (isStealthMode) {
    return <StealthView onExit={() => setIsStealthMode(false)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#121212] text-white">
      <header className="h-16 glass-panel flex items-center justify-between px-6 z-20 sticky top-0">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveGame('library')}>
          <div className="w-10 h-10 bg-amber-600 rounded-full flex items-center justify-center text-xl shadow-lg shadow-amber-900/40">
            🍪
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
            Biscuit <span className="text-gray-400 font-light">Unblocked</span>
          </h1>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => { setActiveTab('game'); setActiveGame('library'); }}
            className={`px-4 py-2 rounded-lg transition-all ${activeTab === 'game' ? 'bg-amber-600 text-white' : 'hover:bg-white/10'}`}
          >
            <i className="fas fa-gamepad mr-2"></i> Arcade
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-2 rounded-lg transition-all ${activeTab === 'stats' ? 'bg-amber-600 text-white' : 'hover:bg-white/10'}`}
          >
            <i className="fas fa-chart-line mr-2"></i> Stats
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-lg transition-all ${activeTab === 'chat' ? 'bg-amber-600 text-white' : 'hover:bg-white/10'}`}
          >
            <i className="fas fa-comment-dots mr-2"></i> Oracle
          </button>
          <div className="w-px h-6 bg-white/10 self-center mx-2" />
          <button 
            onClick={() => setIsStealthMode(true)}
            title="Switch to Stealth Mode (Esc)"
            className="px-4 py-2 rounded-lg bg-gray-800/50 hover:bg-gray-700 text-gray-400 border border-white/5 text-xs font-mono uppercase tracking-tighter"
          >
            <i className="fas fa-shield-halved mr-2"></i> Review Report
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center overflow-y-auto p-4 md:p-8">
        {activeTab === 'game' && (
          <>
            {activeGame === 'library' && <GameLibrary onSelect={setActiveGame} highScores={gameState.highScores} />}
            {activeGame === 'clicker' && (
              <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 flex flex-col items-center justify-center min-h-[400px]">
                  <div className="mb-8 text-center">
                    <button onClick={() => setActiveGame('library')} className="text-amber-500 text-sm hover:underline mb-2 block">← Back to Arcade</button>
                    <h2 className="text-5xl font-black mb-2 flex items-center justify-center gap-3">
                      {Math.floor(gameState.crumbs).toLocaleString()}
                      <span className="text-xl text-amber-500 font-medium">crumbs</span>
                    </h2>
                    <p className="text-gray-400">Production: <span className="text-amber-400 font-bold">{totalCPS.toFixed(1)}</span>/s</p>
                  </div>
                  <BiscuitClicker onClick={handleManualClick} />
                </div>
                <div className="lg:col-span-5"><UpgradesList upgrades={gameState.upgrades} crumbs={gameState.crumbs} onBuy={buyUpgrade} /></div>
              </div>
            )}
            {activeGame === 'snake' && <SnakeGame onBack={() => setActiveGame('library')} onGameOver={(s) => updateHighScore('snake', s)} highScore={gameState.highScores.snake} />}
            {activeGame === 'memory' && <MemoryGame onBack={() => setActiveGame('library')} onGameOver={(s) => updateHighScore('memory', s)} highScore={gameState.highScores.memory} />}
            {activeGame === 'biscuit2048' && <Biscuit2048 onBack={() => setActiveGame('library')} onGameOver={(s) => updateHighScore('biscuit2048', s)} highScore={gameState.highScores.biscuit2048} />}
            {activeGame === 'dodge' && <DoughDodge onBack={() => setActiveGame('library')} onGameOver={(s) => updateHighScore('dodge', s)} highScore={gameState.highScores.dodge} />}
          </>
        )}
        {activeTab === 'stats' && <StatsPanel gameState={gameState} totalCPS={totalCPS} />}
        {activeTab === 'chat' && <AIChat />}
      </main>

      <footer className="h-10 glass-panel text-xs text-gray-500 flex items-center justify-between px-6">
        <div>v2.2.0 "The Baker's Dozen"</div>
        <div className="flex gap-4">
          <span>Active Bakers: {gameState.upgrades[0].count}</span>
          <span>Session Start: {new Date(gameState.startTime).toLocaleTimeString()}</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
