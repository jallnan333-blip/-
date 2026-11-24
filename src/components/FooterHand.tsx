import { Player, ItemCard, PizzaRecipe, GamePhase } from '../types/game';
import { checkRecipeFulfillable } from '../utils/recipeMatcher';
import { Sparkles, Utensils, Zap, UserCheck, ShieldCheck, Star } from 'lucide-react';

interface FooterHandProps {
  player: Player | null;
  targetRecipe: PizzaRecipe | null;
  onUseItem: (item: ItemCard, itemIndex?: number) => void;
  onCraftPizza: () => void;
  isCurrentPlayerTurn: boolean;
  canAct: boolean;
  gamePhase?: GamePhase;
  onRollDice?: () => void;
  onEndTurn?: () => void;
  isRolling?: boolean;
  extraTurnAvailable?: boolean;
}

export const FooterHand: React.FC<FooterHandProps> = ({
  player,
  targetRecipe,
  onUseItem,
  onCraftPizza,
  isCurrentPlayerTurn,
  canAct,
  gamePhase,
  onRollDice,
  onEndTurn,
  isRolling,
  extraTurnAvailable,
}) => {
  if (!player) return null;

  const maxIngredients = player.staff?.id === 'staff_5' ? 12 : 10;
  const maxItems = 2;

  const craftMatch = targetRecipe
    ? checkRecipeFulfillable(player.ingredients, targetRecipe, player.jokerTokens)
    : null;

  return (
    <div className="w-full bg-white/95 border-t-2 border-amber-200/90 shadow-2xl p-2 sm:p-3 text-slate-800">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch gap-3">
        {/* Left Column: Player Info & Staff Card */}
        <div className="flex sm:flex-col justify-between sm:justify-start gap-2 lg:w-64 shrink-0 bg-amber-50/70 border border-amber-200 rounded-2xl p-2.5">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl shadow-sm border border-white"
              style={{ backgroundColor: player.color }}
            >
              {player.avatar}
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900 leading-tight">
                {player.name}의 주방
              </div>
              <div className="text-[11px] text-amber-900 font-semibold flex items-center gap-1">
                <span>총 매출:</span>
                <span className="font-mono font-bold text-amber-700">{player.score}점</span>
                <span>/ 60점</span>
              </div>
            </div>
          </div>

          {/* Active Part-Time Worker Card */}
          <div className="bg-white border border-cyan-200 rounded-xl p-2 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-900 mb-0.5">
              <UserCheck className="w-3.5 h-3.5 text-cyan-600" />
              <span>보유 알바생: {player.staff ? player.staff.name : '없음'}</span>
            </div>
            {player.staff ? (
              <div>
                <div className="text-[10px] font-semibold text-cyan-700">
                  {player.staff.icon} {player.staff.passiveName} ({player.staff.title})
                </div>
                <div className="text-[9px] text-slate-600 leading-snug line-clamp-2">
                  {player.staff.description}
                </div>
                {player.staff.id === 'staff_6' && (
                  <div className="text-[9px] font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    {player.cleanlinessManagerUsed
                      ? '1회 면제 사용 완료'
                      : '1회 면제 사용 가능!'}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-[10px] text-slate-400">
                인력 사무소(18번 칸)에서 알바생을 고용하세요!
              </div>
            )}
          </div>

          {/* Quick Roll / Turn Action Button in Footer */}
          {gamePhase === 'WAITING_ROLL' && onRollDice && (
            <button
              onClick={onRollDice}
              disabled={isRolling}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black text-xs sm:text-sm shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ring-2 ring-orange-400 animate-pulse"
            >
              <span className="text-base">🎲</span>
              <span>주사위 굴리기</span>
            </button>
          )}
          {gamePhase === 'TURN_END' && onEndTurn && (
            <button
              onClick={onEndTurn}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>{extraTurnAvailable ? '✨ 더블 턴 굴리기' : '턴 종료 ⏩'}</span>
            </button>
          )}
        </div>

        {/* Center Section: Ingredients Hand (Flex scroll) */}
        <div className="flex-1 min-w-0 bg-white border border-amber-200 rounded-2xl p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <Utensils className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-bold text-slate-900">보유 재료 카드</span>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                  player.ingredients.length > maxIngredients
                    ? 'bg-rose-100 text-rose-700 animate-pulse'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {player.ingredients.length} / {maxIngredients}장
              </span>
            </div>

            {/* Joker Tokens if any */}
            {player.jokerTokens > 0 && (
              <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span>조커 토큰 {player.jokerTokens}개 보유</span>
              </div>
            )}
          </div>

          {/* Cards List */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 min-h-[72px] scrollbar-thin">
            {player.ingredients.length === 0 ? (
              <div className="text-xs text-slate-400 italic py-3 px-2">
                재료가 없습니다. 재료 마켓이나 START 본점을 통과해 재료를 모으세요!
              </div>
            ) : (
              player.ingredients.map((card) => {
                const isDough = card.category === 'dough';
                const isSauce = card.category === 'sauce';
                const isMeat = card.category === 'meat';

                return (
                  <div
                    key={card.id}
                    className={`shrink-0 w-24 sm:w-28 p-1.5 rounded-xl border transition-all duration-200 flex flex-col justify-between ${
                      card.isRare
                        ? 'bg-gradient-to-b from-amber-100 via-amber-50 to-yellow-100 border-amber-400 shadow-sm ring-1 ring-amber-300'
                        : isDough
                        ? 'bg-orange-50/70 border-orange-200'
                        : isSauce
                        ? 'bg-red-50/70 border-red-200'
                        : isMeat
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-emerald-50/70 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px]">
                      <span className="text-base">{card.icon}</span>
                      {card.isRare ? (
                        <span className="px-1 py-0.2 rounded bg-amber-400 text-amber-950 font-bold flex items-center gap-0.5 shadow-xs">
                          <Sparkles className="w-2.5 h-2.5" /> 희귀
                        </span>
                      ) : (
                        <span className="text-slate-500 font-semibold">
                          {isDough
                            ? '도우'
                            : isSauce
                            ? '소스'
                            : isMeat
                            ? '고기'
                            : '야채'}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[11px] font-bold truncate mt-1 ${
                        card.isRare ? 'text-amber-950' : 'text-slate-800'
                      }`}
                      title={card.name}
                    >
                      {card.name}
                    </div>
                    <div
                      className="text-[9px] text-slate-500 truncate"
                      title={card.description}
                    >
                      {card.description}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Section: Items & Pizza Quick Craft */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-2 lg:w-80 shrink-0">
          {/* Item Cards (Max 2) */}
          <div className="flex-1 bg-purple-50/60 border border-purple-200 rounded-2xl p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-purple-600" />
                <span className="text-xs font-bold text-purple-950">보유 아이템</span>
                <span className="text-[10px] font-mono px-1 rounded bg-purple-100 text-purple-800 font-bold">
                  {player.items.length} / {maxItems}개
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto min-h-[50px]">
              {player.items.length === 0 ? (
                <div className="text-[11px] text-purple-400 italic py-1">
                  보유한 아이템 카드가 없습니다.
                </div>
              ) : (
                player.items.map((item, idx) => (
                  <div
                    key={`${item.id}_${idx}`}
                    className="shrink-0 flex-1 min-w-[130px] bg-white border border-purple-300 rounded-xl p-1.5 shadow-xs flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{item.icon}</span>
                      <span
                        className={`text-[9px] px-1 rounded font-bold ${
                          item.type === 'attack'
                            ? 'bg-rose-100 text-rose-800'
                            : item.type === 'defense'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {item.type === 'attack'
                          ? '공격'
                          : item.type === 'defense'
                          ? '방어'
                          : '조작'}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-slate-800 truncate">
                      {item.name}
                    </div>
                    <div className="text-[9px] text-slate-500 truncate mb-1">
                      {item.description}
                    </div>
                    <button
                      onClick={() => onUseItem(item, idx)}
                      disabled={!isCurrentPlayerTurn || !canAct}
                      className="w-full py-1 rounded bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-[10px] font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      사용하기
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Pizza Craft Indicator */}
          {targetRecipe && craftMatch && (
            <div
              className={`p-2 rounded-2xl border transition-all duration-300 flex items-center justify-between ${
                craftMatch.canFulfill
                  ? 'bg-gradient-to-r from-amber-100 via-orange-100 to-amber-200 border-amber-400 shadow-md ring-2 ring-amber-300 animate-pulse'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500">목표 피자 진행도</div>
                <div className="text-xs font-bold text-slate-900 truncate">
                  {targetRecipe.icon} {targetRecipe.name} (+{targetRecipe.points}점)
                </div>
                <div className="text-[9px] text-slate-600 mt-0.5">
                  {craftMatch.canFulfill ? (
                    <span className="text-emerald-700 font-bold">
                      🎉 모든 재료 준비 완료!
                      {craftMatch.rareIngredientsCount > 0 &&
                        ` (희귀 +${craftMatch.rareIngredientsCount * 5}점)`}
                    </span>
                  ) : (
                    <span>
                      부족: {craftMatch.missingRequirements.map((m) => m.description).join(', ')}
                    </span>
                  )}
                </div>
              </div>

              {craftMatch.canFulfill && (
                <button
                  onClick={onCraftPizza}
                  disabled={!isCurrentPlayerTurn || !canAct}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer"
                >
                  피자 굽기!
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
