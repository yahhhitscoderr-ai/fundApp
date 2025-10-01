import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, User, Shield } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8 bg-gray-50">
      <div className="text-center mb-12 animate-fade-in-down">
        <Logo className="w-16 h-16 mx-auto mb-6 shadow-lg" />
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary tracking-tight">
          FundScan
        </h1>
        <p className="mt-3 text-base md:text-lg text-muted-foreground max-w-xl mx-auto">
          Effortless student payments, right at your fingertips.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="transform hover:scale-105 transition-transform duration-300 ease-in-out shadow-md hover:shadow-xl border-0">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-3 rounded-lg">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-headline">Student Mode</CardTitle>
                <CardDescription>Generate Your QR Code</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-muted-foreground">
              Create a secure, permanent QR code with your details for quick and easy payments.
            </p>
            <Button asChild className="w-full group" size="lg">
              <Link href="/student">
                Enter Student Mode
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="transform hover:scale-105 transition-transform duration-300 ease-in-out shadow-md hover:shadow-xl border-0">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-accent/10 p-3 rounded-lg">
                <Shield className="w-8 h-8 text-accent" />
              </div>
              <div>
                <CardTitle className="text-2xl font-headline">Treasurer Mode</CardTitle>
                <CardDescription>Scan & Manage Payments</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-muted-foreground">
             Scan codes, record transactions, and export data with ease. All stored securely on your device.
            </p>
            <Button asChild className="w-full group" variant="secondary" size="lg">
              <Link href="/treasurer">
                Enter Treasurer Mode
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
       <footer className="mt-16 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} FundScan. All rights reserved.</p>
      </footer>
    </main>
  );
}
