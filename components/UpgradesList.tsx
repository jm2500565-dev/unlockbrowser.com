
import React from 'react';
import { Upgrade } from '../types';

interface Props {
  upgrades: Upgrade[];
  crumbs: number;
  onBuy: (id: string) => void;
}

export const UpgradesList: React.FC<Props> = ({ upgrades, crumbs, onBuy }) => {
  return (
    <div className="glass-panel rounded-2xl p-6 h-full flex flex-col">
      <h3 className="text-xl font-bold mb-6 flex items-center justify-between">
        <span>Baking Upgrades</span>
        <i className="fas fa-store text-amber-500"></i>
      </h3>
      
      <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {upgrades.map((upgrade) => {
          const cost = Math.floor(upgrade.baseCost * Math.pow(1.15, upgrade.count));
          const canAfford = crumbs >= cost;

          return (
            <button
              key={upgrade.id}
              onClick={() => onBuy(upgrade.id)}
              disabled={!canAfford}
              className={`w-full group p-4 rounded-xl flex items-center gap-4 transition-all border ${
                canAfford 
                ? 'bg-white/5 border-white/10 hover:bg-white/10 active:scale-95' 
                : 'bg-black/20 border-white/5 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className={`w-14 h-14 rounded-lg flex items-center justify-center text-3xl transition-transform group-hover:scale-110 ${canAfford ? 'bg-amber-600/20' : 'bg-gray-800'}`}>
                {upgrade.icon}
              </div>
              
              <div className="flex-1 text-left">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-lg">{upgrade.name}</h4>
                  <span className="text-xs font-mono text-gray-500">Owned: {upgrade.count}</span>
                </div>
                <p className="text-xs text-gray-400 mb-2">{upgrade.description}</p>
                <div className="flex items-center justify-between">
                  <span className={`font-bold ${canAfford ? 'text-amber-400' : 'text-red-400'}`}>
                    🍪 {cost.toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-500">+{upgrade.cps} cps/unit</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(217, 119, 6, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(217, 119, 6, 0.5);
        }
      `}</style>
    </div>
  );
};
