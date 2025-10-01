
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/logo';
import { ScanLine, History, LogOut, BookUser } from 'lucide-react';
import { useTreasurer } from './treasurer-provider';

export function TreasurerHeader() {
  const pathname = usePathname();
  const { setTreasurerInfo } = useTreasurer();

  const handleLogout = () => {
    // This is a soft "logout" that clears the treasurer's name,
    // prompting for it again on the next visit to treasurer mode.
    setTreasurerInfo(null);
  };
  
  const navItems = [
    { href: '/treasurer/scan', label: 'Scan', icon: ScanLine },
    { href: '/treasurer/history', label: 'History', icon: History },
    { href: '/treasurer/records', label: 'Records', icon: BookUser },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Logo className="h-8 w-8" />
          <span className="font-bold font-headline hidden sm:inline-block">FundScan</span>
        </Link>
        
        <nav className="flex items-center">
          {navItems.map(item => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Button key={item.href} variant="ghost" asChild size="sm"
                className={cn(
                  'text-sm font-medium transition-colors hover:text-primary h-8',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                  'hover:bg-transparent focus:bg-transparent'
                )}
              >
                <Link href={item.href}>
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.label}
                </Link>
              </Button>
            );
          })}
        </nav>

        <div className="flex flex-1 items-center justify-end space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/" onClick={handleLogout}>
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Change Treasurer</span>
            </Link>
          </Button>
        </div>
      </div>
      <Separator />
    </header>
  );
}
