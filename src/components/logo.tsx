import { Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'bg-primary text-primary-foreground rounded-full p-2 inline-flex items-center justify-center',
        className
      )}
    >
      <Wallet className="w-full h-full" />
    </div>
  );
}
