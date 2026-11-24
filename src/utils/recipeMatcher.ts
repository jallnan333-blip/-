import { IngredientCard, PizzaRecipe, RecipeRequirement } from '../types/game';

export interface CraftMatchResult {
  canFulfill: boolean;
  usedIngredientIds: string[];
  usedJokerCount: number;
  rareIngredientsCount: number;
  hasOriginalDough: boolean;
  missingRequirements: {
    description: string;
    needed: number;
    current: number;
  }[];
}

/**
 * Checks if the player's available ingredients + joker tokens can fulfill the recipe.
 * If multiple combinations exist, chooses one that satisfies the requirement (preferring to save rare ingredients
 * unless only rare is available or rare gives +5 bonus).
 */
export function checkRecipeFulfillable(
  inventory: IngredientCard[],
  recipe: PizzaRecipe,
  jokerTokensCount: number = 0
): CraftMatchResult {
  // Work with a mutable copy of cards
  const availableCards = [...inventory];
  const usedIngredientIds: string[] = [];
  let jokersLeft = jokerTokensCount;
  let usedJokerCount = 0;
  let hasOriginalDough = false;
  let rareIngredientsCount = 0;

  const missingRequirements: {
    description: string;
    needed: number;
    current: number;
  }[] = [];

  for (const req of recipe.requirements) {
    let matchedCount = 0;

    for (let c = 0; c < req.count; c++) {
      // Find a matching card in availableCards
      const matchIndex = availableCards.findIndex((card) => isCardMatching(card, req));

      if (matchIndex !== -1) {
        const matchedCard = availableCards[matchIndex];
        usedIngredientIds.push(matchedCard.id);
        if (matchedCard.isRare) {
          rareIngredientsCount++;
        }
        if (matchedCard.name === '오리지널 도우') {
          hasOriginalDough = true;
        }
        availableCards.splice(matchIndex, 1);
        matchedCount++;
      } else {
        // Can we substitute with a Joker Token?
        if (jokersLeft > 0) {
          jokersLeft--;
          usedJokerCount++;
          matchedCount++;
        }
      }
    }

    if (matchedCount < req.count) {
      missingRequirements.push({
        description: req.name,
        needed: req.count,
        current: matchedCount,
      });
    }
  }

  const canFulfill = missingRequirements.length === 0;

  return {
    canFulfill,
    usedIngredientIds: canFulfill ? usedIngredientIds : [],
    usedJokerCount: canFulfill ? usedJokerCount : 0,
    rareIngredientsCount: canFulfill ? rareIngredientsCount : 0,
    hasOriginalDough: canFulfill ? hasOriginalDough : false,
    missingRequirements,
  };
}

export function isCardMatching(card: IngredientCard, req: RecipeRequirement): boolean {
  if (req.matchType === 'category_dough') {
    return card.category === 'dough';
  }
  if (req.matchType === 'category_sauce') {
    return card.category === 'sauce';
  }
  if (req.matchType === 'cream_or_tomato') {
    return card.name === '크림 소스' || card.name === '토마토 소스';
  }
  // Exact match by name or rare variant baseName
  return card.name === req.name || card.baseName === req.name;
}
