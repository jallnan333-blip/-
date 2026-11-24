import React from 'react';
import { BOARD_TILES } from '../data/gameData';
import { Player } from '../types/game';

export interface EventHighlightedTile {
  index: number;
  type: 'ingredient_market' | 'chance';
}

interface BoardProps {
  players: Player[];
  activePlayerIndex: number;
  highlightedTile?: number | null;
  eventHighlightedTile?: EventHighlightedTile | null;
  children?: React.ReactNode;
}

// Map tile index to CSS 1-based grid coordinates
const TILE_GRID_POSITIONS: Record<number, { col: number; row: number }> = {
  // Top Row (Clockwise 0 to 6)
  0: { col: 1, row: 1 },
  1: { col: 2, row: 1 },
  2: { col: 3, row: 1 },
  3: { col: 4, row: 1 },
  4: { col: 5, row: 1 },
  5: { col: 6, row: 1 },
  6: { col: 7, row: 1 },

  // Right Column (7 to 12)
  7: { col: 7, row: 2 },
  8: { col: 7, row: 3 },
  9: { col: 7, row: 4 },
  10: { col: 7, row: 5 },
  11: { col: 7, row: 6 },
  12: { col: 7, row: 7 },

  // Bottom Row (13 to 18)
  13: { col: 6, row: 7 },
  14: { col: 5, row: 7 },
  15: { col: 4, row: 7 },
  16: { col: 3, row: 7 },
  17: { col: 2, row: 7 },
  18: { col: 1, row: 7 },

  // Left Column (19 to 23)
  19: { col: 1, row: 6 },
  20: { col: 1, row: 5 },
  21: { col: 1, row: 4 },
  22: { col: 1, row: 3 },
  23: { col: 1, row: 2 },
};

export const Board: React.FC<BoardProps> = ({
  players,
  activePlayerIndex,
  highlightedTile,
  eventHighlightedTile,
  children,
}) => {
  return (
    <div className="relative w-full max-w-[940px] aspect-square mx-auto p-2 sm:p-3 bg-amber-100/70 border-4 border-amber-900/20 rounded-3xl shadow-xl select-none">
      <div className="grid grid-cols-7 grid-rows-7 gap-1.5 sm:gap-2 w-full h-full">
        {/* Render 24 Board Tiles */}
        {BOARD_TILES.map((tile) => {
          const pos = TILE_GRID_POSITIONS[tile.index];
          const playersHere = players.filter((p) => p.position === tile.index);
          const isHighlighted = highlightedTile === tile.index;
          const isEventGlowing = eventHighlightedTile?.index === tile.index;
          const isMarketGlow =
            isEventGlowing && eventHighlightedTile?.type === 'ingredient_market';
          const isChanceGlow = isEventGlowing && eventHighlightedTile?.type === 'chance';
          const isCorner = tile.isCorner;

          return (
            <div
              key={tile.index}
              style={{
                gridColumnStart: pos.col,
                gridRowStart: pos.row,
              }}
              className={`relative flex flex-col justify-between p-1 sm:p-1.5 rounded-xl border transition-all duration-300 overflow-hidden ${
                isCorner
                  ? 'bg-gradient-to-br shadow-md border-amber-900/30'
                  : isMarketGlow
                  ? 'bg-gradient-to-br from-emerald-100 via-teal-50 to-emerald-200 border-emerald-500 ring-4 ring-emerald-400 z-30 animate-tile-glow-emerald'
                  : isChanceGlow
                  ? 'bg-gradient-to-br from-purple-100 via-fuchsia-50 to-indigo-200 border-purple-500 ring-4 ring-purple-400 z-30 animate-tile-glow-purple'
                  : 'bg-white hover:bg-amber-50/80 border-amber-200/80 shadow-xs'
              } ${
                isCorner && tile.index === 0
                  ? 'from-amber-500 to-orange-500 text-white font-bold'
                  : isCorner && tile.index === 6
                  ? 'from-slate-700 to-slate-900 text-white font-bold'
                  : isCorner && tile.index === 12
                  ? 'from-amber-400 to-yellow-500 text-amber-950 font-bold'
                  : isCorner && tile.index === 18
                  ? 'from-cyan-600 to-blue-700 text-white font-bold'
                  : ''
              } ${
                !isEventGlowing && isHighlighted
                  ? 'ring-4 ring-amber-400 ring-offset-2 scale-105 z-20 animate-pulse'
                  : ''
              }`}
            >
              {/* Shimmer Light Sweep Overlay when landing on Market / Chance */}
              {isEventGlowing && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-xl"
                >
                  <div
                    className={`absolute inset-y-0 w-1/2 animate-tile-shimmer ${
                      isMarketGlow
                        ? 'bg-gradient-to-r from-transparent via-white/80 to-transparent'
                        : 'bg-gradient-to-r from-transparent via-amber-100/85 to-transparent'
                    }`}
                  />
                </div>
              )}

              {/* Tile Header: Index + Icon */}
              <div className="relative z-10 flex items-center justify-between text-[10px] sm:text-xs">
                <span
                  className={`font-mono text-[9px] sm:text-[10px] px-1 py-0.2 rounded font-semibold ${
                    isCorner
                      ? 'bg-black/20 text-white'
                      : isMarketGlow
                      ? 'bg-emerald-600 text-white'
                      : isChanceGlow
                      ? 'bg-purple-600 text-white'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  #{tile.index}
                </span>
                <span
                  className={`text-sm sm:text-base leading-none drop-shadow-xs transition-transform duration-300 ${
                    isEventGlowing ? 'scale-125' : ''
                  }`}
                >
                  {tile.icon}
                </span>
              </div>

              {/* Tile Name & Short Info */}
              <div className="my-auto text-center px-0.5">
                <div
                  className={`text-[10px] sm:text-xs font-bold leading-tight truncate ${
                    isCorner ? 'text-white' : 'text-slate-800'
                  }`}
                  title={tile.name}
                >
                  {tile.name}
                </div>
                <div
                  className={`hidden sm:block text-[9px] leading-tight truncate mt-0.5 ${
                    isCorner
                      ? 'text-white/80'
                      : tile.type === 'ingredient_market'
                      ? 'text-emerald-700'
                      : tile.type === 'chance'
                      ? 'text-purple-700'
                      : tile.type === 'global_news'
                      ? 'text-red-600'
                      : tile.type === 'local_news'
                      ? 'text-blue-700'
                      : 'text-slate-500'
                  }`}
                >
                  {tile.type === 'ingredient_market' && '재료 뽑기'}
                  {tile.type === 'chance' && '아이템 획득'}
                  {tile.type === 'global_news' && '전원 특보'}
                  {tile.type === 'local_news' && '개인 특보'}
                  {tile.type === 'start' && '도우/소스/치즈'}
                  {tile.type === 'prison' && '2턴 정지'}
                  {tile.type === 'festival' && '재료 선택'}
                  {tile.type === 'staff_office' && '알바 영입'}
                </div>
              </div>

              {/* Player Pawns standing on this tile */}
              <div className="flex items-center justify-center gap-1 min-h-[22px] sm:min-h-[26px] z-10">
                {playersHere.map((player) => {
                  const isActive = players[activePlayerIndex]?.id === player.id;
                  return (
                    <div
                      key={player.id}
                      className={`relative flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-white shadow-md text-xs sm:text-sm transition-transform duration-200 ${
                        isActive ? 'scale-110 ring-2 ring-amber-400 animate-bounce' : ''
                      }`}
                      style={{ backgroundColor: player.color }}
                      title={`${player.name} (${player.score}점)`}
                    >
                      <span>{player.avatar}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Center Board (5x5 Inner Area) */}
        <div
          style={{
            gridColumnStart: 2,
            gridColumnEnd: 7,
            gridRowStart: 2,
            gridRowEnd: 7,
          }}
          className="relative bg-amber-50/90 rounded-2xl border-2 border-amber-200/90 p-1.5 sm:p-3 shadow-inner flex flex-col justify-between overflow-y-auto scrollbar-thin h-full min-h-0"
        >
          {children}
        </div>
      </div>
    </div>
  );
};
