import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, User, Shield } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8">
      <div className="text-center mb-12">
        <Logo className="w-20 h-20 mx-auto mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">
          Welcome to FundScan
        </h1>
        <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          A simple and reliable way to manage student payments. Choose your role to get started.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-secondary p-3 rounded-full">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl font-headline">Student Mode</CardTitle>
                <CardDescription>Generate your payment QR code.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-muted-foreground">
              Enter your details once and generate a unique QR code for the treasurer to scan. It's fast, secure, and simple.
            </p>
            <Button asChild className="w-full" size="lg">
              <Link href="/student">
                Go to Student Mode <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-secondary p-3 rounded-full">
                <Shield className="w-8 h-8 text-accent" />
              </div>
              <div>
                <CardTitle className="text-2xl font-headline">Treasurer Mode</CardTitle>
                <CardDescription>Scan, record, and manage payments.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-muted-foreground">
              Scan student QR codes to record payments, view transaction history, and export records. All data is stored securely on your device.
            </p>
            <Button asChild className="w-full" variant="outline" size="lg">
              <Link href="/treasurer">
                Go to Treasurer Mode <ArrowRight className="ml-2 h-5 w-5" />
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
