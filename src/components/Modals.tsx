import React, { useState, useEffect, useRef } from 'react';
import { sound } from '../utils/sound';
import {
  Player,
  IngredientCard,
  StaffCard,
  NewsCard,
  ItemCard,
  PizzaRecipe,
} from '../types/game';
import { INGREDIENT_CARDS, STAFF_CARDS, PIZZA_RECIPES, ITEM_CARDS, NEWS_CARDS } from '../data/gameData';
import { SavedGameState, formatSavedTimestamp } from '../utils/storage';
import {
  Award,
  Sparkles,
  UserCheck,
  AlertOctagon,
  RefreshCw,
  BookOpen,
  X,
  CheckCircle,
  FolderOpen,
  Trash2,
  Play,
} from 'lucide-react';

// ==========================================
// 1. Game Setup Modal (2-4 Players)
// ==========================================
interface SetupModalProps {
  isOpen: boolean;
  onStartGame: (playerConfigs: { name: string; avatar: string; color: string }[]) => void;
  savedGame?: SavedGameState | null;
  onLoadSavedGame?: () => void;
  onClearSavedGame?: () => void;
  canCancel?: boolean;
  onCancel?: () => void;
}

const DEFAULT_AVATARS = ['🐻', '🦊', '🐱', '🐰', '🐶', '🐼', '🦁', '🐨'];
const DEFAULT_COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'];

export const SetupModal: React.FC<SetupModalProps> = ({
  isOpen,
  onStartGame,
  savedGame = null,
  onLoadSavedGame,
  onClearSavedGame,
  canCancel = false,
  onCancel,
}) => {
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [players, setPlayers] = useState([
    { name: '1P 마스터 셰프', avatar: '🐻', color: '#EF4444' },
    { name: '2P 도우 장인', avatar: '🦊', color: '#3B82F6' },
    { name: '3P 토핑 마법사', avatar: '🐱', color: '#10B981' },
    { name: '4P 소스 달인', avatar: '🐰', color: '#F59E0B' },
  ]);
  const [showNewGameForm, setShowNewGameForm] = useState<boolean>(!savedGame);

  useEffect(() => {
    if (isOpen) {
      setShowNewGameForm(!savedGame);
    }
  }, [isOpen, savedGame]);

  if (!isOpen) return null;

  const handleStart = () => {
    onStartGame(players.slice(0, playerCount));
  };

  const savedCurrentPlayer = savedGame
    ? savedGame.players[savedGame.activePlayerIndex] || savedGame.players[0]
    : null;
  const savedTimeText = savedGame ? formatSavedTimestamp(savedGame.savedAt) : '';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border-4 border-amber-400 shadow-2xl max-w-xl w-full p-5 sm:p-6 text-slate-800 animate-in fade-in zoom-in-95 duration-200 my-auto relative">
        {canCancel && onCancel && (
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full transition-colors cursor-pointer"
            title="현재 게임으로 돌아가기"
            aria-label="현재 게임으로 돌아가기"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Title & Introduction */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-100 text-3xl mb-1 shadow-inner animate-bounce">
            🍕
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-amber-950 font-jua">
            피자 마블 (Pizza Marble)
          </h2>
          <p className="text-xs text-amber-800 font-semibold mt-0.5">
            전국 최고의 피자 명장을 가리는 2D 보드게임 대회에 오신 것을 환영합니다!
          </p>
        </div>

        {/* Saved Game Prompt View */}
        {savedGame && !showNewGameForm ? (
          <div className="space-y-4">
            <div className="bg-emerald-50/70 border-2 border-emerald-300 rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-emerald-950 font-jua flex items-center gap-1.5">
                    <FolderOpen className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>마지막으로 저장된 데이터를 불러올까요?</span>
                  </h3>
                  <p className="text-xs text-emerald-800 mt-1 flex flex-wrap items-center gap-1.5 font-medium">
                    <span className="font-mono tabular-nums font-bold">{savedGame.turnCount}턴</span>
                    <span aria-hidden="true">·</span>
                    <span>현재 차례: {savedCurrentPlayer?.name}</span>
                    {savedTimeText && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-emerald-700">{savedTimeText} 저장</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Saved Players Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {savedGame.players.map((sp, idx) => (
                  <div
                    key={sp.id}
                    className={`flex items-center justify-between p-2.5 rounded-xl border bg-white ${
                      idx === savedGame.activePlayerIndex
                        ? 'border-emerald-400 ring-1 ring-emerald-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-sm border border-white shadow-xs shrink-0"
                        style={{ backgroundColor: sp.color }}
                      >
                        {sp.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {sp.name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                          피자 {sp.pizzasMade.length}판 · 재료 {sp.ingredients.length}장
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-black text-amber-700 font-mono tabular-nums shrink-0 pl-2">
                      {sp.score}점
                    </div>
                  </div>
                ))}
              </div>

              {/* Saved Decks Summary */}
              <div className="text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-200/80 font-mono tabular-nums">
                <span>
                  남은 덱: 재료 {savedGame.ingredientDeck.length}장 · 레시피 {savedGame.recipeDeck.length}장 · 아이템 {savedGame.itemDeck.length}장 · 특보 {savedGame.newsDeck.length}장
                </span>
              </div>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="space-y-2">
              {onLoadSavedGame && (
                <button
                  onClick={onLoadSavedGame}
                  className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-black text-base shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>마지막 저장 데이터 불러오기</span>
                </button>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={() => setShowNewGameForm(true)}
                  className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <span>🆕</span>
                  <span>새 게임 시작하기</span>
                </button>

                {onClearSavedGame && (
                  <button
                    onClick={() => {
                      onClearSavedGame();
                      setShowNewGameForm(true);
                    }}
                    className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>저장 데이터 삭제</span>
                  </button>
                )}
              </div>

              {canCancel && onCancel && (
                <button
                  onClick={onCancel}
                  className="w-full py-2 px-4 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  현재 게임으로 돌아가기
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {savedGame && (
              <div className="mb-3 flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs">
                <span className="text-emerald-900 font-semibold">
                  저장된 게임({savedGame.turnCount}턴) 기록이 있습니다.
                </span>
                <button
                  onClick={() => setShowNewGameForm(false)}
                  className="text-emerald-700 hover:text-emerald-900 font-bold underline cursor-pointer whitespace-nowrap shrink-0 ml-2"
                >
                  불러오기 화면으로
                </button>
              </div>
            )}

        {/* Core Rules Guide Card (Requirement #1) */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 mb-4 space-y-2 text-xs">
          <div className="font-bold text-amber-950 flex items-center gap-1.5 text-xs sm:text-sm">
            <span>📖</span>
            <span>게임 핵심 규칙 & 승리 조건</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] leading-relaxed text-slate-700">
            <div className="bg-white p-2 rounded-xl border border-amber-100">
              <span className="font-bold text-amber-900">🏆 승리 조건:</span> 피자를 완성해 판매한 <strong>총 매출 점수 60점</strong>에 먼저 도달하는 셰프가 최종 승리합니다!
            </div>
            <div className="bg-white p-2 rounded-xl border border-amber-100">
              <span className="font-bold text-amber-900">🎲 주사위 더블:</span> 주사위 2개의 눈이 같으면 턴 종료 후 <strong>주사위 1회 추가 굴림</strong> 기회를 얻습니다!
            </div>
            <div className="bg-white p-2 rounded-xl border border-amber-100">
              <span className="font-bold text-amber-900">🍕 피자 자동 완성:</span> 손패의 재료가 내 '목표 레시피' 조건과 일치하면 즉시 피자가 구워져 <strong>점수 획득 + 새 레시피 오픈!</strong>
            </div>
            <div className="bg-white p-2 rounded-xl border border-amber-100">
              <span className="font-bold text-amber-900">✨ [희귀] 재료 보너스:</span> [희귀] 태그 재료로 피자를 완성하면 <strong>장당 +5점 보너스</strong> 추가 가산!
            </div>
          </div>

          <div className="text-[10px] text-amber-800 bg-amber-100/60 p-1.5 rounded-lg flex items-center justify-between">
            <span>💼 시작 시 각 플레이어에게 고유 패시브를 지닌 <strong>알바생 1명</strong>이 배정됩니다!</span>
            <span className="font-mono font-bold">손패 한도: 재료 10장 / 아이템 2장</span>
          </div>
        </div>

        {/* Player Count Selection */}
        <div className="mb-4">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            참가 인원 선택 (기본 2인)
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[2, 3, 4].map((count) => (
              <button
                key={count}
                onClick={() => setPlayerCount(count)}
                className={`py-2 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                  playerCount === count
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {count}인 플레이
              </button>
            ))}
          </div>
        </div>

        {/* Players Configuration */}
        <div className="space-y-2 mb-5 max-h-48 overflow-y-auto pr-1">
          {players.slice(0, playerCount).map((p, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200 bg-slate-50/60"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-lg shadow-xs border-2 border-white shrink-0"
                style={{ backgroundColor: p.color }}
              >
                {p.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => {
                    const next = [...players];
                    next[idx].name = e.target.value;
                    setPlayers(next);
                  }}
                  className="w-full text-xs font-bold px-2 py-1 bg-white border border-slate-300 rounded-lg text-slate-800 truncate"
                  placeholder={`플레이어 ${idx + 1}`}
                  maxLength={12}
                />
              </div>
              {/* Avatar Selector */}
              <select
                value={p.avatar}
                onChange={(e) => {
                  const next = [...players];
                  next[idx].avatar = e.target.value;
                  setPlayers(next);
                }}
                className="text-xs bg-white border border-slate-300 rounded-lg p-1 shrink-0"
              >
                {DEFAULT_AVATARS.map((av) => (
                  <option key={av} value={av}>
                    {av}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Start Game CTA */}
        <button
          onClick={handleStart}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black text-base shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <span>🏁</span>
          <span>게임 시작 & 알바생/레시피 뽑기!</span>
        </button>
          </>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 2. Start Tile Choice Modal (도우 / 소스 / 치즈)
// ==========================================
interface StartChoiceModalProps {
  isOpen: boolean;
  onSelect: (ingredientName: string) => void;
}

export const StartChoiceModal: React.FC<StartChoiceModalProps> = ({ isOpen, onSelect }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-4 border-amber-400 shadow-2xl max-w-lg w-full p-5 text-center animate-in zoom-in-95 duration-150">
        <div className="text-3xl mb-1">🏁</div>
        <h3 className="text-lg font-black text-amber-950 font-jua">
          START 본점 통과/도착 보너스!
        </h3>
        <p className="text-xs text-slate-600 mb-4">
          도우·소스는 시작 칸에서만 얻을 수 있어요! 원하는 기본 재료 1장을 선택하세요.
        </p>

        {/* Primary Essentials */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-2.5">
          <button
            onClick={() => onSelect('오리지널 도우')}
            className="p-3 rounded-2xl border-2 border-orange-200 bg-orange-50 hover:bg-orange-100 hover:border-orange-400 transition-all text-center group cursor-pointer"
          >
            <div className="text-3xl mb-1 group-hover:scale-110 transition-transform">🥖</div>
            <div className="text-xs font-bold text-orange-950">오리지널 도우</div>
            <div className="text-[10px] text-orange-700 mt-0.5">기본 쫄깃 생도우</div>
          </button>

          <button
            onClick={() => onSelect('토마토 소스')}
            className="p-3 rounded-2xl border-2 border-red-200 bg-red-50 hover:bg-red-100 hover:border-red-400 transition-all text-center group cursor-pointer"
          >
            <div className="text-3xl mb-1 group-hover:scale-110 transition-transform">🍅</div>
            <div className="text-xs font-bold text-red-950">토마토 소스</div>
            <div className="text-[10px] text-red-700 mt-0.5">클래식 허브 소스</div>
          </button>

          <button
            onClick={() => onSelect('모짜렐라 치즈')}
            className="p-3 rounded-2xl border-2 border-yellow-200 bg-yellow-50 hover:bg-yellow-100 hover:border-yellow-400 transition-all text-center group cursor-pointer"
          >
            <div className="text-3xl mb-1 group-hover:scale-110 transition-transform">🧀</div>
            <div className="text-xs font-bold text-yellow-950">모짜렐라 치즈</div>
            <div className="text-[10px] text-yellow-700 mt-0.5">쭉 늘어나는 핵심 치즈</div>
          </button>
        </div>

        {/* Specialty Dough & Sauces */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => onSelect('씬 도우')}
            className="p-2.5 rounded-xl border border-orange-200 bg-orange-50/60 hover:bg-orange-100 hover:border-orange-400 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span className="text-xl group-hover:scale-110 transition-transform">🫓</span>
            <div className="text-left">
              <div className="text-xs font-bold text-orange-950">씬 도우</div>
              <div className="text-[9px] text-orange-700">바삭 얇은 도우</div>
            </div>
          </button>

          <button
            onClick={() => onSelect('크림 소스')}
            className="p-2.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100 hover:border-sky-400 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span className="text-xl group-hover:scale-110 transition-transform">🥛</span>
            <div className="text-left">
              <div className="text-xs font-bold text-sky-950">크림 소스</div>
              <div className="text-[9px] text-sky-700">베이컨포테이토용</div>
            </div>
          </button>

          <button
            onClick={() => onSelect('바베큐 소스')}
            className="p-2.5 rounded-xl border border-amber-300 bg-amber-50/70 hover:bg-amber-100 hover:border-amber-500 transition-all flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span className="text-xl group-hover:scale-110 transition-transform">🥫</span>
            <div className="text-left">
              <div className="text-xs font-bold text-amber-950">바베큐 소스</div>
              <div className="text-[9px] text-amber-700">갈릭불고기용</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. Festival Modal (일반 토핑 재료 1장 직접 선택)
// ==========================================
interface FestivalModalProps {
  isOpen: boolean;
  onSelectIngredient: (rawCard: (typeof INGREDIENT_CARDS)[0]) => void;
}

export const FestivalModal: React.FC<FestivalModalProps> = ({
  isOpen,
  onSelectIngredient,
}) => {
  if (!isOpen) return null;

  // Filter regular topping ingredients only (dough and sauce come from START tile only)
  const regularIngredients = INGREDIENT_CARDS.filter(
    (c) => !c.isRare && c.category !== 'dough' && c.category !== 'sauce'
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-4 border-yellow-400 shadow-2xl max-w-lg w-full p-5 max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-150">
        <div className="text-center mb-3">
          <span className="text-3xl">🎪</span>
          <h3 className="text-lg font-black text-amber-950 font-jua">
            피자 페스티벌 무료 주차장!
          </h3>
          <p className="text-xs text-slate-600">
            축제 현장에서 원하는 일반 토핑 재료 1장을 무료로 가져갈 수 있습니다!
          </p>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
          {regularIngredients.map((ing, idx) => (
            <button
              key={idx}
              onClick={() => onSelectIngredient(ing)}
              className="p-2 rounded-xl border border-amber-200 bg-amber-50/50 hover:bg-amber-100 hover:border-amber-400 transition-all text-left flex items-center gap-2 cursor-pointer group"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">
                {ing.icon}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{ing.name}</div>
                <div className="text-[9px] text-slate-500 truncate">{ing.category}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. Staff Office Modal (알바생 교체 / 유지)
// ==========================================
interface StaffOfficeModalProps {
  isOpen: boolean;
  currentStaff: StaffCard | null;
  newStaff: StaffCard | null;
  onChoose: (keepNew: boolean) => void;
}

export const StaffOfficeModal: React.FC<StaffOfficeModalProps> = ({
  isOpen,
  currentStaff,
  newStaff,
  onChoose,
}) => {
  if (!isOpen || !newStaff) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-4 border-cyan-400 shadow-2xl max-w-md w-full p-5 text-center animate-in zoom-in-95 duration-150">
        <div className="text-3xl mb-1">💼</div>
        <h3 className="text-lg font-black text-slate-900 font-jua">
          인력 사무소 도착!
        </h3>
        <p className="text-xs text-slate-600 mb-4">
          새로운 유능한 알바생 후보가 면접을 보러 왔습니다!
        </p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          {/* Current Staff */}
          <div className="p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 text-left flex flex-col justify-between">
            <div>
              <div className="text-[10px] font-bold text-slate-500 mb-1">현재 보유 알바생</div>
              {currentStaff ? (
                <>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-2xl">{currentStaff.icon}</span>
                    <span className="text-xs font-bold text-slate-900">{currentStaff.name}</span>
                  </div>
                  <div className="text-[10px] font-semibold text-cyan-800">
                    {currentStaff.passiveName}
                  </div>
                  <div className="text-[9px] text-slate-600 mt-1 leading-snug">
                    {currentStaff.description}
                  </div>
                </>
              ) : (
                <div className="text-xs text-slate-400 py-4 text-center">알바생 없음</div>
              )}
            </div>
            <button
              onClick={() => onChoose(false)}
              className="mt-3 w-full py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              기존 알바 유지
            </button>
          </div>

          {/* New Candidate */}
          <div className="p-3 rounded-2xl border-2 border-cyan-400 bg-cyan-50/70 text-left flex flex-col justify-between ring-2 ring-cyan-200">
            <div>
              <div className="text-[10px] font-bold text-cyan-800 mb-1">✨ 새 면접 후보!</div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-2xl">{newStaff.icon}</span>
                <span className="text-xs font-bold text-cyan-950">{newStaff.name}</span>
              </div>
              <div className="text-[10px] font-semibold text-cyan-800">
                {newStaff.passiveName} ({newStaff.title})
              </div>
              <div className="text-[9px] text-slate-700 mt-1 leading-snug">
                {newStaff.description}
              </div>
            </div>
            <button
              onClick={() => onChoose(true)}
              className="mt-3 w-full py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
            >
              새 알바생으로 교체!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. News Modal (뉴스 특보 발령)
// ==========================================
interface NewsModalProps {
  isOpen: boolean;
  news: NewsCard | null;
  onConfirm: () => void;
}

export const NewsModal: React.FC<NewsModalProps> = ({ isOpen, news, onConfirm }) => {
  if (!isOpen || !news) return null;

  const isGlobal = news.scope === 'global';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className={`rounded-3xl border-4 shadow-2xl max-w-sm w-full p-5 text-center animate-in zoom-in-95 duration-150 ${
          isGlobal
            ? 'bg-rose-50 border-rose-500 text-rose-950'
            : 'bg-blue-50 border-blue-500 text-blue-950'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white mb-2 shadow-xs bg-slate-900">
          <span>📰</span>
          <span>{isGlobal ? '🌍 글로벌 긴급 속보 (전원 적용)' : '📢 지역 단독 특보 (본인만)'}</span>
        </div>

        <div className="text-4xl my-2">{news.icon}</div>
        <h3 className="text-base font-black leading-tight mb-2 font-jua">
          {news.headline}
        </h3>
        <p className="text-xs text-slate-700 mb-5 leading-relaxed bg-white/80 p-3 rounded-xl border border-slate-200">
          {news.description}
        </p>

        <button
          onClick={onConfirm}
          className={`w-full py-2.5 rounded-xl font-bold text-sm text-white shadow-md transition-all cursor-pointer ${
            isGlobal ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          확인했습니다!
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 6. Item Target Modal (아이템 사용 대상 지정)
// ==========================================
interface ItemTargetModalProps {
  isOpen: boolean;
  item: ItemCard | null;
  opponents: Player[];
  onSelectTarget: (targetPlayerId: number, stolenCardId?: string) => void;
  onCancel: () => void;
}

export const ItemTargetModal: React.FC<ItemTargetModalProps> = ({
  isOpen,
  item,
  opponents,
  onSelectTarget,
  onCancel,
}) => {
  const [selectedOpponentId, setSelectedOpponentId] = useState<number | null>(
    opponents[0]?.id ?? null
  );

  useEffect(() => {
    if (!isOpen) return;
    if (opponents.length === 0) {
      setSelectedOpponentId(null);
    } else if (!opponents.some((o) => o.id === selectedOpponentId)) {
      setSelectedOpponentId(opponents[0].id);
    }
  }, [isOpen, opponents, selectedOpponentId]);

  if (!isOpen || !item) return null;

  const targetPlayer = opponents.find((p) => p.id === selectedOpponentId);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-4 border-purple-400 shadow-2xl max-w-sm w-full p-5 text-slate-800 animate-in zoom-in-95 duration-150">
        <div className="text-center mb-3">
          <span className="text-3xl">{item.icon}</span>
          <h3 className="text-lg font-black text-purple-950 font-jua">
            [{item.name}] 사용하기
          </h3>
          <p className="text-xs text-slate-600">{item.description}</p>
        </div>

        {/* Target Opponent Selector */}
        <div className="mb-4">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            효과를 적용할 상대방 선택:
          </label>
          <div className="space-y-1.5">
            {opponents.map((opp) => (
              <button
                key={opp.id}
                onClick={() => setSelectedOpponentId(opp.id)}
                className={`w-full p-2 rounded-xl border flex items-center justify-between text-xs transition-all cursor-pointer ${
                  selectedOpponentId === opp.id
                    ? 'border-purple-500 bg-purple-50 font-bold'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
                    style={{ backgroundColor: opp.color }}
                  >
                    {opp.avatar}
                  </span>
                  <span>{opp.name}</span>
                </div>
                <span className="text-[10px] text-slate-500">
                  재료 {opp.ingredients.length}장 / {opp.score}점
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* If item is '레시피 도난', pick which card to steal */}
        {item.id === 'item_recipe_theft' && targetPlayer && (
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              강탈할 재료 선택:
            </label>
            {targetPlayer.ingredients.length === 0 ? (
              <div className="text-xs text-rose-600">상대방의 손패가 비어있습니다.</div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
                {targetPlayer.ingredients.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onSelectTarget(targetPlayer.id, c.id)}
                    className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-400 text-left text-[11px] truncate cursor-pointer"
                  >
                    <span>{c.icon}</span> <span>{c.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {item.id !== 'item_recipe_theft' && (
          <div className="flex items-center gap-2">
            <button
              onClick={onCancel}
              className="flex-1 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
            >
              취소
            </button>
            <button
              onClick={() => selectedOpponentId && onSelectTarget(selectedOpponentId)}
              disabled={!selectedOpponentId}
              className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md cursor-pointer disabled:opacity-40"
            >
              발동하기!
            </button>
          </div>
        )}

        {item.id === 'item_recipe_theft' && (
          <button
            onClick={onCancel}
            className="w-full mt-2 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
          >
            취소
          </button>
        )}
      </div>
    </div>
  );
};

// ==========================================
// 7. Quick Service Ace Move Choice Modal (-1, 0, +1)
// ==========================================
interface AceChoiceModalProps {
  isOpen: boolean;
  baseTileIndex: number;
  onChooseOffset: (offset: -1 | 0 | 1) => void;
}

export const AceChoiceModal: React.FC<AceChoiceModalProps> = ({
  isOpen,
  baseTileIndex,
  onChooseOffset,
}) => {
  if (!isOpen) return null;

  const targetMinus = (baseTileIndex - 1 + 24) % 24;
  const targetExact = baseTileIndex % 24;
  const targetPlus = (baseTileIndex + 1) % 24;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-4 border-cyan-400 shadow-2xl max-w-sm w-full p-5 text-center animate-in zoom-in-95 duration-150">
        <div className="text-3xl mb-1">🧭</div>
        <h3 className="text-lg font-black text-cyan-950 font-jua">
          [퀵서비스 에이스] 패시브 발동!
        </h3>
        <p className="text-xs text-slate-600 mb-4">
          원하는 최종 도착 칸을 직접 선택하세요 (-1, 0, +1 칸)!
        </p>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onChooseOffset(-1)}
            className="p-3 rounded-2xl border-2 border-slate-200 hover:border-cyan-500 bg-slate-50 hover:bg-cyan-50 transition-all text-center cursor-pointer"
          >
            <div className="text-xs text-slate-500">-1칸</div>
            <div className="text-sm font-extrabold text-cyan-900 mt-1">#{targetMinus}번</div>
          </button>

          <button
            onClick={() => onChooseOffset(0)}
            className="p-3 rounded-2xl border-2 border-cyan-400 bg-cyan-100 hover:bg-cyan-200 transition-all text-center cursor-pointer"
          >
            <div className="text-xs text-cyan-800">기본 도착</div>
            <div className="text-sm font-extrabold text-cyan-950 mt-1">#{targetExact}번</div>
          </button>

          <button
            onClick={() => onChooseOffset(1)}
            className="p-3 rounded-2xl border-2 border-slate-200 hover:border-cyan-500 bg-slate-50 hover:bg-cyan-50 transition-all text-center cursor-pointer"
          >
            <div className="text-xs text-slate-500">+1칸</div>
            <div className="text-sm font-extrabold text-cyan-900 mt-1">#{targetPlus}번</div>
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 8. Discard Excess Hand Modal
// ==========================================
interface DiscardHandModalProps {
  isOpen: boolean;
  player: Player | null;
  onDiscardIngredient: (cardId: string) => void;
  onDiscardItem: (itemId: string, index?: number) => void;
  onAutoDiscard?: () => void;
  onConfirmDone?: () => void;
}

export const DiscardHandModal: React.FC<DiscardHandModalProps> = ({
  isOpen,
  player,
  onDiscardIngredient,
  onDiscardItem,
  onAutoDiscard,
  onConfirmDone,
}) => {
  const maxIngredients = player?.staff?.id === 'staff_5' ? 12 : 10;
  const maxItems = 2;

  const excessIngredients = player ? Math.max(0, player.ingredients.length - maxIngredients) : 0;
  const excessItems = player ? Math.max(0, player.items.length - maxItems) : 0;
  const totalExcess = excessIngredients + excessItems;

  // If user completed discarding all excess cards, allow immediate exit
  const isResolved = totalExcess === 0;

  useEffect(() => {
    if (!isOpen || !player) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (isResolved && onConfirmDone) {
          e.preventDefault();
          onConfirmDone();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, player, isResolved, onConfirmDone]);

  if (!isOpen || !player) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-4 border-rose-500 shadow-2xl max-w-lg w-full p-5 text-slate-800 animate-in zoom-in-95 duration-150 relative">
        {/* Top-Right Quick Close (auto-resolves remaining if closed) */}
        <button
          onClick={isResolved ? onConfirmDone : onAutoDiscard}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full transition-all cursor-pointer"
          title={isResolved ? '닫기' : '초과분 자동 정리 후 닫기'}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-3 pr-6 pl-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 mb-1 shadow-xs">
            <span className="text-2xl">⚠️</span>
          </div>
          <h3 className="text-lg font-black text-rose-950 font-jua">
            {isResolved ? '손패 정리 완료!' : '손패 한도 초과! 버릴 카드를 선택하세요'}
          </h3>
          <p className="text-xs text-slate-600">
            턴 종료 규칙: 재료 최대 <span className="font-bold text-rose-600">{maxIngredients}장</span>, 아이템 최대 <span className="font-bold text-purple-600">{maxItems}장</span> 유지
          </p>
        </div>

        {/* Hand Status & Auto Discard Bar */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 mb-3 flex items-center justify-between text-xs">
          <div className="flex flex-col gap-0.5">
            <div className="font-bold text-slate-800 flex items-center gap-2">
              <span>🥖 재료: <span className={player.ingredients.length > maxIngredients ? 'text-rose-600 font-black' : 'text-slate-700'}>{player.ingredients.length}/{maxIngredients}</span></span>
              <span>•</span>
              <span>❓ 아이템: <span className={player.items.length > maxItems ? 'text-purple-600 font-black' : 'text-slate-700'}>{player.items.length}/{maxItems}</span></span>
            </div>
            {!isResolved ? (
              <span className="text-[11px] text-rose-600 font-semibold">
                버려야 할 카드: 총 {totalExcess}장 (재료 {excessIngredients}장, 아이템 {excessItems}장)
              </span>
            ) : (
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> 한도 규정이 충족되었습니다!
              </span>
            )}
          </div>

          {!isResolved && onAutoDiscard && (
            <button
              onClick={onAutoDiscard}
              className="py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1 shrink-0"
            >
              <span>⚡</span>
              <span>자동 추천 버리기</span>
            </button>
          )}
        </div>

        {/* If completely resolved, show success box and big proceed button */}
        {isResolved ? (
          <div className="py-4 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mb-2 animate-bounce">
              🎉
            </div>
            <div className="font-bold text-emerald-900 text-base mb-1">
              모든 손패 정리가 끝났습니다!
            </div>
            <p className="text-xs text-slate-500 mb-4">
              아래 버튼을 눌러 다음 단계로 진행하세요.
            </p>
            <button
              onClick={onConfirmDone}
              className="w-full py-3 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg hover:shadow-xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              <span>확인 & 턴 종료하기 (SPACE)</span>
            </button>
          </div>
        ) : (
          <>
            {/* Ingredients Section */}
            {excessIngredients > 0 && (
              <div className="mb-3">
                <div className="text-xs font-bold text-rose-700 mb-1.5 flex items-center justify-between">
                  <span>버릴 재료 선택 ({excessIngredients}장 남음)</span>
                  <span className="text-[10px] text-slate-400">카드를 누르면 버립니다</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                  {player.ingredients.map((card, idx) => (
                    <button
                      key={`${card.id}_${idx}`}
                      onClick={() => onDiscardIngredient(card.id)}
                      className="p-2 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 hover:border-rose-400 text-left flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 group shadow-2xs"
                    >
                      <span className="text-xl shrink-0">{card.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1">
                          <span>{card.name}</span>
                        </div>
                        <div className="text-[9px] text-rose-600 group-hover:text-rose-800 font-medium">
                          버리기 ✕
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Items Section */}
            {excessItems > 0 && (
              <div className="mb-3">
                <div className="text-xs font-bold text-purple-700 mb-1.5 flex items-center justify-between">
                  <span>버릴 아이템 선택 ({excessItems}장 남음)</span>
                  <span className="text-[10px] text-slate-400">카드를 누르면 버립니다</span>
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                  {player.items.map((item, idx) => (
                    <button
                      key={`${item.id}_${idx}`}
                      onClick={() => onDiscardItem(item.id, idx)}
                      className="p-2 rounded-xl border border-purple-200 bg-purple-50/70 hover:bg-purple-100 hover:border-purple-400 text-left flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 group shadow-2xs"
                    >
                      <span className="text-xl shrink-0">{item.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">{item.name}</div>
                        <div className="text-[9px] text-purple-600 group-hover:text-purple-800 font-medium">
                          버리기 ✕
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Fail-Safe Buttons */}
            <div className="mt-4 pt-3 border-t border-slate-200 flex gap-2">
              {onAutoDiscard && (
                <button
                  onClick={onAutoDiscard}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>⚡</span>
                  <span>초과분 자동 정리 후 턴 진행</span>
                </button>
              )}
              {onConfirmDone && (
                <button
                  onClick={onConfirmDone}
                  className="py-2.5 px-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-all cursor-pointer flex items-center justify-center"
                >
                  강제 넘어가기
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};


// ==========================================
// 9. Victory Modal (매출 60점 달성 승리)
// ==========================================
interface VictoryModalProps {
  isOpen: boolean;
  winner: Player | null;
  onRestart: () => void;
}

interface VictoryRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface VictoryParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  shape: 'spark' | 'confetti' | 'star';
  rotation: number;
  rotationSpeed: number;
  twinkle: boolean;
}

const VICTORY_FIREWORK_COLORS = [
  '#FACC15', // Gold
  '#F59E0B', // Amber
  '#EF4444', // Crimson
  '#10B981', // Emerald
  '#38BDF8', // Sky
  '#EC4899', // Magenta
  '#A855F7', // Violet
  '#FEF08A', // Warm White
];

export const VictoryModal: React.FC<VictoryModalProps> = ({ isOpen, winner, onRestart }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen || !winner) return;

    const chimeTimer = window.setTimeout(() => {
      sound.playSuccessChime();
    }, 220);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return () => {
        window.clearTimeout(chimeTimer);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        window.clearTimeout(chimeTimer);
      };
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return () => {
        window.clearTimeout(chimeTimer);
      };
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const rockets: VictoryRocket[] = [];
    const particles: VictoryParticle[] = [];

    const createBurst = (cx: number, cy: number, count: number, scale = 1) => {
      const baseColor =
        VICTORY_FIREWORK_COLORS[Math.floor(Math.random() * VICTORY_FIREWORK_COLORS.length)];
      const secondaryColor =
        VICTORY_FIREWORK_COLORS[Math.floor(Math.random() * VICTORY_FIREWORK_COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = (2.2 + Math.random() * 6.8) * scale;
        const r = Math.random();
        const shape: VictoryParticle['shape'] =
          r < 0.55 ? 'spark' : r < 0.85 ? 'confetti' : 'star';

        particles.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          color: Math.random() < 0.65 ? baseColor : secondaryColor,
          size: shape === 'confetti' ? 4 + Math.random() * 4 : 2 + Math.random() * 2.5,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.011,
          gravity: shape === 'confetti' ? 0.075 : 0.11,
          drag: shape === 'confetti' ? 0.975 : 0.965,
          shape,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.22,
          twinkle: Math.random() < 0.35,
        });
      }
    };

    const launchRocket = (preferredSide?: 'left' | 'right' | 'center') => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      let startX = w * (0.15 + Math.random() * 0.7);
      if (preferredSide === 'left') startX = w * (0.08 + Math.random() * 0.26);
      if (preferredSide === 'right') startX = w * (0.66 + Math.random() * 0.26);

      rockets.push({
        x: startX,
        y: h + 10,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -(8.5 + Math.random() * 4.5),
        targetY: h * (0.14 + Math.random() * 0.38),
        color:
          VICTORY_FIREWORK_COLORS[Math.floor(Math.random() * VICTORY_FIREWORK_COLORS.length)],
        trail: [],
      });
    };

    // Immediate opening salvo across the screen
    const w0 = window.innerWidth;
    const h0 = window.innerHeight;
    createBurst(w0 * 0.22, h0 * 0.26, 60, 1.15);
    createBurst(w0 * 0.78, h0 * 0.24, 60, 1.15);
    window.setTimeout(() => {
      createBurst(window.innerWidth * 0.5, window.innerHeight * 0.18, 72, 1.25);
    }, 180);

    launchRocket('left');
    launchRocket('right');

    const rocketInterval = window.setInterval(() => {
      const sideRand = Math.random();
      launchRocket(sideRand < 0.4 ? 'left' : sideRand < 0.8 ? 'right' : 'center');
      if (Math.random() < 0.45) {
        launchRocket(sideRand < 0.5 ? 'right' : 'left');
      }
    }, 620);

    let animId = 0;
    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Update & draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        // Draw rocket trail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.save();
          ctx.globalAlpha = ((t + 1) / r.trail.length) * 0.7;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Burst when reaching target altitude or slowing down
        if (r.y <= r.targetY || r.vy >= -1.2) {
          createBurst(r.x, r.y, 58 + Math.floor(Math.random() * 24), 1.05);
          rockets.splice(i, 1);
        }
      }

      // Update & draw burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.55 + Math.random() * 0.45 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;

        if (p.shape === 'spark') {
          ctx.lineWidth = p.size * 0.85;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.prevX, p.prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else if (p.shape === 'confetti') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size * 0.65, -p.size * 0.35, p.size * 1.3, p.size * 0.7);
        } else {
          // 4-point star sparkle
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          const s = p.size * 1.4;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.3, -s * 0.3);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.3, s * 0.3);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.3, s * 0.3);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.3, -s * 0.3);
          ctx.closePath();
          ctx.fill();
        }

        ctx.restore();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.clearTimeout(chimeTimer);
      window.clearInterval(rocketInterval);
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [isOpen, winner]);

  if (!isOpen || !winner) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden">
      {/* Full-Screen Fireworks Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
        aria-hidden="true"
      />

      {/* Victory Card */}
      <div className="relative z-10 bg-white rounded-3xl border-4 border-amber-400 shadow-[0_24px_80px_-12px_rgba(251,191,36,0.6)] max-w-md w-full p-6 text-center animate-in zoom-in-95 duration-200">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-100 text-4xl mb-3 shadow-inner animate-bounce">
          🏆
        </div>
        <h2 className="text-2xl font-black text-amber-950 font-jua">
          축하합니다! 피자 왕 등극!
        </h2>
        <p className="text-xs text-slate-600 mt-1 mb-4">
          목표 매출 60점을 달성하여 최고의 피자 명장 타이틀을 차지했습니다!
        </p>

        {/* Winner Showcase */}
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 mb-5 text-left">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-md border-2 border-white"
              style={{ backgroundColor: winner.color }}
            >
              {winner.avatar}
            </div>
            <div>
              <div className="text-base font-extrabold text-slate-900">{winner.name}</div>
              <div className="text-xs text-amber-900 font-bold">
                최종 매출: <span className="text-sm font-mono tabular-nums">{winner.score}점</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-700 space-y-1">
            <div>
              🍕 완성한 피자:{' '}
              <span className="font-bold font-mono tabular-nums">{winner.pizzasMade.length}판</span>
            </div>
            <div>
              💼 함께한 알바생:{' '}
              <span className="font-bold">
                {winner.staff ? `${winner.staff.icon} ${winner.staff.name}` : '없음'}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-base shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>새 게임 시작하기</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 10. Rulebook & Card Encyclopedia Modal
// ==========================================
interface RulebookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulebookModal: React.FC<RulebookModalProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<'rules' | 'pizzas' | 'staff' | 'items' | 'news'>('rules');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-4 border-amber-300 shadow-2xl max-w-2xl w-full p-5 max-h-[90vh] flex flex-col text-slate-800 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-200">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-black text-amber-950 font-jua">
              피자 마블 가이드북 & 도감
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 my-3 overflow-x-auto pb-1 text-xs font-bold">
          {[
            { id: 'rules', label: '📖 핵심 룰' },
            { id: 'pizzas', label: '🍕 피자 레시피 (8종)' },
            { id: 'staff', label: '💼 알바생 패시브 (12종)' },
            { id: 'items', label: '❓ 찬스 아이템 (9종)' },
            { id: 'news', label: '📰 뉴스 특보 (12종)' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-3 text-xs leading-relaxed">
          {tab === 'rules' && (
            <div className="space-y-3">
              <div className="bg-amber-50 p-3 rounded-2xl border border-amber-200">
                <div className="font-bold text-amber-950 text-sm mb-1">🏆 승리 조건</div>
                <div>피자를 완성하여 얻은 '총 매출 점수'가 먼저 60점에 도달하면 승리!</div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-slate-200">
                <div className="font-bold text-slate-900 text-sm mb-1">🎲 턴 진행 순서</div>
                <ol className="list-decimal list-inside space-y-1 text-slate-700">
                  <li>
                    주사위 2개를 굴립니다. (더블이 나오면 해당 턴 완료 후 1회 추가 굴림 획득!)
                  </li>
                  <li>시계 방향으로 이동 후 도착한 칸의 이벤트를 즉시 실행합니다.</li>
                  <li>
                    손패의 재료가 목표 레시피와 일치하면 피자를 즉시 구워 매출 점수를 획득합니다.
                  </li>
                  <li>
                    턴 종료 시 손패 제한(재료 최대 10장, 아이템 최대 2장) 초과분을 버립니다.
                  </li>
                </ol>
              </div>
              <div className="bg-amber-100/50 p-3 rounded-2xl border border-amber-300">
                <div className="font-bold text-amber-950 text-sm mb-1">✨ 특수 룰: [희귀] 재료</div>
                <div>
                  [희귀] 태그가 붙은 재료(치즈크러스트, 고구마무스, 트러플 바질 페스토 등)를 사용해
                  피자를 완성하면 최종 점수에 +5점 보너스가 가산됩니다!
                </div>
              </div>
            </div>
          )}

          {tab === 'pizzas' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PIZZA_RECIPES.map((rec) => (
                <div
                  key={rec.id}
                  className="p-2.5 rounded-2xl border border-amber-200 bg-amber-50/40 flex items-start gap-2"
                >
                  <span className="text-3xl">{rec.icon}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-900">{rec.name}</span>
                      <span className="font-mono text-amber-700 font-bold">+{rec.points}점</span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{rec.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'staff' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {STAFF_CARDS.map((st) => (
                <div
                  key={st.id}
                  className="p-2.5 rounded-2xl border border-cyan-200 bg-cyan-50/40 flex items-start gap-2"
                >
                  <span className="text-2xl">{st.icon}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-cyan-950">{st.name}</span>
                      <span className="text-[10px] text-cyan-700">({st.title})</span>
                    </div>
                    <div className="text-[11px] font-semibold text-cyan-800">
                      패시브: {st.passiveName}
                    </div>
                    <div className="text-[10px] text-slate-600 mt-0.5">{st.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'items' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ITEM_CARDS.map((it) => (
                <div
                  key={it.id}
                  className="p-2.5 rounded-2xl border border-purple-200 bg-purple-50/40 flex items-start gap-2"
                >
                  <span className="text-2xl">{it.icon}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-purple-950">{it.name}</span>
                      <span
                        className={`text-[9px] px-1 rounded font-bold ${
                          it.type === 'attack'
                            ? 'bg-rose-100 text-rose-800'
                            : it.type === 'defense'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {it.type === 'attack'
                          ? '공격'
                          : it.type === 'defense'
                          ? '방어'
                          : '조작'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-600 mt-0.5">{it.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'news' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {NEWS_CARDS.map((nw) => (
                <div
                  key={nw.id}
                  className={`p-2.5 rounded-2xl border flex items-start gap-2 ${
                    nw.scope === 'global'
                      ? 'border-rose-200 bg-rose-50/40'
                      : 'border-blue-200 bg-blue-50/40'
                  }`}
                >
                  <span className="text-2xl">{nw.icon}</span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-900">{nw.name}</span>
                      <span
                        className={`text-[9px] px-1 rounded font-bold ${
                          nw.scope === 'global'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {nw.scope === 'global' ? '글로벌' : '지역'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-600 mt-0.5">{nw.headline}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
