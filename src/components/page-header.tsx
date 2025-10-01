import type { ReactNode } from 'react';
import { Separator } from './ui/separator';

type PageHeaderProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold font-headline tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        {children && <div>{children}</div>}
      </div>
      <Separator />
    </>
  );
}
