import React from 'react';
import { Player, PizzaRecipe, GamePhase } from '../types/game';
import { Dice } from './Dice';
import { Sparkles, Award, Shield, AlertTriangle, Bike, Star, ChefHat } from 'lucide-react';

interface CenterBoardProps {
  players: Player[];
  activePlayerIndex: number;
  targetRecipes: Record<number, PizzaRecipe>;
  diceValues: [number, number];
  isRolling: boolean;
  isDouble: boolean;
  gamePhase: GamePhase;
  extraTurnAvailable: boolean;
  deckCounts: {
    recipes: number;
    ingredients: number;
    items: number;
    news: number;
    staff: number;
    discardIngredients: number;
  };
  onRollDice: () => void;
  onEndTurn: () => void;
  canCraftActivePizza: boolean;
  onCraftPizza: () => void;
  onOpenDiscardModal?: () => void;
  onAutoDiscard?: () => void;
}

export const CenterBoard: React.FC<CenterBoardProps> = ({
  players,
  activePlayerIndex,
  targetRecipes,
  diceValues,
  isRolling,
  isDouble,
  gamePhase,
  extraTurnAvailable,
  deckCounts,
  onRollDice,
  onEndTurn,
  canCraftActivePizza,
  onCraftPizza,
  onOpenDiscardModal,
  onAutoDiscard,
}) => {
  const activePlayer = players[activePlayerIndex];
  const activeRecipe = activePlayer ? targetRecipes[activePlayer.id] : null;

  return (
    <div className="flex flex-col justify-between h-full w-full gap-2 text-slate-800">
      {/* 1. Top Section: 5 Card Decks */}
      <div className="grid grid-cols-5 gap-1 sm:gap-2">
        {/* Recipe Deck */}
        <div className="bg-amber-100/90 border border-amber-300 rounded-xl p-1 sm:p-1.5 text-center shadow-xs flex flex-col items-center justify-center">
          <span className="text-base sm:text-lg">🍕</span>
          <span className="text-[10px] sm:text-xs font-bold text-amber-900 truncate w-full">
            레시피
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] text-amber-800">
            {deckCounts.recipes}장
          </span>
        </div>

        {/* Ingredient Deck */}
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-1 sm:p-1.5 text-center shadow-xs flex flex-col items-center justify-center">
          <span className="text-base sm:text-lg">🧀</span>
          <span className="text-[10px] sm:text-xs font-bold text-emerald-900 truncate w-full">
            재료덱
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] text-emerald-700">
            {deckCounts.ingredients}장
          </span>
        </div>

        {/* Item Deck */}
        <div className="bg-purple-50 border border-purple-300 rounded-xl p-1 sm:p-1.5 text-center shadow-xs flex flex-col items-center justify-center">
          <span className="text-base sm:text-lg">❓</span>
          <span className="text-[10px] sm:text-xs font-bold text-purple-900 truncate w-full">
            찬스아이템
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] text-purple-700">
            {deckCounts.items}장
          </span>
        </div>

        {/* News Deck */}
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-1 sm:p-1.5 text-center shadow-xs flex flex-col items-center justify-center">
          <span className="text-base sm:text-lg">📰</span>
          <span className="text-[10px] sm:text-xs font-bold text-rose-900 truncate w-full">
            뉴스특보
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] text-rose-700">
            {deckCounts.news}장
          </span>
        </div>

        {/* Staff Deck */}
        <div className="bg-sky-50 border border-sky-300 rounded-xl p-1 sm:p-1.5 text-center shadow-xs flex flex-col items-center justify-center">
          <span className="text-base sm:text-lg">💼</span>
          <span className="text-[10px] sm:text-xs font-bold text-sky-900 truncate w-full">
            알바생
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] text-sky-700">
            {deckCounts.staff}장
          </span>
        </div>
      </div>

      {/* 2. Middle Section: Active Player Status & Target Pizza */}
      {activePlayer && (
        <div className="bg-white/95 rounded-2xl border border-amber-200 p-2 sm:p-3 shadow-sm flex flex-col gap-2">
          {/* Header Row: Player Avatar, Name & Turn Badge */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-lg shadow-sm border border-white"
                style={{ backgroundColor: activePlayer.color }}
              >
                {activePlayer.avatar}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xs sm:text-sm text-slate-900">
                    {activePlayer.name}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-amber-100 text-amber-800 font-bold">
                    현재 턴
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <span>알바생:</span>
                  <span className="font-semibold text-slate-700">
                    {activePlayer.staff ? `${activePlayer.staff.icon} ${activePlayer.staff.name}` : '없음'}
                  </span>
                </div>
              </div>
            </div>

            {/* Score & Progress to 60 */}
            <div className="text-right">
              <div className="flex items-center justify-end gap-1 text-xs sm:text-sm font-bold text-amber-900">
                <Award className="w-4 h-4 text-amber-600" />
                <span className="font-mono text-base sm:text-lg">{activePlayer.score}</span>
                <span className="text-xs text-slate-500 font-normal">/ 60점</span>
              </div>
              <div className="w-24 sm:w-28 bg-amber-100 rounded-full h-1.5 overflow-hidden mt-0.5">
                <div
                  className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (activePlayer.score / 60) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Player Active Buffs / Debuffs */}
          <div className="flex flex-wrap items-center gap-1 text-[10px]">
            {activePlayer.inPrison && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">
                <AlertTriangle className="w-3 h-3" /> 감옥 수감 ({activePlayer.prisonTurnsLeft}턴 남음)
              </span>
            )}
            {activePlayer.hasShield && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                <Shield className="w-3 h-3" /> 방어막 보유
              </span>
            )}
            {activePlayer.influencerBuff && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">
                <Sparkles className="w-3 h-3" /> 인플루언서 버프 (+5점)
              </span>
            )}
            {activePlayer.jokerTokens > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                <Star className="w-3 h-3 text-amber-600" /> 조커 토큰 {activePlayer.jokerTokens}개
              </span>
            )}
            {activePlayer.motorcycleMoveBonus && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                <Bike className="w-3 h-3" /> 이동 +3 보너스
              </span>
            )}
            {activePlayer.singleDicePenalty && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-800">
                주사위 1개 페널티
              </span>
            )}
          </div>

          {/* Current Target Recipe Card */}
          {activeRecipe && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{activeRecipe.icon}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold text-amber-950">
                      {activeRecipe.name}
                    </span>
                    <span className="text-[10px] font-mono px-1 rounded bg-amber-200 text-amber-900 font-bold">
                      +{activeRecipe.points}점
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-600 leading-tight">
                    {activeRecipe.description}
                  </div>
                </div>
              </div>

              {canCraftActivePizza && (
                <button
                  onClick={onCraftPizza}
                  className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-bold shadow-md hover:from-orange-600 hover:to-amber-600 transition-all duration-200 flex items-center gap-1 animate-pulse shrink-0 cursor-pointer"
                >
                  <ChefHat className="w-3.5 h-3.5" />
                  피자 굽기!
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Bottom Section: Dice & Action Controls */}
      <div className="flex flex-col items-center justify-center gap-2 mt-auto pt-1">
        {/* Dice Row (Clickable) */}
        <div
          onClick={gamePhase === 'WAITING_ROLL' && !isRolling ? onRollDice : undefined}
          className={`flex items-center gap-3 p-1.5 rounded-2xl transition-all ${
            gamePhase === 'WAITING_ROLL' && !isRolling
              ? 'cursor-pointer hover:scale-105 active:scale-95 ring-2 ring-amber-400 hover:ring-amber-500 bg-amber-100/50'
              : ''
          }`}
          title={gamePhase === 'WAITING_ROLL' ? '주사위를 클릭하여 굴리세요!' : ''}
        >
          <Dice value={diceValues[0]} isRolling={isRolling} />
          {!activePlayer?.singleDicePenalty && (
            <Dice value={diceValues[1]} isRolling={isRolling} />
          )}
        </div>

        {/* Double Banner */}
        {isDouble && !isRolling && !activePlayer?.singleDicePenalty && (
          <div className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full flex items-center gap-1 animate-bounce">
            <Sparkles className="w-3 h-3" />
            더블! (주사위 1회 추가 굴림 획득)
          </div>
        )}

        {/* Action Button: Roll Dice or End Turn */}
        <div className="flex flex-col items-center gap-1 w-full max-w-sm">
          {gamePhase === 'WAITING_ROLL' && (
            <>
              <button
                onClick={onRollDice}
                disabled={isRolling}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black text-base sm:text-lg shadow-xl hover:shadow-2xl hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 ring-4 ring-orange-400/80 animate-pulse"
              >
                <span className="text-2xl">🎲</span>
                <span>
                  {activePlayer?.inPrison ? '감옥 탈출 주사위 굴리기 (더블 필요)' : '주사위 굴리기 (SPACE)'}
                </span>
              </button>
              <span className="text-[11px] text-amber-900 font-bold bg-amber-100/90 px-2.5 py-0.5 rounded-full mt-0.5">
                👆 버튼이나 주사위를 누르면 이동합니다 (스페이스바 가능)
              </span>
            </>
          )}

          {gamePhase === 'TURN_END' && (
            <button
              onClick={onEndTurn}
              className="w-full py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-black text-base shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{extraTurnAvailable ? '✨ 더블 보너스 턴 시작' : '턴 종료하기 ⏩ (SPACE)'}</span>
            </button>
          )}

          {gamePhase === 'MOVING' && (
            <div className="w-full py-2.5 text-center text-xs font-bold text-amber-900 bg-amber-200/90 rounded-2xl animate-pulse">
              🏃 말이 칸을 따라 이동 중입니다...
            </div>
          )}

          {gamePhase === 'TILE_EVENT' && (
            <div className="w-full py-2.5 text-center text-xs font-bold text-emerald-900 bg-emerald-200/90 rounded-2xl">
              ✨ 칸 이벤트 처리 중...
            </div>
          )}

          {gamePhase === 'HAND_LIMIT_CHECK' && (
            <div className="w-full flex flex-col gap-2 p-2 bg-rose-50 border-2 border-rose-300 rounded-2xl animate-in fade-in">
              <div className="text-center text-xs font-black text-rose-700 flex items-center justify-center gap-1.5">
                <span className="text-sm">⚠️</span>
                <span>손패 한도 초과! 카드를 버려야 합니다.</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onOpenDiscardModal}
                  className="py-2 px-2 sm:px-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>🗑️</span>
                  <span>버릴 카드 선택</span>
                </button>
                <button
                  onClick={onAutoDiscard}
                  className="py-2 px-2 sm:px-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>⚡</span>
                  <span>자동 정리 & 완료</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
