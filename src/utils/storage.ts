import {
  Player,
  PizzaRecipe,
  IngredientCard,
  ItemCard,
  NewsCard,
  StaffCard,
  GameLogEntry,
} from '../types/game';

export const PIZZA_MARBLE_SAVE_KEY = 'pizza_marble_saved_game_v1';

export interface SavedGameState {
  version: number;
  savedAt: string;
  turnCount: number;
  players: Player[];
  activePlayerIndex: number;
  targetRecipes: Record<number, PizzaRecipe>;
  ingredientDeck: IngredientCard[];
  discardIngredients: IngredientCard[];
  recipeDeck: PizzaRecipe[];
  itemDeck: ItemCard[];
  newsDeck: NewsCard[];
  staffDeck: StaffCard[];
  diceValues: [number, number];
  isDouble: boolean;
  extraTurnAvailable: boolean;
  gamePhase: 'WAITING_ROLL' | 'TURN_END';
  gameLogs: GameLogEntry[];
}

export function saveGameState(state: Omit<SavedGameState, 'version' | 'savedAt'>): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const payload: SavedGameState = {
      version: 1,
      savedAt: new Date().toISOString(),
      ...state,
    };
    window.localStorage.setItem(PIZZA_MARBLE_SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadSavedGameState(): SavedGameState | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(PIZZA_MARBLE_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedGameState>;

    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.players) ||
      parsed.players.length < 2 ||
      typeof parsed.activePlayerIndex !== 'number' ||
      parsed.activePlayerIndex < 0 ||
      parsed.activePlayerIndex >= parsed.players.length ||
      !parsed.targetRecipes ||
      !Array.isArray(parsed.ingredientDeck) ||
      !Array.isArray(parsed.recipeDeck) ||
      !Array.isArray(parsed.itemDeck) ||
      !Array.isArray(parsed.newsDeck) ||
      !Array.isArray(parsed.staffDeck)
    ) {
      return null;
    }

    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
      turnCount: typeof parsed.turnCount === 'number' ? parsed.turnCount : 1,
      players: parsed.players,
      activePlayerIndex: parsed.activePlayerIndex,
      targetRecipes: parsed.targetRecipes,
      ingredientDeck: parsed.ingredientDeck,
      discardIngredients: Array.isArray(parsed.discardIngredients) ? parsed.discardIngredients : [],
      recipeDeck: parsed.recipeDeck,
      itemDeck: parsed.itemDeck,
      newsDeck: parsed.newsDeck,
      staffDeck: parsed.staffDeck,
      diceValues:
        Array.isArray(parsed.diceValues) && parsed.diceValues.length === 2
          ? [Number(parsed.diceValues[0]) || 1, Number(parsed.diceValues[1]) || 1]
          : [1, 1],
      isDouble: Boolean(parsed.isDouble),
      extraTurnAvailable: Boolean(parsed.extraTurnAvailable),
      gamePhase: parsed.gamePhase === 'TURN_END' ? 'TURN_END' : 'WAITING_ROLL',
      gameLogs: Array.isArray(parsed.gameLogs) ? parsed.gameLogs : [],
    };
  } catch {
    return null;
  }
}

export function clearSavedGameState(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(PIZZA_MARBLE_SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatSavedTimestamp(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}
