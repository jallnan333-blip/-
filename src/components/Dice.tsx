import React, { useState, useEffect } from 'react';

interface DiceProps {
  value: number;
  isRolling: boolean;
  color?: string;
}

export const Dice: React.FC<DiceProps> = ({ value, isRolling, color = 'bg-white' }) => {
  const [displayValue, setDisplayValue] = useState<number>(value);

  // Scramble numbers rapidly while rolling for ~1 second
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRolling) {
      interval = setInterval(() => {
        setDisplayValue(Math.floor(Math.random() * 6) + 1);
      }, 55);
    } else {
      setDisplayValue(value);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRolling, value]);

  // Pips layout for dice values 1-6
  const renderPips = (val: number) => {
    switch (val) {
      case 1:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2">
            <div className="col-start-2 row-start-2 flex items-center justify-center">
              <span className="w-4 h-4 rounded-full bg-red-600 shadow-inner" />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2">
            <div className="col-start-1 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2">
            <div className="col-start-1 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-2 row-start-2 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
          </div>
        );
      case 4:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2">
            <div className="col-start-1 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-1 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2">
            <div className="col-start-1 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-2 row-start-2 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-1 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
          </div>
        );
      case 6:
      default:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2">
            <div className="col-start-1 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-1 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-1 row-start-2 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-2 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-1 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
            <div className="col-start-3 row-start-3 flex items-center justify-center">
              <span className="w-3 h-3 rounded-full bg-slate-800" />
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className={`w-14 h-14 sm:w-16 sm:h-16 ${color} rounded-2xl border-2 border-amber-900/30 shadow-lg transition-all select-none ${
        isRolling
          ? 'animate-dice-tumble scale-110 shadow-2xl ring-4 ring-amber-400/70'
          : 'hover:scale-105 active:scale-95 shadow-md'
      }`}
    >
      {renderPips(displayValue)}
    </div>
  );
};
