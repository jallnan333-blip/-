export type IngredientCategory = 'dough' | 'sauce' | 'meat' | 'veg';

export interface IngredientCard {
  id: string;
  name: string;
  baseName?: string;
  category: IngredientCategory;
  isRare: boolean;
  icon: string;
  description: string;
}

export interface RecipeRequirement {
  name: string;
  count: number;
  // If specific category match, e.g. any dough or any sauce
  matchType?: 'exact' | 'category_dough' | 'category_sauce' | 'cream_or_tomato';
}

export interface PizzaRecipe {
  id: string;
  name: string;
  points: number;
  icon: string;
  description: string;
  requirements: RecipeRequirement[];
}

export type ItemType = 'attack' | 'defense' | 'manipulation';

export interface ItemCard {
  id: string;
  name: string;
  type: ItemType;
  icon: string;
  description: string;
}

export type NewsScope = 'global' | 'local';

export interface NewsCard {
  id: string;
  name: string;
  scope: NewsScope;
  headline: string;
  icon: string;
  description: string;
}

export interface StaffCard {
  id: string;
  name: string;
  title: string;
  icon: string;
  passiveName: string;
  description: string;
}

export type TileType =
  | 'start'
  | 'ingredient_market'
  | 'chance'
  | 'local_news'
  | 'global_news'
  | 'prison'
  | 'festival'
  | 'staff_office';

export interface BoardTile {
  index: number;
  name: string;
  type: TileType;
  icon: string;
  description: string;
  colorClass: string;
  isCorner?: boolean;
}

export interface Player {
  id: number;
  name: string;
  color: string;
  avatar: string;
  position: number;
  score: number;
  pizzasMade: PizzaRecipe[];
  ingredients: IngredientCard[];
  items: ItemCard[];
  staff: StaffCard | null;
  // Special states
  inPrison: boolean;
  prisonTurnsLeft: number;
  hasShield: boolean;
  cleanlinessManagerUsed: boolean;
  influencerBuff: boolean; // next pizza +5 points
  jokerTokens: number; // can substitute standard ingredient
  motorcycleMoveBonus: boolean; // next roll +3
  singleDicePenalty: boolean; // next roll 1 dice
}

export interface GameLogEntry {
  id: string;
  timestamp: string;
  playerId?: number;
  type: 'roll' | 'move' | 'event' | 'craft' | 'item' | 'news' | 'staff' | 'warning' | 'victory';
  message: string;
}

export type GamePhase =
  | 'WAITING_ROLL'
  | 'ROLLING'
  | 'CHOOSING_ACE_MOVE'
  | 'MOVING'
  | 'TILE_EVENT'
  | 'HAND_LIMIT_CHECK'
  | 'TURN_END'
  | 'GAME_OVER';
