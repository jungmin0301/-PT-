import { useState } from 'react';
import { Plus, HelpCircle } from 'lucide-react';
import { Card, CardType, Enhancement, GameState } from '@/types/card';
import { calculateTotalPT, getTierMaxPT } from '@/lib/ptCalculator';
import PTDisplay from '@/components/PTDisplay';
import CardSlot from '@/components/CardSlot';
import SettingsDialog from '@/components/SettingsDialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const INITIAL_BASIC_CARDS: Card[] = [
  { id: 'basic-1', name: '기본 카드 1', type: 'basic', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
  { id: 'basic-2', name: '기본 카드 2', type: 'basic', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
  { id: 'basic-3', name: '기본 카드 3', type: 'basic', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
];

const INITIAL_UNIQUE_CARDS: Card[] = [
  { id: 'unique-1', name: '고유 카드 1', type: 'unique', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
  { id: 'unique-2', name: '고유 카드 2', type: 'unique', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
  { id: 'unique-3', name: '고유 카드 3', type: 'unique', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
  { id: 'unique-4', name: '고유 카드 4', type: 'unique', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
  { id: 'unique-5', name: '고유 카드 5', type: 'unique', enhancement: 'none', isRemoved: false, isTransformed: false, isDuplicated: false },
];

const createInitialGameState = (): GameState => ({
  cards: [...INITIAL_BASIC_CARDS, ...INITIAL_UNIQUE_CARDS],
  removeCount: 0,
  duplicateCount: 0,
  transformCount: 0,
  tier: 3,
});

export default function Index() {
  const [character1, setCharacter1] = useState<GameState>(createInitialGameState());
  const [character2, setCharacter2] = useState<GameState>(createInitialGameState());
  const [character3, setCharacter3] = useState<GameState>(createInitialGameState());
  const [activeCharacter, setActiveCharacter] = useState<'1' | '2' | '3'>('1');
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);
  const [newCardType, setNewCardType] = useState<CardType>('neutral');

  const getCurrentGameState = (): GameState => {
    switch (activeCharacter) {
      case '1': return character1;
      case '2': return character2;
      case '3': return character3;
    }
  };

  const setCurrentGameState = (newState: GameState | ((prev: GameState) => GameState)) => {
    switch (activeCharacter) {
      case '1': setCharacter1(newState); break;
      case '2': setCharacter2(newState); break;
      case '3': setCharacter3(newState); break;
    }
  };

  const gameState = getCurrentGameState();
  const basicCards = gameState.cards.filter((c) => c.type === 'basic');
  const uniqueCards = gameState.cards.filter((c) => c.type === 'unique');
  const additionalCards = gameState.cards.filter((c) => c.type !== 'basic' && c.type !== 'unique');

  const currentPT = calculateTotalPT(gameState);
  const maxPT = getTierMaxPT(gameState.tier);

  const updateCard = (cardId: string, updates: Partial<Card>) => {
    setCurrentGameState((prev) => ({
      ...prev,
      cards: prev.cards.map((card) => (card.id === cardId ? { ...card, ...updates } : card)),
    }));
  };

  const handleRemoveCard = (cardId: string) => {
    const card = gameState.cards.find((c) => c.id === cardId);
    if (!card) return;

    if (card.type === 'basic' || card.type === 'unique') {
      updateCard(cardId, { isRemoved: !card.isRemoved });
      if (!card.isRemoved) {
        setCurrentGameState((prev) => ({ ...prev, removeCount: prev.removeCount + 1 }));
      } else {
        setCurrentGameState((prev) => ({ ...prev, removeCount: Math.max(0, prev.removeCount - 1) }));
      }
    } else {
      setCurrentGameState((prev) => ({
        ...prev,
        cards: prev.cards.filter((c) => c.id !== cardId),
        removeCount: prev.removeCount + 1,
      }));
    }
  };

  const handleTransformCard = (cardId: string) => {
    const card = gameState.cards.find((c) => c.id === cardId);
    if (!card) return;

    updateCard(cardId, { isTransformed: !card.isTransformed });
    if (!card.isTransformed) {
      setCurrentGameState((prev) => ({ ...prev, transformCount: prev.transformCount + 1 }));
    } else {
      setCurrentGameState((prev) => ({ ...prev, transformCount: Math.max(0, prev.transformCount - 1) }));
    }
  };

  const handleEnhanceCard = (cardId: string, enhancement: Enhancement) => {
    updateCard(cardId, { enhancement });
  };

  const handleDuplicateCard = (cardId: string) => {
    const card = gameState.cards.find((c) => c.id === cardId);
    if (!card) return;

    const newCard: Card = {
      ...card,
      id: `${card.id}-dup-${Date.now()}`,
      isDuplicated: true,
    };

    setCurrentGameState((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
      duplicateCount: prev.duplicateCount + 1,
    }));
  };

  const handleAddCard = () => {
    const newCard: Card = {
      id: `${newCardType}-${Date.now()}`,
      name: `${newCardType === 'neutral' ? '중립' : newCardType === 'elite' ? '엘리트' : '금기'} 카드`,
      type: newCardType,
      enhancement: 'none',
      isRemoved: false,
      isTransformed: false,
      isDuplicated: false,
    };

    setCurrentGameState((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
    }));

    setIsAddCardOpen(false);
  };

  const handleTierChange = (tier: number) => {
    setCurrentGameState((prev) => ({ ...prev, tier }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">카오스 제로 나이트메어</h1>
            <p className="text-slate-600 mt-1">세이브 데이터 PT 계산기</p>
          </div>
          <SettingsDialog
            tier={gameState.tier}
            onTierChange={handleTierChange}
            removeCount={gameState.removeCount}
            duplicateCount={gameState.duplicateCount}
            transformCount={gameState.transformCount}
          />
        </div>

        {/* Character Tabs */}
        <Tabs value={activeCharacter} onValueChange={(v) => setActiveCharacter(v as '1' | '2' | '3')}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="1">캐릭터 1</TabsTrigger>
            <TabsTrigger value="2">캐릭터 2</TabsTrigger>
            <TabsTrigger value="3">캐릭터 3</TabsTrigger>
          </TabsList>

          <TabsContent value={activeCharacter} className="space-y-6 mt-6">
            {/* PT Display */}
            <PTDisplay currentPT={currentPT} maxPT={maxPT} />

            {/* Basic Cards */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4 text-slate-800">기본 카드</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {basicCards.map((card) => (
                  <CardSlot
                    key={card.id}
                    card={card}
                    onRemove={() => handleRemoveCard(card.id)}
                    onTransform={() => handleTransformCard(card.id)}
                    isBasic
                  />
                ))}
              </div>
            </div>

            {/* Unique Cards */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold mb-4 text-slate-800">고유 카드</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {uniqueCards.map((card) => (
                  <CardSlot
                    key={card.id}
                    card={card}
                    onRemove={() => handleRemoveCard(card.id)}
                    onTransform={() => handleTransformCard(card.id)}
                    onEnhance={(enhancement) => handleEnhanceCard(card.id, enhancement)}
                    onDuplicate={() => handleDuplicateCard(card.id)}
                  />
                ))}
              </div>
            </div>

            {/* Additional Cards */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-slate-800">추가 카드</h2>
                <Dialog open={isAddCardOpen} onOpenChange={setIsAddCardOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      카드 추가
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>카드 추가</DialogTitle>
                      <DialogDescription>추가할 카드 타입을 선택하세요</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <RadioGroup value={newCardType} onValueChange={(value) => setNewCardType(value as CardType)}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="neutral" id="neutral" />
                          <Label htmlFor="neutral">중립 카드 (20pt)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="elite" id="elite" />
                          <Label htmlFor="elite">엘리트 카드 (80pt)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="forbidden" id="forbidden" />
                          <Label htmlFor="forbidden">금기 카드 (20pt)</Label>
                        </div>
                      </RadioGroup>
                      <Button onClick={handleAddCard} className="w-full">
                        추가
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {additionalCards.length === 0 ? (
                <p className="text-center text-slate-500 py-8">추가된 카드가 없습니다.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {additionalCards.map((card) => (
                    <CardSlot
                      key={card.id}
                      card={card}
                      onRemove={() => handleRemoveCard(card.id)}
                      onTransform={() => handleTransformCard(card.id)}
                      onEnhance={(enhancement) => handleEnhanceCard(card.id, enhancement)}
                      onDuplicate={() => handleDuplicateCard(card.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Help Section */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold text-slate-800">사용 도움말</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>기본 사용법</AccordionTrigger>
              <AccordionContent className="text-slate-600 space-y-2">
                <p>• <strong>캐릭터 전환:</strong> 상단 탭을 클릭하여 캐릭터 1, 2, 3을 전환할 수 있습니다.</p>
                <p>• <strong>카드 관리:</strong> 각 카드를 클릭하면 제거, 변환, 강화, 복제 등의 옵션이 나타납니다.</p>
                <p>• <strong>카드 추가:</strong> "카드 추가" 버튼을 눌러 중립/엘리트/금기 카드를 추가할 수 있습니다.</p>
                <p>• <strong>설정:</strong> 오른쪽 상단 설정 버튼에서 맵 티어를 변경하고 통계를 확인할 수 있습니다.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger>PT 계산 규칙</AccordionTrigger>
              <AccordionContent className="text-slate-600 space-y-2">
                <p><strong>카드 기본 PT:</strong></p>
                <p>• 기본 카드: 0pt (제거 시 +20pt)</p>
                <p>• 고유 카드: 0pt</p>
                <p>• 중립 카드: 20pt</p>
                <p>• 엘리트 카드: 80pt</p>
                <p>• 금기 카드: 20pt</p>
                <br />
                <p><strong>강화 PT:</strong></p>
                <p>• 고유 카드 - 번뜩임: +0pt, 신 번뜩임: +20pt</p>
                <p>• 다른 카드 - 번뜩임: +10pt, 신 번뜩임: +20pt</p>
                <br />
                <p><strong>행동 PT:</strong></p>
                <p>• 제거: 1회 0pt, 2회 10pt, 3회 30pt, 이후 +20pt씩</p>
                <p>• 복제: 1회 0pt, 2회 10pt, 3회 30pt, 이후 +20pt씩</p>
                <p>• 변환: 1회당 +10pt</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger>티어별 저장 상한</AccordionTrigger>
              <AccordionContent className="text-slate-600 space-y-2">
                <p>• 1티어: 30pt</p>
                <p>• 2티어: 40pt</p>
                <p>• 3티어 이상: 50pt + (티어-3) × 10pt</p>
                <p>• 예시: 5티어 = 50 + (5-3) × 10 = 70pt</p>
                <p>• 최대: 20티어 = 220pt</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger>특수 규칙</AccordionTrigger>
              <AccordionContent className="text-slate-600 space-y-2">
                <p>• <strong>기본 카드 제거:</strong> 변환되지 않은 기본 카드를 제거하면 +20pt 패널티가 적용됩니다.</p>
                <p>• <strong>변환 후 제거:</strong> 기본 카드를 변환한 후 제거하면 패널티가 없습니다.</p>
                <p>• <strong>강화 취소:</strong> 실수로 강화를 적용했다면 카드를 다시 클릭하여 "강화 취소"를 선택할 수 있습니다.</p>
                <p>• <strong>복구:</strong> 제거된 기본/고유 카드는 다시 클릭하여 복구할 수 있습니다.</p>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5">
              <AccordionTrigger>팁과 전략</AccordionTrigger>
              <AccordionContent className="text-slate-600 space-y-2">
                <p>• PT가 상한을 초과하면 상단에 경고가 표시됩니다.</p>
                <p>• 각 캐릭터는 독립적으로 관리되므로 서로 영향을 주지 않습니다.</p>
                <p>• 고유 카드는 번뜩임이 0pt이므로 신 번뜩임만 사용하는 것이 효율적입니다.</p>
                <p>• 기본 카드를 변환한 후 제거하면 20pt 패널티를 피할 수 있습니다.</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}