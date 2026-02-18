
import React from 'react';
import { GameState } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  gameState: GameState;
  totalCPS: number;
}

export const StatsPanel: React.FC<Props> = ({ gameState, totalCPS }) => {
  const data = gameState.upgrades.map(u => ({
    name: u.name,
    totalCPS: u.cps * u.count,
    count: u.count
  }));

  const sessionTime = Math.floor((Date.now() - gameState.startTime) / 1000);
  const minutes = Math.floor(sessionTime / 60);
  const seconds = sessionTime % 60;

  return (
    <div className="w-full max-w-5xl space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl text-center">
          <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Total Crumbs</p>
          <h4 className="text-3xl font-black text-amber-500">{Math.floor(gameState.totalCrumbs).toLocaleString()}</h4>
        </div>
        <div className="glass-panel p-6 rounded-2xl text-center">
          <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Current Rate</p>
          <h4 className="text-3xl font-black text-amber-500">{totalCPS.toFixed(1)}/s</h4>
        </div>
        <div className="glass-panel p-6 rounded-2xl text-center">
          <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Session Time</p>
          <h4 className="text-3xl font-black text-amber-500">{minutes}m {seconds}s</h4>
        </div>
      </div>

      <div className="glass-panel p-8 rounded-2xl">
        <h3 className="text-xl font-bold mb-8">Production Breakdown</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e1b18', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#fbbf24' }}
              />
              <Bar dataKey="totalCPS" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#d97706' : '#92400e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-panel p-8 rounded-2xl">
        <h3 className="text-xl font-bold mb-4">Milestones</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[100, 1000, 10000, 100000, 1000000].map(m => (
                <div key={m} className={`p-4 rounded-xl text-center border ${gameState.totalCrumbs >= m ? 'bg-amber-600/20 border-amber-600/50' : 'bg-white/5 border-white/5 opacity-30'}`}>
                    <i className={`fas fa-trophy mb-2 ${gameState.totalCrumbs >= m ? 'text-amber-400' : 'text-gray-600'}`}></i>
                    <div className="text-xs">{m.toLocaleString()} crumbs</div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
