import { Database } from 'lucide-react';

interface PTDisplayProps {
  currentPT: number;
  maxPT: number;
}

export default function PTDisplay({ currentPT, maxPT }: PTDisplayProps) {
  const percentage = (currentPT / maxPT) * 100;
  const isOverLimit = currentPT > maxPT;

  return (
    <div className="bg-card border rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          <span className="font-semibold text-lg">세이브 데이터 PT</span>
        </div>
        <div className={`text-2xl font-bold ${isOverLimit ? 'text-destructive' : 'text-primary'}`}>
          {currentPT} / {maxPT}
        </div>
      </div>
      
      <div className="w-full bg-secondary rounded-full h-3 overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            isOverLimit ? 'bg-destructive' : 'bg-primary'
          }`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      
      {isOverLimit && (
        <p className="text-destructive text-sm mt-2 font-medium">
          ⚠️ 저장 상한을 {currentPT - maxPT}pt 초과했습니다!
        </p>
      )}
      
      {!isOverLimit && (
        <p className="text-muted-foreground text-sm mt-2">
          잔여 PT: {maxPT - currentPT}pt
        </p>
      )}
    </div>
  );
}