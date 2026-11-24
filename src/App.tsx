/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Player,
  PizzaRecipe,
  IngredientCard,
  ItemCard,
  NewsCard,
  StaffCard,
  GamePhase,
  GameLogEntry,
} from './types/game';
import {
  INGREDIENT_CARDS,
  PIZZA_RECIPES,
  ITEM_CARDS,
  NEWS_CARDS,
  STAFF_CARDS,
  BOARD_TILES,
  createIngredientCard,
  createIngredientDeck,
  shuffleArray,
} from './data/gameData';
import { sound } from './utils/sound';
import { checkRecipeFulfillable, isCardMatching } from './utils/recipeMatcher';
import {
  saveGameState,
  loadSavedGameState,
  clearSavedGameState,
  SavedGameState,
} from './utils/storage';
import { Board, EventHighlightedTile } from './components/Board';
import { CenterBoard } from './components/CenterBoard';
import { FooterHand } from './components/FooterHand';
import { GameLog } from './components/GameLog';
import {
  SetupModal,
  StartChoiceModal,
  FestivalModal,
  StaffOfficeModal,
  NewsModal,
  ItemTargetModal,
  AceChoiceModal,
  DiscardHandModal,
  VictoryModal,
  RulebookModal,
} from './components/Modals';
import { CardDrawOverlay, AnyCard } from './components/CardDrawOverlay';
import {
  PizzaSoldCelebration,
  PizzaSoldEvent,
} from './components/PizzaSoldCelebration';
import {
  Volume2,
  VolumeX,
  BookOpen,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';

export default function App() {
  // Game Setup & Players
  const [isSetupOpen, setIsSetupOpen] = useState(true);
  const [players, setPlayers] = useState<Player[]>([]);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [targetRecipes, setTargetRecipes] = useState<Record<number, PizzaRecipe>>({});

  // Decks & Discard Pile
  const [ingredientDeck, setIngredientDeck] = useState<IngredientCard[]>([]);
  const [discardIngredients, setDiscardIngredients] = useState<IngredientCard[]>([]);
  const [recipeDeck, setRecipeDeck] = useState<PizzaRecipe[]>([]);
  const [itemDeck, setItemDeck] = useState<ItemCard[]>([]);
  const [newsDeck, setNewsDeck] = useState<NewsCard[]>([]);
  const [staffDeck, setStaffDeck] = useState<StaffCard[]>([]);

  // Dice & Turn state
  const [turnCount, setTurnCount] = useState(1);
  const [diceValues, setDiceValues] = useState<[number, number]>([1, 1]);
  const [isRolling, setIsRolling] = useState(false);
  const [isDouble, setIsDouble] = useState(false);
  const [extraTurnAvailable, setExtraTurnAvailable] = useState(false);
  const [gamePhase, setGamePhase] = useState<GamePhase>('WAITING_ROLL');
  const [savedGamePreview, setSavedGamePreview] = useState<SavedGameState | null>(() =>
    loadSavedGameState()
  );

  // Logs & Highlights
  const [gameLogs, setGameLogs] = useState<GameLogEntry[]>([]);
  const [highlightedTile, setHighlightedTile] = useState<number | null>(null);
  const [eventHighlightedTile, setEventHighlightedTile] =
    useState<EventHighlightedTile | null>(null);
  const eventHighlightTimerRef = useRef<number | null>(null);
  const cardLaunchTimerRef = useRef<number | null>(null);

  const clearEventHighlightTimers = () => {
    if (eventHighlightTimerRef.current !== null) {
      window.clearTimeout(eventHighlightTimerRef.current);
      eventHighlightTimerRef.current = null;
    }
    if (cardLaunchTimerRef.current !== null) {
      window.clearTimeout(cardLaunchTimerRef.current);
      cardLaunchTimerRef.current = null;
    }
    setEventHighlightedTile(null);
  };

  const triggerTileEventHighlight = (
    tileIndex: number,
    type: 'ingredient_market' | 'chance'
  ) => {
    clearEventHighlightTimers();
    setEventHighlightedTile({ index: tileIndex, type });
    eventHighlightTimerRef.current = window.setTimeout(() => {
      setEventHighlightedTile(null);
      eventHighlightTimerRef.current = null;
    }, 2800);
  };

  // Audio Mute state
  const [isMuted, setIsMuted] = useState(sound.isMuted);

  // Modals state
  const [isStartChoiceOpen, setIsStartChoiceOpen] = useState(false);
  const [isFestivalOpen, setIsFestivalOpen] = useState(false);
  const [isStaffOfficeOpen, setIsStaffOfficeOpen] = useState(false);
  const [newStaffCandidate, setNewStaffCandidate] = useState<StaffCard | null>(null);
  const [isNewsOpen, setIsNewsOpen] = useState(false);
  const [currentNews, setCurrentNews] = useState<NewsCard | null>(null);
  const [isItemTargetOpen, setIsItemTargetOpen] = useState(false);
  const [activeItemToUse, setActiveItemToUse] = useState<ItemCard | null>(null);
  const [isAceChoiceOpen, setIsAceChoiceOpen] = useState(false);
  const [pendingAceBaseIndex, setPendingAceBaseIndex] = useState<number | null>(null);
  const [isDiscardModalOpen, setIsDiscardModalOpen] = useState(false);
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [isRulebookOpen, setIsRulebookOpen] = useState(false);
  const [animatingCard, setAnimatingCard] = useState<{
    card: AnyCard;
    cardType: 'ingredient' | 'item' | 'news' | 'staff' | 'recipe';
    onDone: () => void;
  } | null>(null);
  const [pizzaSoldEvent, setPizzaSoldEvent] = useState<PizzaSoldEvent | null>(null);

  const activePlayer = players[activePlayerIndex] || null;

  // Fresh refs to prevent stale closures inside timeouts / callbacks
  const playersRef = useRef(players);
  playersRef.current = players;
  const activePlayerIndexRef = useRef(activePlayerIndex);
  activePlayerIndexRef.current = activePlayerIndex;
  const targetRecipesRef = useRef(targetRecipes);
  targetRecipesRef.current = targetRecipes;
  const ingredientDeckRef = useRef(ingredientDeck);
  ingredientDeckRef.current = ingredientDeck;
  const discardIngredientsRef = useRef(discardIngredients);
  discardIngredientsRef.current = discardIngredients;
  const activeItemIndexRef = useRef<number | null>(null);
  const handleCraftPizzaRef = useRef<() => void>(() => {});
  const postTurnCheckRef = useRef<
    (overrides?: {
      ingredients?: IngredientCard[];
      items?: ItemCard[];
      recipe?: PizzaRecipe;
      jokerTokens?: number;
    }) => void
  >(() => {});

  // Helper: remove exactly 1 item matching itemIndex or itemId
  const removeSingleItem = (
    items: ItemCard[],
    itemId: string,
    preferredIdx?: number | null
  ): ItemCard[] => {
    const next = [...items];
    if (
      typeof preferredIdx === 'number' &&
      preferredIdx >= 0 &&
      preferredIdx < next.length &&
      next[preferredIdx].id === itemId
    ) {
      next.splice(preferredIdx, 1);
      return next;
    }
    const idx = next.findIndex((i) => i.id === itemId);
    if (idx !== -1) next.splice(idx, 1);
    return next;
  };

  // Auto-save game state to localStorage on every turn
  useEffect(() => {
    if (
      players.length < 2 ||
      isSetupOpen ||
      isVictoryModalOpen ||
      (gamePhase !== 'WAITING_ROLL' && gamePhase !== 'TURN_END')
    ) {
      return;
    }

    saveGameState({
      turnCount,
      players,
      activePlayerIndex,
      targetRecipes,
      ingredientDeck,
      discardIngredients,
      recipeDeck,
      itemDeck,
      newsDeck,
      staffDeck,
      diceValues,
      isDouble,
      extraTurnAvailable,
      gamePhase,
      gameLogs,
    });
  }, [
    turnCount,
    players,
    activePlayerIndex,
    targetRecipes,
    ingredientDeck,
    discardIngredients,
    recipeDeck,
    itemDeck,
    newsDeck,
    staffDeck,
    diceValues,
    isDouble,
    extraTurnAvailable,
    gamePhase,
    gameLogs,
    isSetupOpen,
    isVictoryModalOpen,
  ]);

  // Add Log Helper
  const addLog = (
    type: GameLogEntry['type'],
    message: string,
    playerId?: number
  ) => {
    const time = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const entry: GameLogEntry = {
      id: `log_${Date.now()}_${Math.random()}`,
      timestamp: time,
      playerId,
      type,
      message,
    };
    setGameLogs((prev) => [entry, ...prev.slice(0, 39)]);
  };

  // Keyboard shortcut: Spacebar or Enter to roll dice / end turn
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        if (
          isSetupOpen ||
          isStartChoiceOpen ||
          isFestivalOpen ||
          isStaffOfficeOpen ||
          isNewsOpen ||
          isItemTargetOpen ||
          isAceChoiceOpen ||
          isDiscardModalOpen ||
          isVictoryModalOpen ||
          isRulebookOpen ||
          Boolean(pizzaSoldEvent)
        ) {
          return;
        }
        e.preventDefault();
        if (gamePhase === 'WAITING_ROLL' && !isRolling) {
          handleRollDice();
        } else if (gamePhase === 'TURN_END') {
          handleEndTurn();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    gamePhase,
    isRolling,
    isSetupOpen,
    isStartChoiceOpen,
    isFestivalOpen,
    isStaffOfficeOpen,
    isNewsOpen,
    isItemTargetOpen,
    isAceChoiceOpen,
    isDiscardModalOpen,
    isVictoryModalOpen,
    isRulebookOpen,
    pizzaSoldEvent,
  ]);

  // -----------------------------------------------------------------
  // 1. Initialize Game
  // -----------------------------------------------------------------
  const handleStartGame = (
    configs: { name: string; avatar: string; color: string }[]
  ) => {
    // Unbiased Fisher-Yates Shuffle for all decks
    const shuffledRecipes = shuffleArray(PIZZA_RECIPES);
    const shuffledItems = shuffleArray([...ITEM_CARDS, ...ITEM_CARDS]);
    const shuffledNews = shuffleArray([...NEWS_CARDS, ...NEWS_CARDS]);
    const shuffledStaff = shuffleArray(STAFF_CARDS);

    // Topping-only weighted ingredient deck (no dough/sauce, low rare probability ~7.5%)
    const shuffledIngredients = createIngredientDeck();

    const initialTargets: Record<number, PizzaRecipe> = {};
    const createdPlayers: Player[] = configs.map((cfg, idx) => {
      const assignedStaff = shuffledStaff.pop() || STAFF_CARDS[0];
      const assignedRecipe = shuffledRecipes.pop() || PIZZA_RECIPES[0];
      initialTargets[idx + 1] = assignedRecipe;

      // Start with 1 Original Dough + 1 Tomato Sauce to begin playing right away
      const starterDough = createIngredientCard(
        INGREDIENT_CARDS.find((c) => c.name === '오리지널 도우')!
      );
      const starterSauce = createIngredientCard(
        INGREDIENT_CARDS.find((c) => c.name === '토마토 소스')!
      );

      return {
        id: idx + 1,
        name: cfg.name,
        color: cfg.color,
        avatar: cfg.avatar,
        position: 0,
        score: 0,
        pizzasMade: [],
        ingredients: [starterDough, starterSauce],
        items: [],
        staff: assignedStaff,
        inPrison: false,
        prisonTurnsLeft: 0,
        hasShield: false,
        cleanlinessManagerUsed: false,
        influencerBuff: false,
        jokerTokens: 0,
        motorcycleMoveBonus: false,
        singleDicePenalty: false,
      };
    });

    playersRef.current = createdPlayers;
    setPlayers(createdPlayers);
    setTargetRecipes(initialTargets);
    setRecipeDeck(shuffledRecipes);
    setItemDeck(shuffledItems);
    setNewsDeck(shuffledNews);
    setStaffDeck(shuffledStaff);
    ingredientDeckRef.current = shuffledIngredients;
    setIngredientDeck(shuffledIngredients);
    discardIngredientsRef.current = [];
    setDiscardIngredients([]);
    setActivePlayerIndex(0);
    setTurnCount(1);
    setGamePhase('WAITING_ROLL');
    setIsDouble(false);
    setExtraTurnAvailable(false);
    setIsSetupOpen(false);

    sound.playCardDraw();
    addLog('event', '🍕 피자 마블 대회가 시작되었습니다! 60점을 향해 달려보세요!');
    createdPlayers.forEach((p) => {
      addLog(
        'staff',
        `${p.name}님이 [${p.staff?.icon} ${p.staff?.name} - ${p.staff?.passiveName}] 알바생을 고용했습니다.`,
        p.id
      );
    });

    const firstStaff = createdPlayers[0]?.staff;
    if (firstStaff) {
      setAnimatingCard({
        card: firstStaff,
        cardType: 'staff',
        onDone: () => {
          setAnimatingCard(null);
        },
      });
    }
  };

  // Helper to draw random ingredient safely using mutable refs (never draws dough or sauce)
  const drawIngredient = (): IngredientCard => {
    let currentDeck = [...ingredientDeckRef.current];
    if (currentDeck.length === 0) {
      const reshufflePool = discardIngredientsRef.current.filter(
        (c) => c.category !== 'dough' && c.category !== 'sauce'
      );
      discardIngredientsRef.current = [];
      setDiscardIngredients([]);

      if (reshufflePool.length > 0) {
        currentDeck = shuffleArray(reshufflePool);
        addLog('event', '버린 덱의 토핑 재료들을 다시 섞어 새 재료덱을 만들었습니다.');
      } else {
        // Fallback: spawn fresh balanced topping-only deck
        currentDeck = createIngredientDeck();
        addLog('event', '새 토핑 재료덱을 보충했습니다.');
      }
    }
    const drawn = currentDeck.pop()!;
    ingredientDeckRef.current = currentDeck;
    setIngredientDeck(currentDeck);
    return drawn;
  };

  // -----------------------------------------------------------------
  // 2. Roll Dice & Step Movement
  // -----------------------------------------------------------------
  const handleRollDice = () => {
    if (isRolling || gamePhase !== 'WAITING_ROLL' || !activePlayer) return;

    setIsRolling(true);
    setGamePhase('ROLLING');
    sound.playDiceRoll();

    // Prison handling: check if in prison
    if (activePlayer.inPrison) {
      setTimeout(() => {
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        setDiceValues([d1, d2]);
        setIsRolling(false);

        if (d1 === d2) {
          // Double escaped prison!
          sound.playSuccessChime();
          addLog(
            'event',
            `🎉 더블 [${d1}, ${d2}] 달성! ${activePlayer.name}님이 위생 단속 감옥에서 석방되었습니다!`,
            activePlayer.id
          );
          updatePlayer(activePlayer.id, {
            inPrison: false,
            prisonTurnsLeft: 0,
          });
          // Move forward immediately
          executeMove(d1 + d2);
        } else {
          // Failed to escape
          sound.playJailSiren();
          const turnsLeft = activePlayer.prisonTurnsLeft - 1;
          if (turnsLeft <= 0) {
            addLog(
              'warning',
              `주사위 [${d1}, ${d2}]. 2턴 형기를 모두 마쳐 다음 턴에 석방됩니다.`,
              activePlayer.id
            );
            updatePlayer(activePlayer.id, {
              inPrison: false,
              prisonTurnsLeft: 0,
            });
          } else {
            addLog(
              'warning',
              `주사위 [${d1}, ${d2}]. 더블 실패! 남은 수감 턴: ${turnsLeft}턴`,
              activePlayer.id
            );
            updatePlayer(activePlayer.id, { prisonTurnsLeft: turnsLeft });
          }
          setGamePhase('TURN_END');
        }
      }, 1000);
      return;
    }

    // Normal Roll
    setTimeout(() => {
      const isSingle = activePlayer.singleDicePenalty;
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = isSingle ? 0 : Math.floor(Math.random() * 6) + 1;
      setDiceValues([d1, isSingle ? d1 : d2]);
      setIsRolling(false);

      if (isSingle) {
        updatePlayer(activePlayer.id, { singleDicePenalty: false });
        addLog('roll', `주사위 1개 페널티: [${d1}] 나왔습니다.`, activePlayer.id);
        executeMove(d1);
        return;
      }

      const doubleRolled = d1 === d2;
      setIsDouble(doubleRolled);

      if (doubleRolled) {
        setExtraTurnAvailable(true);
        addLog(
          'roll',
          `🎉 더블 [${d1}, ${d2}]! ${activePlayer.name}님이 턴 종료 후 주사위 1회 추가 굴림을 획득합니다!`,
          activePlayer.id
        );

        // Staff 1: 열혈 배달부 (더블 시 재료 1장 추가 획득)
        if (activePlayer.staff?.id === 'staff_1') {
          const bonusCard = drawIngredient();
          updatePlayer(activePlayer.id, {
            ingredients: [...activePlayer.ingredients, bonusCard],
          });
          sound.playCardDraw();
          addLog(
            'staff',
            `[열혈 배달부] 더블 보너스 효과로 [${bonusCard.name}] 재료를 획득했습니다!`,
            activePlayer.id
          );
        }
      } else {
        addLog(
          'roll',
          `주사위 [${d1}, ${d2}] (합계: ${d1 + d2}) 나왔습니다.`,
          activePlayer.id
        );
      }

      let totalSteps = d1 + d2;
      if (activePlayer.motorcycleMoveBonus) {
        totalSteps += 3;
        updatePlayer(activePlayer.id, { motorcycleMoveBonus: false });
        addLog(
          'item',
          `🛵 [오토바이 배달] 효과로 +3칸 추가 이동! (총 ${totalSteps}칸)`,
          activePlayer.id
        );
      }

      // Staff 8: 퀵서비스 에이스 (도착 칸 -1, 0, +1 선택 가능)
      if (activePlayer.staff?.id === 'staff_8') {
        const rawTarget = (activePlayer.position + totalSteps) % 24;
        setPendingAceBaseIndex(rawTarget);
        setIsAceChoiceOpen(true);
        setGamePhase('CHOOSING_ACE_MOVE');
        return;
      }

      executeMove(totalSteps);
    }, 1000);
  };

  // Ace Choice Handler
  const handleAceChoice = (offset: -1 | 0 | 1) => {
    setIsAceChoiceOpen(false);
    if (pendingAceBaseIndex === null || !activePlayer) return;

    const finalTarget = (pendingAceBaseIndex + offset + 24) % 24;
    addLog(
      'staff',
      `[퀵서비스 에이스] 내비게이션으로 #${finalTarget}번 칸을 최종 목적지로 선택했습니다.`,
      activePlayer.id
    );

    // Calculate actual steps to move
    let steps = (finalTarget - activePlayer.position + 24) % 24;
    if (steps === 0) steps = 24;
    executeMove(steps);
  };

  // Animate step-by-step movement
  const executeMove = (steps: number) => {
    if (!activePlayer) return;

    setGamePhase('MOVING');
    let currentPos = activePlayer.position;
    let stepsLeft = steps;
    let passedStart = false;

    const interval = setInterval(() => {
      currentPos = (currentPos + 1) % 24;
      stepsLeft--;

      sound.playStep();
      setHighlightedTile(currentPos);
      updatePlayer(activePlayer.id, { position: currentPos });

      // Passed Start tile
      if (currentPos === 0 && stepsLeft > 0) {
        passedStart = true;
      }

      if (stepsLeft === 0) {
        clearInterval(interval);
        setTimeout(() => {
          setHighlightedTile(null);
          handleTileArrival(currentPos, passedStart);
        }, 320);
      }
    }, 240);
  };

  // -----------------------------------------------------------------
  // 3. Tile Arrival Event Execution
  // -----------------------------------------------------------------
  const handleTileArrival = (tileIndex: number, passedStart: boolean) => {
    const currentPlayer = playersRef.current[activePlayerIndexRef.current];
    if (!currentPlayer) return;

    const tile = BOARD_TILES[tileIndex];
    addLog(
      'move',
      `${currentPlayer.name}님이 #${tile.index} [${tile.name}]에 도착했습니다.`,
      currentPlayer.id
    );

    // 1. Check START Bonus (either passed or landed on 0)
    if (passedStart || tileIndex === 0) {
      if (currentPlayer.staff?.id === 'staff_3') {
        // Staff 3: 전단지 알바생 (도우 1장, 소스 1장 모두 획득)
        const dough = createIngredientCard(
          INGREDIENT_CARDS.find((c) => c.name === '오리지널 도우')!
        );
        const sauce = createIngredientCard(
          INGREDIENT_CARDS.find((c) => c.name === '토마토 소스')!
        );
        updatePlayer(currentPlayer.id, {
          ingredients: [...currentPlayer.ingredients, dough, sauce],
        });
        sound.playCardDraw();
        addLog(
          'staff',
          `📢 [전단지 알바생] START 통과 보너스로 [오리지널 도우]와 [토마토 소스]를 모두 획득했습니다!`,
          currentPlayer.id
        );
      } else {
        // Ask player to choose
        setIsStartChoiceOpen(true);
      }
    }

    // 2. Check Staff 12: 경쟁사 스파이 (다른 플레이어와 같은 칸 도착 시 상대 재료 1장 강탈)
    if (currentPlayer.staff?.id === 'staff_12') {
      const otherPlayersOnSameTile = playersRef.current.filter(
        (p) => p.id !== currentPlayer.id && p.position === tileIndex && p.ingredients.length > 0
      );
      if (otherPlayersOnSameTile.length > 0) {
        const victim = otherPlayersOnSameTile[0];
        // Check if victim has Staff 7 (진상 대처 반장) or shield
        if (victim.staff?.id === 'staff_7') {
          addLog(
            'staff',
            `[경쟁사 스파이] ${victim.name}님의 [진상 대처 반장] 패시브로 재료 강탈이 방어되었습니다!`,
            currentPlayer.id
          );
        } else if (victim.hasShield) {
          updatePlayer(victim.id, { hasShield: false });
          addLog(
            'item',
            `[경쟁사 스파이] ${victim.name}님의 방어막이 깨지며 재료 강탈을 막아냈습니다!`,
            currentPlayer.id
          );
        } else {
          // Steal random ingredient
          const stolenIdx = Math.floor(Math.random() * victim.ingredients.length);
          const stolenCard = victim.ingredients[stolenIdx];
          const newVictimCards = victim.ingredients.filter((_, idx) => idx !== stolenIdx);

          updatePlayer(victim.id, { ingredients: newVictimCards });
          updatePlayer(currentPlayer.id, {
            ingredients: [...currentPlayer.ingredients, stolenCard],
          });
          sound.playItemUse();
          addLog(
            'staff',
            `🕵️ [경쟁사 스파이] 같은 칸에 있는 ${victim.name}님으로부터 [${stolenCard.name}] 재료를 강탈했습니다!`,
            currentPlayer.id
          );
        }
      }
    }

    // 3. Execute Tile Event by Type
    switch (tile.type) {
      case 'ingredient_market': {
        const drawn = drawIngredient();
        setGamePhase('TILE_EVENT');
        triggerTileEventHighlight(tileIndex, 'ingredient_market');
        sound.playCardDraw();
        addLog(
          'event',
          `🛒 [재료 마켓]에서 [${drawn.name}] 재료를 획득했습니다!`,
          currentPlayer.id
        );

        cardLaunchTimerRef.current = window.setTimeout(() => {
          cardLaunchTimerRef.current = null;
          setAnimatingCard({
            card: drawn,
            cardType: 'ingredient',
            onDone: () => {
              setAnimatingCard(null);
              const latestPlayer = playersRef.current[activePlayerIndexRef.current];
              if (!latestPlayer) return;

              const existingIds = new Set(latestPlayer.ingredients.map((c) => c.id));
              const updatedCards = [...latestPlayer.ingredients];
              const safeDrawn = existingIds.has(drawn.id)
                ? createIngredientCard({
                    name: drawn.name,
                    category: drawn.category,
                    isRare: drawn.isRare,
                    icon: drawn.icon,
                    description: drawn.description,
                  })
                : drawn;
              existingIds.add(safeDrawn.id);
              updatedCards.push(safeDrawn);

              // Staff 2: 재료 손질 달인 (버섯 획득 시 소세지 1장 추가)
              if (latestPlayer.staff?.id === 'staff_2' && safeDrawn.name === '버섯') {
                const sausage = createIngredientCard(
                  INGREDIENT_CARDS.find((c) => c.name === '소세지')!
                );
                existingIds.add(sausage.id);
                updatedCards.push(sausage);
                addLog(
                  'staff',
                  `🔪 [재료 손질 달인] 버섯 획득 보너스로 [소세지] 1장을 추가 획득했습니다!`,
                  latestPlayer.id
                );
              }

              // Staff 4: 야채 도매상 아들 (야채 토핑 획득 시 재료 1장 더 뽑기)
              if (
                latestPlayer.staff?.id === 'staff_4' &&
                (safeDrawn.name === '양파' || safeDrawn.name === '피망' || safeDrawn.name === '버섯')
              ) {
                const extraDrawn = drawIngredient();
                const safeExtra = existingIds.has(extraDrawn.id)
                  ? createIngredientCard({
                      name: extraDrawn.name,
                      category: extraDrawn.category,
                      isRare: extraDrawn.isRare,
                      icon: extraDrawn.icon,
                      description: extraDrawn.description,
                    })
                  : extraDrawn;
                existingIds.add(safeExtra.id);
                updatedCards.push(safeExtra);
                addLog(
                  'staff',
                  `🥬 [야채 도매상 아들] 야채 토핑 보너스로 [${safeExtra.name}] 재료를 1장 더 뽑았습니다!`,
                  latestPlayer.id
                );
              }

              updatePlayer(latestPlayer.id, { ingredients: updatedCards });
              postTurnCheckRef.current({ ingredients: updatedCards });
            },
          });
        }, 420);
        break;
      }

      case 'chance': {
        // Draw item card
        let items = [...itemDeck];
        if (items.length === 0) {
          items = shuffleArray([...ITEM_CARDS, ...ITEM_CARDS]);
        }
        const drawnItem = items.pop()!;
        setItemDeck(items);
        setGamePhase('TILE_EVENT');
        triggerTileEventHighlight(tileIndex, 'chance');
        sound.playCardDraw();
        addLog(
          'item',
          `❓ [찬스] 칸에서 아이템 [${drawnItem.icon} ${drawnItem.name}] 카드를 획득했습니다!`,
          activePlayer.id
        );

        cardLaunchTimerRef.current = window.setTimeout(() => {
          cardLaunchTimerRef.current = null;
          setAnimatingCard({
            card: drawnItem,
            cardType: 'item',
            onDone: () => {
              setAnimatingCard(null);
              const updatedItems = [...activePlayer.items, drawnItem];
              updatePlayer(activePlayer.id, {
                items: updatedItems,
              });
              postTurnCheckRef.current({ items: updatedItems });
            },
          });
        }, 420);
        break;
      }

      case 'local_news':
      case 'global_news': {
        // Draw matching news card
        let pool = [...newsDeck];
        if (pool.length === 0) {
          pool = shuffleArray([...NEWS_CARDS, ...NEWS_CARDS]);
        }
        const isGlobal = tile.type === 'global_news';
        const newsIndex = pool.findIndex((n) =>
          isGlobal ? n.scope === 'global' : n.scope === 'local'
        );
        const drawnNews = newsIndex !== -1 ? pool.splice(newsIndex, 1)[0] : pool.pop()!;
        setNewsDeck(pool);

        setAnimatingCard({
          card: drawnNews,
          cardType: 'news',
          onDone: () => {
            setAnimatingCard(null);
            setCurrentNews(drawnNews);
            setIsNewsOpen(true);
          },
        });
        break;
      }

      case 'prison': {
        sound.playJailSiren();
        // Check Staff 6: 위생 청결 매니저 (1회 면제)
        if (activePlayer.staff?.id === 'staff_6' && !activePlayer.cleanlinessManagerUsed) {
          updatePlayer(activePlayer.id, { cleanlinessManagerUsed: true });
          addLog(
            'staff',
            `🧼 [위생 청결 매니저] 클린 마스터 패시브로 감옥 수감을 1회 방어했습니다!`,
            activePlayer.id
          );
          postTurnCheck();
        } else {
          updatePlayer(activePlayer.id, {
            inPrison: true,
            prisonTurnsLeft: 2,
          });
          addLog(
            'warning',
            `🚨 [위생 단속 감옥] 영업 정지! 2턴 동안 휴식합니다. (더블/벌금 카드로 탈출 가능)`,
            activePlayer.id
          );
          postTurnCheck();
        }
        break;
      }

      case 'festival': {
        // Pick any regular ingredient
        sound.playSuccessChime();
        setIsFestivalOpen(true);
        break;
      }

      case 'staff_office': {
        // Draw 1 staff candidate
        let staffPool = [...staffDeck];
        if (staffPool.length === 0) {
          staffPool = shuffleArray(STAFF_CARDS);
        }
        const candidate = staffPool.pop()!;
        setStaffDeck(staffPool);
        setNewStaffCandidate(candidate);

        setAnimatingCard({
          card: candidate,
          cardType: 'staff',
          onDone: () => {
            setAnimatingCard(null);
            setIsStaffOfficeOpen(true);
          },
        });
        break;
      }

      case 'start':
      default: {
        postTurnCheck();
        break;
      }
    }
  };

  // -----------------------------------------------------------------
  // 4. News Execution
  // -----------------------------------------------------------------
  const handleConfirmNews = () => {
    setIsNewsOpen(false);
    if (!currentNews || !activePlayer) {
      postTurnCheck();
      return;
    }

    addLog('news', `[특보 발령] ${currentNews.headline}`);

    // Check Staff 6: 위생 청결 매니저 (재해 무시 1회)
    const isDisaster = [
      'news_global_1',
      'news_global_2',
      'news_global_3',
      'news_global_4',
      'news_local_7',
      'news_local_8',
      'news_local_9',
    ].includes(currentNews.id);

    if (
      isDisaster &&
      activePlayer.staff?.id === 'staff_6' &&
      !activePlayer.cleanlinessManagerUsed
    ) {
      updatePlayer(activePlayer.id, { cleanlinessManagerUsed: true });
      addLog(
        'staff',
        `🧼 [위생 청결 매니저] 클린 방역 쉴드로 특보 재해 효과를 무효화했습니다!`,
        activePlayer.id
      );
      postTurnCheck();
      return;
    }

    switch (currentNews.id) {
      case 'news_global_1': {
        // 가축 폐사: 전원 고기류 전량 폐기
        const discardedMeats: IngredientCard[] = [];
        const nextPlayers = playersRef.current.map((p) => {
          const meats = p.ingredients.filter((c) => c.category === 'meat');
          discardedMeats.push(...meats);
          return {
            ...p,
            ingredients: p.ingredients.filter((c) => c.category !== 'meat'),
          };
        });
        setPlayers(nextPlayers);
        if (discardedMeats.length > 0) {
          setDiscardIngredients((d) => [...d, ...discardedMeats]);
        }
        addLog('news', '전원 고기류 재료가 전량 폐기되었습니다.');
        break;
      }

      case 'news_global_2': {
        // 버섯 폭등: 전원 버섯 전량 폐기
        const discardedShrooms: IngredientCard[] = [];
        const nextPlayers = playersRef.current.map((p) => {
          const shrooms = p.ingredients.filter((c) => c.name === '버섯');
          discardedShrooms.push(...shrooms);
          return {
            ...p,
            ingredients: p.ingredients.filter((c) => c.name !== '버섯'),
          };
        });
        setPlayers(nextPlayers);
        if (discardedShrooms.length > 0) {
          setDiscardIngredients((d) => [...d, ...discardedShrooms]);
        }
        addLog('news', '전원 버섯 재료가 전량 폐기되었습니다.');
        break;
      }

      case 'news_global_3': {
        // 밀가루 파동: 전원 도우 1장씩 폐기
        const discardedDoughs: IngredientCard[] = [];
        const nextPlayers = playersRef.current.map((p) => {
          const doughIdx = p.ingredients.findIndex((c) => c.category === 'dough');
          if (doughIdx !== -1) {
            discardedDoughs.push(p.ingredients[doughIdx]);
            const nextIng = [...p.ingredients];
            nextIng.splice(doughIdx, 1);
            return { ...p, ingredients: nextIng };
          }
          return p;
        });
        setPlayers(nextPlayers);
        if (discardedDoughs.length > 0) {
          setDiscardIngredients((d) => [...d, ...discardedDoughs]);
        }
        addLog('news', '전원 도우 1장씩 폐기되었습니다.');
        break;
      }

      case 'news_global_4': {
        // 치즈 대란: 전원 치즈 1장 폐기
        const discardedCheeses: IngredientCard[] = [];
        const nextPlayers = playersRef.current.map((p) => {
          const cheeseIdx = p.ingredients.findIndex((c) => c.name === '모짜렐라 치즈');
          if (cheeseIdx !== -1) {
            discardedCheeses.push(p.ingredients[cheeseIdx]);
            const nextIng = [...p.ingredients];
            nextIng.splice(cheeseIdx, 1);
            return { ...p, ingredients: nextIng };
          }
          return p;
        });
        setPlayers(nextPlayers);
        if (discardedCheeses.length > 0) {
          setDiscardIngredients((d) => [...d, ...discardedCheeses]);
        }
        addLog('news', '전원 모짜렐라 치즈 1장씩 폐기되었습니다.');
        break;
      }

      case 'news_global_5': {
        // 토마토 풍년: 전원 토마토 소스 1장 획득
        setPlayers((prev) =>
          prev.map((p) => {
            const tomato = createIngredientCard(
              INGREDIENT_CARDS.find((c) => c.name === '토마토 소스')!
            );
            return {
              ...p,
              ingredients: [...p.ingredients, tomato],
            };
          })
        );
        sound.playCardDraw();
        addLog('news', '전원에게 토마토 소스 1장씩 무료 지급되었습니다!');
        break;
      }

      case 'news_global_6': {
        // 배달앱 다운: 다음 턴 전원 주사위 1개만 굴림
        setPlayers((prev) =>
          prev.map((p) => ({
            ...p,
            singleDicePenalty: true,
          }))
        );
        addLog('news', '배달앱 마비로 모든 플레이어의 다음 주사위가 1개로 제한됩니다.');
        break;
      }

      case 'news_local_7': {
        // 정전: 본인 재료 1장 랜덤 폐기
        if (activePlayer.ingredients.length > 0) {
          const randIdx = Math.floor(Math.random() * activePlayer.ingredients.length);
          const discarded = activePlayer.ingredients[randIdx];
          setDiscardIngredients((d) => [...d, discarded]);
          const next = activePlayer.ingredients.filter((_, i) => i !== randIdx);
          updatePlayer(activePlayer.id, { ingredients: next });
          addLog(
            'news',
            `정전으로 ${activePlayer.name}님의 [${discarded.name}] 재료가 상해 폐기되었습니다.`,
            activePlayer.id
          );
        }
        break;
      }

      case 'news_local_8': {
        // 냉장고 고장: 본인 재료 절반 폐기
        const countToDiscard = Math.floor(activePlayer.ingredients.length / 2);
        if (countToDiscard > 0) {
          const discarded = activePlayer.ingredients.slice(0, countToDiscard);
          setDiscardIngredients((d) => [...d, ...discarded]);
          const remaining = activePlayer.ingredients.slice(countToDiscard);
          updatePlayer(activePlayer.id, { ingredients: remaining });
          addLog(
            'news',
            `냉장고 고장으로 재료 ${countToDiscard}장이 폐기 처리되었습니다.`,
            activePlayer.id
          );
        }
        break;
      }

      case 'news_local_9': {
        // 위생 단속: 즉시 감옥 이동
        sound.playJailSiren();
        updatePlayer(activePlayer.id, {
          position: 6,
          inPrison: true,
          prisonTurnsLeft: 2,
        });
        addLog(
          'warning',
          `🚨 위생점검 적발! ${activePlayer.name}님이 감옥(6번 칸)으로 강제 이송되었습니다.`,
          activePlayer.id
        );
        break;
      }

      case 'news_local_10': {
        // 단골 손님: 버려진 재료 더미에서 1장 획득
        if (discardIngredients.length > 0) {
          const salvaged = discardIngredients[discardIngredients.length - 1];
          setDiscardIngredients((d) => d.slice(0, d.length - 1));
          updatePlayer(activePlayer.id, {
            ingredients: [...activePlayer.ingredients, salvaged],
          });
          sound.playCardDraw();
          addLog(
            'news',
            `단골 손님의 도움으로 버려진 덱에서 [${salvaged.name}] 1장을 획득했습니다!`,
            activePlayer.id
          );
        } else {
          // If discard pile empty, give tomato sauce
          const bonus = createIngredientCard(
            INGREDIENT_CARDS.find((c) => c.name === '토마토 소스')!
          );
          updatePlayer(activePlayer.id, {
            ingredients: [...activePlayer.ingredients, bonus],
          });
          addLog('news', '버려진 재료가 없어 단골 손님이 토마토 소스를 선물했습니다.');
        }
        break;
      }

      case 'news_local_11': {
        // 인플루언서: 다음 피자 완성 시 +5점
        updatePlayer(activePlayer.id, { influencerBuff: true });
        addLog(
          'news',
          `📸 유명 유튜버의 맛집 인증! 다음 피자 완성 시 +5점 매출 보너스 대기!`,
          activePlayer.id
        );
        break;
      }

      case 'news_local_12': {
        // 비법 소스: 조커 토큰 1개 획득
        updatePlayer(activePlayer.id, {
          jokerTokens: activePlayer.jokerTokens + 1,
        });
        sound.playCoin();
        addLog(
          'news',
          `⭐ 비법 소스 전수! 모든 일반 재료를 대체할 수 있는 [조커 토큰] 1개를 획득했습니다!`,
          activePlayer.id
        );
        break;
      }
    }

    window.setTimeout(() => {
      postTurnCheckRef.current();
    }, 30);
  };

  // -----------------------------------------------------------------
  // 5. Pizza Crafting Check & Execution
  // -----------------------------------------------------------------
  const handleCraftPizza = () => {
    if (!activePlayer) return;
    const targetRecipe = targetRecipes[activePlayer.id];
    if (!targetRecipe) return;

    const matchResult = checkRecipeFulfillable(
      activePlayer.ingredients,
      targetRecipe,
      activePlayer.jokerTokens
    );

    if (!matchResult.canFulfill) {
      addLog('warning', '피자 완성을 위한 재료가 부족합니다.', activePlayer.id);
      return;
    }

    // Calculate Scores & Bonuses
    let earnedPoints = targetRecipe.points;

    // Special Rule: [희귀] 재료당 +5점
    const rareBonus = matchResult.rareIngredientsCount * 5;
    earnedPoints += rareBonus;

    // Staff 11: 황금 화덕 장인 (오리지널 도우 사용 시 +3점)
    let goldenOvenBonus = 0;
    if (activePlayer.staff?.id === 'staff_11' && matchResult.hasOriginalDough) {
      goldenOvenBonus = 3;
      earnedPoints += goldenOvenBonus;
    }

    // Influencer Buff: +5점
    let influencerBonus = 0;
    if (activePlayer.influencerBuff) {
      influencerBonus = 5;
      earnedPoints += influencerBonus;
    }

    const newScore = activePlayer.score + earnedPoints;
    sound.playPizzaBaked();
    sound.playCoin();

    // Consume Used Ingredients
    let consumedCards = activePlayer.ingredients.filter((c) =>
      matchResult.usedIngredientIds.includes(c.id)
    );
    let remainingCards = activePlayer.ingredients.filter(
      (c) => !matchResult.usedIngredientIds.includes(c.id)
    );

    // Staff 10: 짠돌이 점장 (피자 완성 시 사용한 재료 중 1장을 버리지 않고 회수)
    let salvagedCardName = '';
    if (activePlayer.staff?.id === 'staff_10' && consumedCards.length > 0) {
      const salvaged = consumedCards.pop()!;
      remainingCards.push(salvaged);
      salvagedCardName = salvaged.name;
    }

    // Staff 9: 능구렁이 매니저 (남이 피자 완성 시 버려진 재료 더미에서 1장 공짜 획득)
    // Remove taken card from cardsToDiscard so the same card ID never exists in both discardIngredients and a player's hand
    const cardsToDiscard = [...consumedCards];
    playersRef.current.forEach((p) => {
      if (p.id !== activePlayer.id && p.staff?.id === 'staff_9' && consumedCards.length > 0) {
        const takenFromDiscard = cardsToDiscard.shift();
        const scavenged = takenFromDiscard
          ? takenFromDiscard
          : createIngredientCard({
              name: consumedCards[0].name,
              category: consumedCards[0].category,
              isRare: consumedCards[0].isRare,
              icon: consumedCards[0].icon,
              description: consumedCards[0].description,
            });
        updatePlayer(p.id, {
          ingredients: [...p.ingredients, scavenged],
        });
        addLog(
          'staff',
          `🦊 [능구렁이 매니저] ${p.name}님이 버려진 재료 중 [${scavenged.name}]를 공짜로 주워갔습니다!`,
          p.id
        );
      }
    });

    // Remaining consumed cards go to Discard Deck
    if (cardsToDiscard.length > 0) {
      setDiscardIngredients((prev) => [...prev, ...cardsToDiscard]);
    }

    // Draw Next Recipe
    let rDeck = [...recipeDeck];
    if (rDeck.length === 0) {
      rDeck = shuffleArray(PIZZA_RECIPES);
    }
    const nextRecipe = rDeck.pop()!;
    setRecipeDeck(rDeck);
    setTargetRecipes((prev) => ({
      ...prev,
      [activePlayer.id]: nextRecipe,
    }));

    // Update Player State
    updatePlayer(activePlayer.id, {
      score: newScore,
      pizzasMade: [...activePlayer.pizzasMade, targetRecipe],
      ingredients: remainingCards,
      jokerTokens: Math.max(0, activePlayer.jokerTokens - matchResult.usedJokerCount),
      influencerBuff: false,
    });

    addLog(
      'craft',
      `🍕 [${targetRecipe.name}] 완성! 기본 ${targetRecipe.points}점${
        rareBonus > 0 ? ` + 희귀 보너스 ${rareBonus}점` : ''
      }${goldenOvenBonus > 0 ? ` + 황금화덕 ${goldenOvenBonus}점` : ''}${
        influencerBonus > 0 ? ` + 인플루언서 ${influencerBonus}점` : ''
      } = 총 +${earnedPoints}점 매출 획득! (현재: ${newScore}점)`,
      activePlayer.id
    );

    if (salvagedCardName) {
      addLog(
        'staff',
        `💸 [짠돌이 점장] 사용한 [${salvagedCardName}] 재료 1장을 알뜰하게 회수했습니다!`,
        activePlayer.id
      );
    }

    // Check Victory Condition (>= 60 points)
    if (newScore >= 60) {
      setPizzaSoldEvent(null);
      setWinner({
        ...activePlayer,
        score: newScore,
        pizzasMade: [...activePlayer.pizzasMade, targetRecipe],
      });
      setIsVictoryModalOpen(true);
      setGamePhase('GAME_OVER');
      addLog(
        'victory',
        `🏆 ${activePlayer.name}님이 최종 매출 60점에 도달하여 영광의 승리를 거두었습니다!`,
        activePlayer.id
      );
      return;
    }

    // Show '판매 완료!' celebration once and wait for player confirmation before continuing
    setGamePhase('TILE_EVENT');
    setPizzaSoldEvent({
      id: Date.now(),
      pizzaName: targetRecipe.name,
      pizzaIcon: targetRecipe.icon,
      earnedPoints,
      playerName: activePlayer.name,
    });
  };

  handleCraftPizzaRef.current = handleCraftPizza;

  const handleDismissPizzaSold = () => {
    setPizzaSoldEvent(null);
    window.setTimeout(() => {
      postTurnCheckRef.current();
    }, 30);
  };

  // -----------------------------------------------------------------
  // 6. Post Turn Check (Hand Limits)
  // -----------------------------------------------------------------
  const postTurnCheck = (overrides?: {
    ingredients?: IngredientCard[];
    items?: ItemCard[];
    recipe?: PizzaRecipe;
    jokerTokens?: number;
  }) => {
    const currentPlayer = playersRef.current[activePlayerIndexRef.current];
    if (!currentPlayer) return;

    const currentIngredients = overrides?.ingredients ?? currentPlayer.ingredients;
    const currentItems = overrides?.items ?? currentPlayer.items;
    const currentRecipe = overrides?.recipe ?? targetRecipesRef.current[currentPlayer.id];
    const currentJokers = overrides?.jokerTokens ?? currentPlayer.jokerTokens;

    // Check if recipe can be auto-crafted or highlighted
    if (currentRecipe) {
      const match = checkRecipeFulfillable(
        currentIngredients,
        currentRecipe,
        currentJokers
      );
      if (match.canFulfill) {
        // Automatically craft to fulfill core rule: "손패에 있는 재료가 자신의 '목표 레시피' 조건과 일치하면 즉시 피자 완성 (자동 제출 후 점수 획득)"
        window.setTimeout(() => {
          handleCraftPizzaRef.current();
        }, 450);
        return;
      }
    }

    // Check Hand Limit
    const maxIngredients = currentPlayer.staff?.id === 'staff_5' ? 12 : 10;
    const maxItems = 2;

    const excessIngredients = currentIngredients.length > maxIngredients;
    const excessItems = currentItems.length > maxItems;

    if (excessIngredients || excessItems) {
      setGamePhase('HAND_LIMIT_CHECK');
      setIsDiscardModalOpen(true);
    } else {
      setGamePhase('TURN_END');
    }
  };

  postTurnCheckRef.current = postTurnCheck;

  // End Turn Button
  const handleEndTurn = () => {
    if (gamePhase !== 'TURN_END') return;

    if (extraTurnAvailable) {
      setExtraTurnAvailable(false);
      setIsDouble(false);
      setGamePhase('WAITING_ROLL');
      addLog(
        'event',
        `✨ 더블 보너스! ${activePlayer?.name}님이 주사위를 1회 더 굴립니다!`,
        activePlayer?.id
      );
      return;
    }

    const nextIndex = (activePlayerIndex + 1) % players.length;
    setActivePlayerIndex(nextIndex);
    setTurnCount((prev) => prev + 1);
    setGamePhase('WAITING_ROLL');
    setIsDouble(false);
    setExtraTurnAvailable(false);

    const nextPlayer = players[nextIndex];
    addLog(
      'event',
      `👑 ${nextPlayer.name}님의 턴입니다. 주사위를 굴려주세요.`,
      nextPlayer.id
    );
  };

  // -----------------------------------------------------------------
  // 7. Modals Callback Handlers
  // -----------------------------------------------------------------
  // Start Choice (도우 / 소스 / 치즈)
  const handleSelectStartChoice = (ingredientName: string) => {
    setIsStartChoiceOpen(false);
    const currentPlayer = playersRef.current[activePlayerIndexRef.current];
    if (!currentPlayer) return;

    const cardData =
      INGREDIENT_CARDS.find((c) => c.name === ingredientName) ||
      INGREDIENT_CARDS.find((c) => c.name === '오리지널 도우')!;

    const newCard = createIngredientCard(cardData);
    const nextIngredients = [...currentPlayer.ingredients, newCard];
    updatePlayer(currentPlayer.id, {
      ingredients: nextIngredients,
    });
    sound.playCardDraw();
    addLog('event', `START 본점에서 [${newCard.name}] 1장을 획득했습니다.`, currentPlayer.id);
    postTurnCheckRef.current({ ingredients: nextIngredients });
  };

  // Festival Pick
  const handleFestivalPick = (rawCard: (typeof INGREDIENT_CARDS)[0]) => {
    setIsFestivalOpen(false);
    if (!activePlayer) return;

    const newCard = createIngredientCard(rawCard);
    const nextIngredients = [...activePlayer.ingredients, newCard];
    updatePlayer(activePlayer.id, {
      ingredients: nextIngredients,
    });
    sound.playCardDraw();
    addLog(
      'event',
      `🎪 [피자 페스티벌]에서 원하는 재료 [${newCard.name}]를 선택 획득했습니다!`,
      activePlayer.id
    );
    postTurnCheckRef.current({ ingredients: nextIngredients });
  };

  // Staff Office (교체 or 유지)
  const handleStaffChoice = (keepNew: boolean) => {
    setIsStaffOfficeOpen(false);
    if (!activePlayer || !newStaffCandidate) {
      postTurnCheck();
      return;
    }

    if (keepNew) {
      updatePlayer(activePlayer.id, {
        staff: newStaffCandidate,
        cleanlinessManagerUsed: false,
      });
      sound.playSuccessChime();
      addLog(
        'staff',
        `💼 [인력 사무소]에서 새 알바생 [${newStaffCandidate.icon} ${newStaffCandidate.name}]으로 교체했습니다!`,
        activePlayer.id
      );
    } else {
      addLog(
        'staff',
        `기존 알바생 [${activePlayer.staff?.name}]을 유지하기로 결정했습니다.`,
        activePlayer.id
      );
    }

    postTurnCheck();
  };

  // Discard Excess Cards (Pure state updates outside React updaters)
  const handleDiscardIngredient = (cardId: string) => {
    const pIndex = activePlayerIndexRef.current;
    const current = playersRef.current[pIndex];
    if (!current) return;

    const cardIdx = current.ingredients.findIndex((c) => c.id === cardId);
    if (cardIdx === -1) return;

    const cardToDiscard = current.ingredients[cardIdx];
    const nextIng = [...current.ingredients];
    nextIng.splice(cardIdx, 1);

    setDiscardIngredients((d) => [...d, cardToDiscard]);
    setPlayers((prev) =>
      prev.map((p, idx) => (idx === pIndex ? { ...p, ingredients: nextIng } : p))
    );

    sound.playCardDraw();
    addLog('event', `손패 한도 초과로 [${cardToDiscard.name}] 카드를 버렸습니다.`, current.id);

    const maxIngredients = current.staff?.id === 'staff_5' ? 12 : 10;
    const maxItems = 2;
    const remainingExcessIng = Math.max(0, nextIng.length - maxIngredients);
    const remainingExcessItems = Math.max(0, current.items.length - maxItems);

    if (remainingExcessIng === 0 && remainingExcessItems === 0) {
      setIsDiscardModalOpen(false);
      setGamePhase('TURN_END');
    }
  };

  const handleDiscardItem = (itemId: string, index?: number) => {
    const pIndex = activePlayerIndexRef.current;
    const current = playersRef.current[pIndex];
    if (!current) return;

    let itemIdx = -1;
    if (
      typeof index === 'number' &&
      index >= 0 &&
      index < current.items.length &&
      current.items[index].id === itemId
    ) {
      itemIdx = index;
    } else {
      itemIdx = current.items.findIndex((i) => i.id === itemId);
    }
    if (itemIdx === -1) return;

    const itemToDiscard = current.items[itemIdx];
    const nextItems = [...current.items];
    nextItems.splice(itemIdx, 1);

    setPlayers((prev) =>
      prev.map((p, idx) => (idx === pIndex ? { ...p, items: nextItems } : p))
    );

    sound.playCardDraw();
    addLog('event', `손패 한도 초과로 [${itemToDiscard.name}] 아이템을 버렸습니다.`, current.id);

    const maxIngredients = current.staff?.id === 'staff_5' ? 12 : 10;
    const maxItems = 2;
    const remainingExcessIng = Math.max(0, current.ingredients.length - maxIngredients);
    const remainingExcessItems = Math.max(0, nextItems.length - maxItems);

    if (remainingExcessIng === 0 && remainingExcessItems === 0) {
      setIsDiscardModalOpen(false);
      setGamePhase('TURN_END');
    }
  };

  // Auto Discard excess cards intelligently
  const handleAutoDiscard = () => {
    const pIndex = activePlayerIndexRef.current;
    const current = playersRef.current[pIndex];
    if (!current) return;

    const maxIngredients = current.staff?.id === 'staff_5' ? 12 : 10;
    const maxItems = 2;

    const excessIngCount = Math.max(0, current.ingredients.length - maxIngredients);
    const excessItemCount = Math.max(0, current.items.length - maxItems);

    if (excessIngCount === 0 && excessItemCount === 0) {
      setIsDiscardModalOpen(false);
      setGamePhase('TURN_END');
      return;
    }

    const activeRecipe = targetRecipesRef.current[current.id];
    const requirements = activeRecipe?.requirements ?? [];

    // Sort candidate cards to discard:
    // Non-rare first, non-target recipe ingredients first
    const ingredientsWithIndex = current.ingredients.map((card, idx) => ({ card, idx }));
    ingredientsWithIndex.sort((a, b) => {
      if (a.card.isRare && !b.card.isRare) return 1;
      if (!a.card.isRare && b.card.isRare) return -1;
      const aNeeded = requirements.some((req) => isCardMatching(a.card, req));
      const bNeeded = requirements.some((req) => isCardMatching(b.card, req));
      if (aNeeded && !bNeeded) return 1;
      if (!aNeeded && bNeeded) return -1;
      return 0;
    });

    const indicesToDiscard = new Set<number>();
    for (let i = 0; i < excessIngCount && i < ingredientsWithIndex.length; i++) {
      indicesToDiscard.add(ingredientsWithIndex[i].idx);
    }

    const discardedIngs: IngredientCard[] = [];
    const newIngredients = current.ingredients.filter((card, idx) => {
      if (indicesToDiscard.has(idx)) {
        discardedIngs.push(card);
        return false;
      }
      return true;
    });

    // Excess items: drop from end
    const newItems = [...current.items];
    const discardedItems: ItemCard[] = [];
    while (newItems.length > maxItems) {
      const discarded = newItems.pop();
      if (discarded) discardedItems.push(discarded);
    }

    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === pIndex ? { ...p, ingredients: newIngredients, items: newItems } : p
      )
    );

    if (discardedIngs.length > 0) {
      setDiscardIngredients((d) => [...d, ...discardedIngs]);
      addLog(
        'event',
        `자동 정리: [${discardedIngs.map((c) => c.name).join(', ')}] 재료를 버렸습니다.`,
        current.id
      );
    }

    if (discardedItems.length > 0) {
      addLog(
        'event',
        `자동 정리: [${discardedItems.map((i) => i.name).join(', ')}] 아이템을 버렸습니다.`,
        current.id
      );
    }

    sound.playCardDraw();
    setIsDiscardModalOpen(false);
    setGamePhase('TURN_END');
  };

  const handleConfirmDiscardDone = () => {
    setIsDiscardModalOpen(false);
    setGamePhase('TURN_END');
  };

  // -----------------------------------------------------------------
  // 8. Item Usage Logic
  // -----------------------------------------------------------------
  const handleInitiateUseItem = (item: ItemCard, itemIndex?: number) => {
    if (!activePlayer) return;

    // Self-acting items
    if (item.id === 'item_pay_fine') {
      // 벌금 납부: 감옥 즉시 탈출
      if (activePlayer.inPrison) {
        updatePlayer(activePlayer.id, {
          inPrison: false,
          prisonTurnsLeft: 0,
          items: removeSingleItem(activePlayer.items, item.id, itemIndex),
        });
        sound.playItemUse();
        addLog(
          'item',
          `💰 [벌금 납부] 아이템을 사용하여 감옥에서 즉시 석방되었습니다!`,
          activePlayer.id
        );
      } else {
        addLog('warning', '현재 감옥에 갇혀있지 않아 벌금을 낼 필요가 없습니다.', activePlayer.id);
      }
      return;
    }

    if (item.id === 'item_shield') {
      // 방어막 활성화
      updatePlayer(activePlayer.id, {
        hasShield: true,
        items: removeSingleItem(activePlayer.items, item.id, itemIndex),
      });
      sound.playItemUse();
      addLog('item', `🛡️ [방어막]을 전개했습니다. 상대방의 다음 공격을 1회 방어합니다.`, activePlayer.id);
      return;
    }

    if (item.id === 'item_bike_delivery') {
      // 오토바이 배달: 다음 이동 +3
      updatePlayer(activePlayer.id, {
        motorcycleMoveBonus: true,
        items: removeSingleItem(activePlayer.items, item.id, itemIndex),
      });
      sound.playItemUse();
      addLog('item', `🛵 [오토바이 배달] 예약 완료! 다음 주사위 이동 시 +3칸 보너스를 받습니다.`, activePlayer.id);
      return;
    }

    if (item.id === 'item_menu_renewal') {
      // 메뉴 리뉴얼: 내 레시피 교체
      let rDeck = [...recipeDeck];
      if (rDeck.length === 0) {
        rDeck = shuffleArray(PIZZA_RECIPES);
      }
      const newRecipe = rDeck.pop()!;
      setRecipeDeck(rDeck);
      setTargetRecipes((prev) => ({
        ...prev,
        [activePlayer.id]: newRecipe,
      }));
      const nextItems = removeSingleItem(activePlayer.items, item.id, itemIndex);
      updatePlayer(activePlayer.id, {
        items: nextItems,
      });
      sound.playItemUse();
      addLog(
        'item',
        `📜 [메뉴 리뉴얼] 발동! 새 목표 레시피 [${newRecipe.name}]을(를) 오픈했습니다.`,
        activePlayer.id
      );
      postTurnCheckRef.current({ items: nextItems, recipe: newRecipe });
      return;
    }

    // Targeted items (레시피 도난, 위생 신고, 재료 폐기, 레시피 스틸, 진상 손님)
    activeItemIndexRef.current = typeof itemIndex === 'number' ? itemIndex : null;
    setActiveItemToUse(item);
    setIsItemTargetOpen(true);
  };

  const handleApplyTargetItem = (targetPlayerId: number, stolenCardId?: string) => {
    setIsItemTargetOpen(false);
    if (!activePlayer || !activeItemToUse) return;

    const target = players.find((p) => p.id === targetPlayerId);
    if (!target) return;

    const usedItemIdx = activeItemIndexRef.current;
    activeItemIndexRef.current = null;
    const remainingItems = removeSingleItem(activePlayer.items, activeItemToUse.id, usedItemIdx);

    // Check target immunity (Staff 7: 진상 대처 반장)
    if (activeItemToUse.type === 'attack' && target.staff?.id === 'staff_7') {
      sound.playItemUse();
      addLog(
        'staff',
        `🥊 [진상 대처 반장] ${target.name}님의 강철 멘탈 패시브로 [${activeItemToUse.name}] 공격이 무효화되었습니다!`,
        activePlayer.id
      );
      // Item still consumed
      updatePlayer(activePlayer.id, {
        items: remainingItems,
      });
      setActiveItemToUse(null);
      return;
    }

    // Check target Shield
    if (activeItemToUse.type === 'attack' && target.hasShield) {
      sound.playItemUse();
      updatePlayer(target.id, { hasShield: false });
      addLog(
        'item',
        `🛡️ ${target.name}님의 방어막이 깨지며 [${activeItemToUse.name}] 공격을 완벽히 방어했습니다!`,
        activePlayer.id
      );
      updatePlayer(activePlayer.id, {
        items: remainingItems,
      });
      setActiveItemToUse(null);
      return;
    }

    // Execute based on target item
    switch (activeItemToUse.id) {
      case 'item_recipe_theft': {
        // 상대 미완성 재료 1장 강탈
        if (target.ingredients.length > 0 && stolenCardId) {
          const stolen = target.ingredients.find((c) => c.id === stolenCardId);
          if (stolen) {
            updatePlayer(target.id, {
              ingredients: target.ingredients.filter((c) => c.id !== stolenCardId),
            });
            updatePlayer(activePlayer.id, {
              ingredients: [...activePlayer.ingredients, stolen],
              items: remainingItems,
            });
            sound.playItemUse();
            addLog(
              'item',
              `🕵️ [레시피 도난] ${target.name}님으로부터 [${stolen.name}] 재료 1장을 강탈했습니다!`,
              activePlayer.id
            );
          }
        }
        break;
      }

      case 'item_hygiene_report': {
        // 상대 감옥행
        sound.playJailSiren();
        updatePlayer(target.id, {
          position: 6,
          inPrison: true,
          prisonTurnsLeft: 2,
        });
        updatePlayer(activePlayer.id, {
          items: remainingItems,
        });
        addLog(
          'item',
          `🚨 [위생 신고] ${target.name}님을 위생 단속 감옥으로 보냈습니다!`,
          activePlayer.id
        );
        break;
      }

      case 'item_discard_ingredient': {
        // 상대 손패 1장 랜덤 삭제
        if (target.ingredients.length > 0) {
          const randIdx = Math.floor(Math.random() * target.ingredients.length);
          const discarded = target.ingredients[randIdx];
          setDiscardIngredients((d) => [...d, discarded]);
          updatePlayer(target.id, {
            ingredients: target.ingredients.filter((_, idx) => idx !== randIdx),
          });
          sound.playItemUse();
          addLog(
            'item',
            `🗑️ [재료 폐기] ${target.name}님의 재료 [${discarded.name}]을(를) 쓰레기통에 버렸습니다!`,
            activePlayer.id
          );
        }
        updatePlayer(activePlayer.id, {
          items: remainingItems,
        });
        break;
      }

      case 'item_recipe_swap': {
        // 나와 상대방의 현재 목표 레시피 맞바꿈
        const myRecipe = targetRecipes[activePlayer.id];
        const theirRecipe = targetRecipes[target.id];
        setTargetRecipes((prev) => ({
          ...prev,
          [activePlayer.id]: theirRecipe,
          [target.id]: myRecipe,
        }));
        updatePlayer(activePlayer.id, {
          items: remainingItems,
        });
        sound.playItemUse();
        addLog(
          'item',
          `🔄 [레시피 스틸] ${activePlayer.name}님과 ${target.name}님의 목표 레시피를 맞바꿨습니다!`,
          activePlayer.id
        );
        break;
      }

      case 'item_bad_customer': {
        // 상대 레시피 강제 교체
        let rDeck = [...recipeDeck];
        if (rDeck.length === 0) {
          rDeck = shuffleArray(PIZZA_RECIPES);
        }
        const newTargetRecipe = rDeck.pop()!;
        setRecipeDeck(rDeck);
        setTargetRecipes((prev) => ({
          ...prev,
          [target.id]: newTargetRecipe,
        }));
        updatePlayer(activePlayer.id, {
          items: remainingItems,
        });
        sound.playItemUse();
        addLog(
          'item',
          `👿 [진상 손님] ${target.name}님의 레시피가 [${newTargetRecipe.name}]으로 강제 변경되었습니다!`,
          activePlayer.id
        );
        break;
      }
    }

    setActiveItemToUse(null);
    window.setTimeout(() => {
      postTurnCheckRef.current();
    }, 30);
  };

  // Helper to update player
  const updatePlayer = (playerId: number, patch: Partial<Player>) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, ...patch } : p))
    );
  };

  // Toggle Mute
  const handleToggleSound = () => {
    const nextMuted = sound.toggleMute();
    setIsMuted(nextMuted);
  };

  // Open Reset / Setup Modal (refresh saved snapshot from localStorage)
  const handleOpenResetModal = () => {
    setSavedGamePreview(loadSavedGameState());
    setIsSetupOpen(true);
  };

  // Load Last Saved Game from localStorage (sanitizing any duplicate card IDs from older saves)
  const handleLoadSavedGame = () => {
    const saved = loadSavedGameState();
    if (!saved) return;

    const seenIds = new Set<string>();
    const dedupeCard = (card: IngredientCard): IngredientCard => {
      if (!seenIds.has(card.id)) {
        seenIds.add(card.id);
        return card;
      }
      const fresh = createIngredientCard({
        name: card.name,
        category: card.category,
        isRare: card.isRare,
        icon: card.icon,
        description: card.description,
      });
      seenIds.add(fresh.id);
      return fresh;
    };

    const sanitizedPlayers = saved.players.map((p) => ({
      ...p,
      ingredients: p.ingredients.map(dedupeCard),
    }));
    const sanitizedDeck = saved.ingredientDeck.map(dedupeCard);
    const sanitizedDiscard = saved.discardIngredients.map(dedupeCard);

    setPlayers(sanitizedPlayers);
    setActivePlayerIndex(saved.activePlayerIndex);
    setTargetRecipes(saved.targetRecipes);
    ingredientDeckRef.current = sanitizedDeck;
    setIngredientDeck(sanitizedDeck);
    discardIngredientsRef.current = sanitizedDiscard;
    setDiscardIngredients(sanitizedDiscard);
    setRecipeDeck(saved.recipeDeck);
    setItemDeck(saved.itemDeck);
    setNewsDeck(saved.newsDeck);
    setStaffDeck(saved.staffDeck);
    setDiceValues(saved.diceValues);
    setIsDouble(saved.isDouble);
    setExtraTurnAvailable(saved.extraTurnAvailable);
    setTurnCount(saved.turnCount);
    setGamePhase(saved.gamePhase);
    setGameLogs(saved.gameLogs);

    // Clear transient modals/overlays
    setIsStartChoiceOpen(false);
    setIsFestivalOpen(false);
    setIsStaffOfficeOpen(false);
    setIsNewsOpen(false);
    setIsItemTargetOpen(false);
    setActiveItemToUse(null);
    setIsAceChoiceOpen(false);
    setIsDiscardModalOpen(false);
    setIsVictoryModalOpen(false);
    setWinner(null);
    setAnimatingCard(null);
    setPizzaSoldEvent(null);
    setIsRolling(false);
    setHighlightedTile(null);
    clearEventHighlightTimers();
    setIsSetupOpen(false);

    sound.playCardDraw();
    const resumedPlayer = saved.players[saved.activePlayerIndex];
    addLog(
      'event',
      `💾 저장된 게임(${saved.turnCount}턴 · ${resumedPlayer?.name}님 차례)을 불러왔습니다!`,
      resumedPlayer?.id
    );
  };

  const handleClearSavedGame = () => {
    clearSavedGameState();
    setSavedGamePreview(null);
  };

  // Restart Game
  const handleRestart = () => {
    clearEventHighlightTimers();
    setPizzaSoldEvent(null);
    setIsVictoryModalOpen(false);
    setSavedGamePreview(loadSavedGameState());
    setIsSetupOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100/60 via-orange-50/40 to-amber-100/80 flex flex-col font-sans select-none text-slate-800">
      {/* =========================================================================
          Top Bar Contract (3 Zones: Brand wordmark - Links/Status - Primary Action)
      ========================================================================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-200/80 px-4 sm:px-6 py-2.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-2xl leading-none">🍕</span>
            <span className="text-xl font-black text-amber-950 font-jua tracking-tight whitespace-nowrap">
              피자 마블 (Pizza Marble)
            </span>
          </div>

          {/* Zone 2: Concise navigation links / status */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <button
              onClick={() => setIsRulebookOpen(true)}
              className="hover:text-amber-800 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>게임 룰 & 도감</span>
            </button>
            <button
              onClick={handleToggleSound}
              className="hover:text-amber-800 transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isMuted ? '음소거 됨' : '효과음 켜짐'}</span>
            </button>
            <span className="text-amber-900/60 font-mono">
              승리 조건: 매출 60점 먼저 달성
            </span>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleOpenResetModal}
              className="px-3.5 py-1.5 text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>게임 재설정</span>
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================================
          Main Board & Play Area
      ========================================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2 sm:p-4 flex flex-col xl:flex-row gap-4 items-center xl:items-start justify-center">
        {/* Left / Center: 7x7 Donut Board & Center Board */}
        <div className="w-full flex-1 max-w-[920px]">
          <Board
            players={players}
            activePlayerIndex={activePlayerIndex}
            highlightedTile={highlightedTile}
            eventHighlightedTile={eventHighlightedTile}
          >
            <CenterBoard
              players={players}
              activePlayerIndex={activePlayerIndex}
              targetRecipes={targetRecipes}
              diceValues={diceValues}
              isRolling={isRolling}
              isDouble={isDouble}
              gamePhase={gamePhase}
              extraTurnAvailable={extraTurnAvailable}
              deckCounts={{
                recipes: recipeDeck.length,
                ingredients: ingredientDeck.length,
                items: itemDeck.length,
                news: newsDeck.length,
                staff: staffDeck.length,
                discardIngredients: discardIngredients.length,
              }}
              onRollDice={handleRollDice}
              onEndTurn={handleEndTurn}
              canCraftActivePizza={
                activePlayer && targetRecipes[activePlayer.id]
                  ? checkRecipeFulfillable(
                      activePlayer.ingredients,
                      targetRecipes[activePlayer.id],
                      activePlayer.jokerTokens
                    ).canFulfill
                  : false
              }
              onCraftPizza={handleCraftPizza}
              onOpenDiscardModal={() => setIsDiscardModalOpen(true)}
              onAutoDiscard={handleAutoDiscard}
            />
          </Board>
        </div>

        {/* Right Sidebar: All Players Status & Live Game Event Log */}
        <div className="w-full xl:w-80 flex flex-col gap-3 shrink-0">
          {/* Players Overview Cards */}
          <div className="bg-white/95 border border-amber-200 rounded-2xl p-3 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-600" />
                플레이어 순위 및 현황
              </span>
              <span className="text-[10px] text-amber-700 font-bold">목표: 60점</span>
            </div>

            <div className="space-y-2">
              {players.map((p, idx) => {
                const isActive = players[activePlayerIndex]?.id === p.id;
                const rec = targetRecipes[p.id];
                return (
                  <div
                    key={p.id}
                    className={`p-2 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300 shadow-xs'
                        : 'bg-slate-50/60 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-sm shadow-xs border border-white"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.avatar}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                            <span>{p.name}</span>
                            {isActive && (
                              <span className="text-[9px] px-1 py-0.2 rounded bg-amber-200 text-amber-900 font-bold">
                                턴
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            위치: #{p.position}번 칸
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-bold text-amber-950 font-mono">
                          {p.score} <span className="text-[10px] text-slate-500 font-normal">점</span>
                        </div>
                        <div className="text-[9px] text-slate-500">
                          피자 {p.pizzasMade.length}판
                        </div>
                      </div>
                    </div>

                    {rec && (
                      <div className="mt-1 pt-1 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-600">
                        <span className="truncate">목표: {rec.icon} {rec.name}</span>
                        <span className="text-slate-400 shrink-0">재료 {p.ingredients.length}장</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Game Log */}
          <div className="flex-1">
            <GameLog logs={gameLogs} />
          </div>
        </div>
      </main>

      {/* =========================================================================
          Footer: Active Player's Hand, Items, Staff, and Recipe Tracker
      ========================================================================= */}
      <FooterHand
        player={activePlayer}
        targetRecipe={activePlayer ? targetRecipes[activePlayer.id] : null}
        onUseItem={handleInitiateUseItem}
        onCraftPizza={handleCraftPizza}
        isCurrentPlayerTurn={gamePhase !== 'ROLLING' && gamePhase !== 'MOVING'}
        canAct={gamePhase === 'WAITING_ROLL' || gamePhase === 'TURN_END'}
        gamePhase={gamePhase}
        onRollDice={handleRollDice}
        onEndTurn={handleEndTurn}
        isRolling={isRolling}
        extraTurnAvailable={extraTurnAvailable}
      />

      {/* =========================================================================
          All Modals & Dialogue Overlays
      ========================================================================= */}
      <SetupModal
        isOpen={isSetupOpen}
        onStartGame={handleStartGame}
        savedGame={savedGamePreview}
        onLoadSavedGame={handleLoadSavedGame}
        onClearSavedGame={handleClearSavedGame}
        canCancel={players.length >= 2 && gamePhase !== 'GAME_OVER'}
        onCancel={() => setIsSetupOpen(false)}
      />

      <StartChoiceModal
        isOpen={isStartChoiceOpen}
        onSelect={handleSelectStartChoice}
      />

      <FestivalModal
        isOpen={isFestivalOpen}
        onSelectIngredient={handleFestivalPick}
      />

      <StaffOfficeModal
        isOpen={isStaffOfficeOpen}
        currentStaff={activePlayer?.staff || null}
        newStaff={newStaffCandidate}
        onChoose={handleStaffChoice}
      />

      <NewsModal
        isOpen={isNewsOpen}
        news={currentNews}
        onConfirm={handleConfirmNews}
      />

      <ItemTargetModal
        isOpen={isItemTargetOpen}
        item={activeItemToUse}
        opponents={players.filter((p) => p.id !== activePlayer?.id)}
        onSelectTarget={handleApplyTargetItem}
        onCancel={() => {
          setIsItemTargetOpen(false);
          setActiveItemToUse(null);
        }}
      />

      <AceChoiceModal
        isOpen={isAceChoiceOpen}
        baseTileIndex={pendingAceBaseIndex ?? 0}
        onChooseOffset={handleAceChoice}
      />

      <DiscardHandModal
        isOpen={isDiscardModalOpen}
        player={activePlayer}
        onDiscardIngredient={handleDiscardIngredient}
        onDiscardItem={handleDiscardItem}
        onAutoDiscard={handleAutoDiscard}
        onConfirmDone={handleConfirmDiscardDone}
      />

      <VictoryModal
        isOpen={isVictoryModalOpen}
        winner={winner}
        onRestart={handleRestart}
      />

      <RulebookModal
        isOpen={isRulebookOpen}
        onClose={() => setIsRulebookOpen(false)}
      />

      {/* 3D Card Draw, Flip & Fly Animation Overlay */}
      {animatingCard && (
        <CardDrawOverlay
          card={animatingCard.card}
          cardType={animatingCard.cardType}
          onComplete={animatingCard.onDone}
        />
      )}

      {/* Pizza Sold Celebration & Fireworks Particle Overlay */}
      <PizzaSoldCelebration
        event={pizzaSoldEvent}
        onComplete={handleDismissPizzaSold}
      />
    </div>
  );
}
