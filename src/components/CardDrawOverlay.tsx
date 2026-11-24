import React, { useState, useEffect } from 'react';
import { IngredientCard, ItemCard, NewsCard, StaffCard, PizzaRecipe } from '../types/game';
import { Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';

export type AnyCard = IngredientCard | ItemCard | NewsCard | StaffCard | PizzaRecipe;

interface CardDrawOverlayProps {
  card: AnyCard | null;
  cardType: 'ingredient' | 'item' | 'news' | 'staff' | 'recipe';
  onComplete: () => void;
}

export const CardDrawOverlay: React.FC<CardDrawOverlayProps> = ({
  card,
  cardType,
  onComplete,
}) => {
  // Animation state: 'spawning' -> 'flipping' -> 'showing' -> 'flying_to_hand' -> 'done'
  const [animStage, setAnimStage] = useState<'spawn' | 'flip' | 'show' | 'fly' | 'done'>('spawn');

  useEffect(() => {
    if (!card) return;

    setAnimStage('spawn');

    // 1. Pop out from center deck to center stage
    const t1 = setTimeout(() => {
      setAnimStage('flip');
      sound.playCardDraw();
    }, 150);

    // 2. Flip 3D
    const t2 = setTimeout(() => {
      setAnimStage('show');
    }, 600);

    // 3. Fly down to bottom hand
    const t3 = setTimeout(() => {
      setAnimStage('fly');
    }, 1900);

    // 4. Complete
    const t4 = setTimeout(() => {
      setAnimStage('done');
      onComplete();
    }, 2400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [card]);

  if (!card || animStage === 'done') return null;

  const isFlipped = animStage === 'show' || animStage === 'fly';
  const isFlying = animStage === 'fly';
  const isRare = 'isRare' in card && card.isRare;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
      {/* Dimmed backdrop */}
      <div
        className={`absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300 ${
          isFlying ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* 3D Perspective Card Container */}
      <div
        style={{ perspective: '1200px' }}
        className={`relative z-10 transition-all duration-500 ease-out transform ${
          animStage === 'spawn'
            ? 'scale-25 opacity-0 translate-y-12'
            : isFlying
            ? 'scale-40 opacity-0 translate-y-[380px]'
            : 'scale-100 sm:scale-110 opacity-100 translate-y-0'
        }`}
      >
        {/* Glow Aura */}
        <div
          className={`absolute -inset-4 rounded-3xl blur-xl transition-opacity duration-500 ${
            isRare
              ? 'bg-amber-400/80 animate-pulse'
              : cardType === 'item'
              ? 'bg-purple-500/60'
              : cardType === 'news'
              ? 'bg-rose-500/60'
              : 'bg-orange-400/60'
          }`}
        />

        {/* Flipper Card */}
        <div
          style={{
            transformStyle: 'preserve-3d',
            transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
          className="relative w-64 h-88 sm:w-72 sm:h-96 rounded-3xl shadow-2xl select-none"
        >
          {/* Card Back (Shown first before flip) */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-br from-amber-600 via-orange-600 to-amber-700 p-4 border-4 border-amber-300 shadow-2xl flex flex-col items-center justify-between text-white"
          >
            <div className="flex items-center justify-between w-full text-xs font-bold text-amber-200">
              <span>🍕 PIZZA MARBLE</span>
              <span>⭐</span>
            </div>

            <div className="flex flex-col items-center justify-center my-auto">
              <div className="w-24 h-24 rounded-full bg-amber-500/40 border-2 border-amber-200/60 flex items-center justify-center text-5xl shadow-inner mb-2">
                {cardType === 'ingredient' && '🧀'}
                {cardType === 'item' && '❓'}
                {cardType === 'news' && '📰'}
                {cardType === 'staff' && '💼'}
                {cardType === 'recipe' && '🍕'}
              </div>
              <div className="text-lg font-black tracking-wider text-amber-100 font-jua">
                {cardType === 'ingredient' && '재료 카드'}
                {cardType === 'item' && '찬스 아이템'}
                {cardType === 'news' && '뉴스 특보'}
                {cardType === 'staff' && '알바생 카드'}
                {cardType === 'recipe' && '피자 레시피'}
              </div>
            </div>

            <div className="text-[10px] text-amber-200/80 tracking-widest uppercase">
              PIZZA MARBLE DECK
            </div>
          </div>

          {/* Card Front (Shown after 180deg flip) */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className={`absolute inset-0 w-full h-full rounded-3xl p-5 border-4 shadow-2xl flex flex-col justify-between text-slate-800 ${
              isRare
                ? 'bg-gradient-to-b from-amber-100 via-amber-50 to-yellow-100 border-amber-400'
                : cardType === 'item'
                ? 'bg-gradient-to-b from-purple-50 via-white to-purple-100 border-purple-400'
                : cardType === 'news'
                ? 'bg-gradient-to-b from-rose-50 via-white to-rose-100 border-rose-400'
                : cardType === 'staff'
                ? 'bg-gradient-to-b from-cyan-50 via-white to-cyan-100 border-cyan-400'
                : 'bg-gradient-to-b from-amber-50 via-white to-orange-50 border-amber-300'
            }`}
          >
            {/* Header: Tag + Icon */}
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  isRare
                    ? 'bg-amber-400 text-amber-950 font-black shadow-xs flex items-center gap-1'
                    : cardType === 'item'
                    ? 'bg-purple-200 text-purple-900'
                    : cardType === 'news'
                    ? 'bg-rose-200 text-rose-900'
                    : cardType === 'staff'
                    ? 'bg-cyan-200 text-cyan-900'
                    : 'bg-amber-200 text-amber-900'
                }`}
              >
                {isRare && <Sparkles className="w-3 h-3" />}
                {isRare ? '희귀 재료 (+5점)' : cardType.toUpperCase()}
              </span>
              <span className="text-xs font-mono font-bold text-slate-400">GET!</span>
            </div>

            {/* Central Graphic */}
            <div className="flex flex-col items-center justify-center my-auto text-center px-2">
              <span className="text-6xl sm:text-7xl mb-2 drop-shadow-md">
                {'icon' in card ? card.icon : '🍕'}
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-slate-900 font-jua">
                {'name' in card ? card.name : ''}
              </h4>
              {'title' in card && (
                <div className="text-xs font-bold text-cyan-700 mt-0.5">
                  ({(card as StaffCard).title})
                </div>
              )}
              {'points' in card && (
                <div className="text-sm font-extrabold text-amber-700 mt-0.5">
                  +{(card as PizzaRecipe).points}점 매출
                </div>
              )}
            </div>

            {/* Bottom Description */}
            <div className="bg-white/90 border border-slate-200 rounded-2xl p-2.5 text-center shadow-xs">
              <p className="text-xs text-slate-700 leading-snug">
                {'headline' in card
                  ? (card as NewsCard).headline
                  : 'description' in card
                  ? card.description
                  : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
