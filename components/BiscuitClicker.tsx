
import React, { useState } from 'react';

interface Props {
  onClick: () => void;
}

export const BiscuitClicker: React.FC<Props> = ({ onClick }) => {
  const [clicks, setClicks] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const id = Date.now();
    setClicks(prev => [...prev, { id, x, y }]);
    
    onClick();

    setTimeout(() => {
      setClicks(prev => prev.filter(c => c.id !== id));
    }, 1000);
  };

  return (
    <div className="relative cursor-pointer group select-none" onClick={handleClick}>
      {/* Decorative rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-amber-500/10 group-hover:scale-110 transition-transform duration-500"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border border-amber-500/5 group-hover:scale-125 transition-transform duration-700"></div>

      {/* The Biscuit */}
      <div className="relative w-64 h-64 md:w-80 md:h-80 transition-all duration-75 active:scale-90 group-hover:rotate-6">
        <div className="absolute inset-0 bg-amber-700 rounded-full shadow-2xl biscuit-shadow overflow-hidden">
          {/* Crumbs/Chips pattern */}
          <div className="absolute top-8 left-12 w-8 h-8 bg-amber-900 rounded-full opacity-40"></div>
          <div className="absolute top-24 left-32 w-10 h-10 bg-amber-900 rounded-full opacity-40"></div>
          <div className="absolute top-40 left-16 w-6 h-6 bg-amber-900 rounded-full opacity-40"></div>
          <div className="absolute bottom-16 right-20 w-12 h-12 bg-amber-900 rounded-full opacity-40"></div>
          <div className="absolute top-10 right-10 w-9 h-9 bg-amber-900 rounded-full opacity-40"></div>
          
          {/* Surface shine */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10"></div>
        </div>
        
        {/* Main visual */}
        <div className="absolute inset-0 flex items-center justify-center text-9xl">
            🍪
        </div>
      </div>

      {/* Floating Crumbs */}
      {clicks.map(click => (
        <div 
          key={click.id} 
          className="absolute text-amber-400 font-bold text-2xl animate-float-up pointer-events-none select-none z-30"
          style={{ left: click.x, top: click.y }}
        >
          +1
        </div>
      ))}

      {/* Fix: Removed unsupported jsx attribute from style tag */}
      <style>{`
        @keyframes float-up {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-100px) scale(1.5); opacity: 0; }
        }
        .animate-float-up {
          animation: float-up 1s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
