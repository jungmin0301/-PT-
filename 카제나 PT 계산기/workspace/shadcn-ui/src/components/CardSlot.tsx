import { useState } from 'react';
import { Trash2, Repeat, Sparkles, Zap, Copy, X } from 'lucide-react';
import { Card as CardType, Enhancement } from '@/types/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { getCardPT } from '@/lib/ptCalculator';

interface CardSlotProps {
  card: CardType;
  onRemove?: () => void;
  onTransform?: () => void;
  onEnhance?: (enhancement: Enhancement) => void;
  onDuplicate?: () => void;
  isBasic?: boolean;
}

const CARD_TYPE_LABELS: Record<CardType['type'], string> = {
  basic: '기본',
  unique: '고유',
  neutral: '중립',
  elite: '엘리트',
  forbidden: '금기',
};

const CARD_TYPE_COLORS: Record<CardType['type'], string> = {
  basic: 'bg-slate-100 border-slate-300',
  unique: 'bg-blue-100 border-blue-300',
  neutral: 'bg-green-100 border-green-300',
  elite: 'bg-purple-100 border-purple-300',
  forbidden: 'bg-red-100 border-red-300',
};

const ENHANCEMENT_LABELS: Record<Enhancement, string> = {
  none: '없음',
  spark: '번뜩임',
  'divine-spark': '신 번뜩임',
};

export default function CardSlot({
  card,
  onRemove,
  onTransform,
  onEnhance,
  onDuplicate,
  isBasic = false,
}: CardSlotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const cardPT = getCardPT(card);

  const canEnhance = !isBasic && card.type !== 'basic';
  const canDuplicate = !isBasic && card.type !== 'basic';
  
  // 기본 카드가 변환되지 않은 상태에서 제거되면 20pt 추가
  const isBasicCardRemovalPenalty = card.type === 'basic' && card.isRemoved && !card.isTransformed;

  // 고유 카드의 강화 PT 표시
  const getEnhancementPTLabel = (enhancement: Enhancement) => {
    if (card.type === 'unique') {
      return enhancement === 'spark' ? '(+0pt)' : '(+20pt)';
    }
    return enhancement === 'spark' ? '(+10pt)' : '(+20pt)';
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <div
          className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
            CARD_TYPE_COLORS[card.type]
          } ${card.isRemoved ? 'opacity-40' : ''}`}
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="text-xs">
                {CARD_TYPE_LABELS[card.type]}
              </Badge>
              <span className="text-sm font-bold">{cardPT}pt</span>
            </div>
            
            <p className="font-semibold text-sm truncate">{card.name}</p>
            
            <div className="flex flex-wrap gap-1">
              {card.enhancement !== 'none' && (
                <Badge variant="default" className="text-xs flex items-center gap-1">
                  {card.enhancement === 'spark' ? (
                    <Sparkles className="w-3 h-3" />
                  ) : (
                    <Zap className="w-3 h-3" />
                  )}
                  {ENHANCEMENT_LABELS[card.enhancement]}
                </Badge>
              )}
              {card.isTransformed && (
                <Badge variant="outline" className="text-xs">
                  변환됨
                </Badge>
              )}
              {card.isDuplicated && (
                <Badge variant="outline" className="text-xs">
                  복제됨
                </Badge>
              )}
              {card.isRemoved && (
                <Badge variant="destructive" className="text-xs">
                  {isBasicCardRemovalPenalty ? '제거됨 (+20pt)' : '제거됨'}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-48">
        {!card.isRemoved && (
          <>
            {onRemove && (
              <DropdownMenuItem onClick={onRemove} className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                {card.type === 'basic' && !card.isTransformed ? '제거 (+20pt)' : '제거'}
              </DropdownMenuItem>
            )}
            
            {onTransform && (
              <DropdownMenuItem onClick={onTransform}>
                <Repeat className="w-4 h-4 mr-2" />
                변환
              </DropdownMenuItem>
            )}
            
            {canDuplicate && onDuplicate && (
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy className="w-4 h-4 mr-2" />
                복제
              </DropdownMenuItem>
            )}
            
            {canEnhance && onEnhance && (
              <>
                <DropdownMenuSeparator />
                {card.enhancement !== 'none' && (
                  <DropdownMenuItem
                    onClick={() => onEnhance('none')}
                    className="text-orange-600"
                  >
                    <X className="w-4 h-4 mr-2" />
                    강화 취소
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() => onEnhance('spark')}
                  disabled={card.enhancement !== 'none'}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  번뜩임 {getEnhancementPTLabel('spark')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onEnhance('divine-spark')}
                  disabled={card.enhancement !== 'none'}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  신 번뜩임 {getEnhancementPTLabel('divine-spark')}
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
        
        {card.isRemoved && onRemove && (
          <DropdownMenuItem onClick={onRemove}>
            복구
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}