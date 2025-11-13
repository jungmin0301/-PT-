import { Settings } from 'lucide-react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getTierMaxPT } from '@/lib/ptCalculator';

interface SettingsDialogProps {
  tier: number;
  onTierChange: (tier: number) => void;
  removeCount: number;
  duplicateCount: number;
  transformCount: number;
}

export default function SettingsDialog({
  tier,
  onTierChange,
  removeCount,
  duplicateCount,
  transformCount,
}: SettingsDialogProps) {
  const maxPT = getTierMaxPT(tier);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Settings className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>게임 설정</DialogTitle>
          <DialogDescription>맵 티어와 게임 통계를 확인하세요</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="tier">맵 티어</Label>
            <Select value={tier.toString()} onValueChange={(value) => onTierChange(parseInt(value))}>
              <SelectTrigger id="tier">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {Array.from({ length: 20 }, (_, i) => i + 1).map((t) => (
                  <SelectItem key={t} value={t.toString()}>
                    티어 {t} (상한: {getTierMaxPT(t)}pt)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3 pt-4 border-t">
            <h4 className="font-semibold text-sm">현재 통계</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-secondary p-3 rounded-md">
                <p className="text-muted-foreground">저장 상한</p>
                <p className="text-lg font-bold text-primary">{maxPT} pt</p>
              </div>
              <div className="bg-secondary p-3 rounded-md">
                <p className="text-muted-foreground">현재 티어</p>
                <p className="text-lg font-bold">{tier}</p>
              </div>
              <div className="bg-secondary p-3 rounded-md">
                <p className="text-muted-foreground">제거 횟수</p>
                <p className="text-lg font-bold">{removeCount}회</p>
              </div>
              <div className="bg-secondary p-3 rounded-md">
                <p className="text-muted-foreground">복제 횟수</p>
                <p className="text-lg font-bold">{duplicateCount}회</p>
              </div>
              <div className="bg-secondary p-3 rounded-md col-span-2">
                <p className="text-muted-foreground">변환 횟수</p>
                <p className="text-lg font-bold">{transformCount}회</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}