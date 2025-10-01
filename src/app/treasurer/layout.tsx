import { TreasurerProvider } from './treasurer-provider';
import { TreasurerHeader } from './header';

export default function TreasurerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TreasurerProvider>
      <div className="flex flex-col min-h-screen">
        <TreasurerHeader />
        <main className="flex-1 container mx-auto py-8 px-4">
          {children}
        </main>
      </div>
    </TreasurerProvider>
  );
}
