import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, User, Shield } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center space-x-4">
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

        {/* Feature Cards Section */}
        <section className="container grid grid-cols-1 gap-8 pb-16 md:grid-cols-2 lg:pb-24">
           <Card className="flex flex-col transition-shadow duration-300 hover:shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-primary/10 p-3">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-semibold">Student Mode</CardTitle>
                  <CardDescription>Generate Your QR Code</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="mb-6 text-muted-foreground">
                Create a secure, permanent QR code with your details for quick and easy payments.
              </p>
            </CardContent>
             <CardContent>
              <Button asChild className="w-full group" size="lg">
                <Link href="/student">
                  Enter Student Mode
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col transition-shadow duration-300 hover:shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-accent/10 p-3">
                  <Shield className="h-8 w-8 text-accent" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-semibold">Treasurer Mode</CardTitle>
                  <CardDescription>Scan & Manage Payments</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="mb-6 text-muted-foreground">
                Scan codes, record transactions, and export data with ease. All stored securely on your device.
              </p>
            </CardContent>
            <CardContent>
              <Button asChild className="w-full group" variant="secondary" size="lg">
                <Link href="/treasurer">
                  Enter Treasurer Mode
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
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
