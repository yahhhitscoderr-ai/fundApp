
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, User, Shield } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center pl-6">
          <Link href="/" className="flex items-center space-x-2">
            <Logo className="h-8 w-8" />
            <span className="font-bold font-headline text-lg">FundScan</span>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="container grid place-items-center gap-8 px-4 py-16 text-center md:py-24 lg:py-32">
          <div className="space-y-4 animate-fade-in-down">
            <h1 className="text-4xl font-extrabold tracking-tight text-primary sm:text-5xl md:text-6xl">
              Effortless Student Payments
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              A simple, secure, and streamlined way to manage your organization's funds. Get started in seconds.
            </p>
          </div>
        </section>

        {/* Buttons Section */}
        <section className="container max-w-lg mx-auto pb-16 md:pb-24 lg:pb-32 px-4">
            <div className="flex flex-col gap-4">
                <Button asChild className="h-24 w-full text-left justify-start p-6 group" size="lg">
                    <Link href="/student" className="flex items-center gap-4">
                        <User className="h-10 w-10 text-primary-foreground/80" />
                        <div className="flex flex-col">
                            <span className="text-xl font-bold">Student Mode</span>
                            <span className="text-sm text-primary-foreground/90">Generate your payment QR code</span>
                        </div>
                        <ArrowRight className="ml-auto h-6 w-6 transition-transform group-hover:translate-x-1" />
                    </Link>
                </Button>

                <Button asChild className="h-24 w-full text-left justify-start p-6 group" variant="secondary" size="lg">
                    <Link href="/treasurer" className="flex items-center gap-4">
                        <Shield className="h-10 w-10 text-secondary-foreground/80" />
                        <div className="flex flex-col">
                            <span className="text-xl font-bold">Treasurer Mode</span>
                            <span className="text-sm text-secondary-foreground/90">Scan codes and manage funds</span>
                        </div>
                        <ArrowRight className="ml-auto h-6 w-6 transition-transform group-hover:translate-x-1" />
                    </Link>
                </Button>
            </div>
        </section>
      </main>

      <footer className="border-t py-6 md:py-8">
        <div className="container flex items-center justify-center">
          <p className="text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} FundScan. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
