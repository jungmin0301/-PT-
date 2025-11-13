import { Card, CardType, Enhancement, GameState } from '@/types/card';

// 카드 타입별 기본 PT
const CARD_BASE_PT: Record<CardType, number> = {
  basic: 0,
  unique: 0,
  neutral: 20,
  elite: 80,
  forbidden: 20,
};

// 강화별 추가 PT (카드 타입에 따라 다름)
function getEnhancementPT(cardType: CardType, enhancement: Enhancement): number {
  if (enhancement === 'none') return 0;
  
  // 고유 카드는 번뜩임 0pt, 신 번뜩임만 20pt
  if (cardType === 'unique') {
    return enhancement === 'divine-spark' ? 20 : 0;
  }
  
  // 다른 카드들은 번뜩임 10pt, 신 번뜩임 20pt
  return enhancement === 'spark' ? 10 : 20;
}

// 제거 횟수별 PT 계산
export function getRemovePT(removeCount: number): number {
  if (removeCount === 0) return 0;
  if (removeCount === 1) return 0;
  if (removeCount === 2) return 10;
  if (removeCount === 3) return 30;
  return 30 + (removeCount - 3) * 20;
}

// 복제 횟수별 PT 계산
export function getDuplicatePT(duplicateCount: number): number {
  if (duplicateCount === 0) return 0;
  if (duplicateCount === 1) return 0;
  if (duplicateCount === 2) return 10;
  if (duplicateCount === 3) return 30;
  return 30 + (duplicateCount - 3) * 20;
}

// 변환 PT 계산
export function getTransformPT(transformCount: number): number {
  return transformCount * 10;
}

// 티어별 상한 PT
export function getTierMaxPT(tier: number): number {
  if (tier === 1) return 30;
  if (tier === 2) return 40;
  return 50 + (tier - 3) * 10;
}

// 개별 카드 PT 계산
export function getCardPT(card: Card): number {
  // 기본 카드가 변환되지 않은 상태에서 제거된 경우에만 20pt 추가
  if (card.type === 'basic' && card.isRemoved && !card.isTransformed) {
    return 20;
  }
  
  // 다른 카드가 제거된 경우 또는 변환된 기본 카드가 제거된 경우 0pt
  if (card.isRemoved) return 0;
  
  let pt = CARD_BASE_PT[card.type];
  pt += getEnhancementPT(card.type, card.enhancement);
  
  return pt;
}

// 전체 PT 계산
export function calculateTotalPT(gameState: GameState): number {
  let total = 0;
  
  // 카드 PT
  gameState.cards.forEach((card) => {
    total += getCardPT(card);
  });
  
  // 제거 PT
  total += getRemovePT(gameState.removeCount);
  
  // 복제 PT
  total += getDuplicatePT(gameState.duplicateCount);
  
  // 변환 PT
  total += getTransformPT(gameState.transformCount);
  
  return total;
}

// 복제 시 추가되는 PT (강화 포함)
export function getDuplicateCardPT(card: Card, currentDuplicateCount: number): number {
  let pt = getDuplicatePT(currentDuplicateCount + 1) - getDuplicatePT(currentDuplicateCount);
  pt += getEnhancementPT(card.type, card.enhancement);
  return pt;
}