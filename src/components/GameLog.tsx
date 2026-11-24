import React from 'react';
import { GameLogEntry } from '../types/game';
import { ScrollText, Sparkles } from 'lucide-react';

interface GameLogProps {
  logs: GameLogEntry[];
}

export const GameLog: React.FC<GameLogProps> = ({ logs }) => {
  return (
    <div className="bg-white/95 border border-amber-200 rounded-2xl p-2.5 shadow-sm flex flex-col h-full max-h-56">
      <div className="flex items-center justify-between pb-1.5 border-b border-amber-100 mb-1.5 shrink-0">
        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
          <ScrollText className="w-3.5 h-3.5 text-amber-600" />
          <span>게임 실시간 중계</span>
        </div>
        <span className="text-[10px] text-slate-400">최근 기록</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 text-xs pr-1 scrollbar-thin">
        {logs.length === 0 ? (
          <div className="text-slate-400 text-center py-4 text-[11px]">
            주사위를 굴려 게임을 시작해보세요!
          </div>
        ) : (
          logs.map((log) => {
            return (
              <div
                key={log.id}
                className={`p-1.5 rounded-xl border text-[11px] leading-snug flex items-start gap-1.5 ${
                  log.type === 'craft'
                    ? 'bg-amber-50 border-amber-300 text-amber-950 font-semibold'
                    : log.type === 'victory'
                    ? 'bg-yellow-100 border-yellow-400 text-yellow-950 font-bold'
                    : log.type === 'news'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : log.type === 'staff'
                    ? 'bg-cyan-50 border-cyan-200 text-cyan-900'
                    : log.type === 'item'
                    ? 'bg-purple-50 border-purple-200 text-purple-900'
                    : log.type === 'warning'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <span className="shrink-0 mt-0.5 text-xs">
                  {log.type === 'craft' && '🍕'}
                  {log.type === 'victory' && '🏆'}
                  {log.type === 'news' && '📰'}
                  {log.type === 'staff' && '💼'}
                  {log.type === 'item' && '⚡'}
                  {log.type === 'roll' && '🎲'}
                  {log.type === 'move' && '👣'}
                  {log.type === 'event' && '✨'}
                  {log.type === 'warning' && '⚠️'}
                </span>
                <div className="flex-1 min-w-0">
                  <span>{log.message}</span>
                </div>
                <span className="shrink-0 text-[9px] text-slate-400 font-mono">
                  {log.timestamp}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
