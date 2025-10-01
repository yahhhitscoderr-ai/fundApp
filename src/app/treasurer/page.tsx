
"use client";

import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScanLine, History, ArrowRight, BookUser } from 'lucide-react';
import { useTreasurer } from './treasurer-provider';
import { PageHeader } from '@/components/page-header';

export default function TreasurerPage() {
  const { treasurerInfo } = useTreasurer();

  if (!treasurerInfo) {
    return (
        <div className="flex items-center justify-center h-full">
            <p>Loading...</p>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome, ${treasurerInfo.name}!`}
        description="You can scan student QR codes or view the transaction history."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="flex flex-col justify-between hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-accent">
              <ScanLine className="w-7 h-7" />
              Scan & Record Payment
            </CardTitle>
            <CardDescription>
              Use your device's camera to scan a student's QR code and record their payment instantly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full bg-accent hover:bg-accent/90" size="lg">
              <Link href="/treasurer/scan">
                Start Scanning <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="flex flex-col justify-between hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <History className="w-7 h-7" />
              View Transaction History
            </CardTitle>
            <CardDescription>
              Browse all recorded payments, filter by date, and export the data for your records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="secondary" size="lg">
              <Link href="/treasurer/history">
                View History <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
         <Card className="flex flex-col justify-between hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <BookUser className="w-7 h-7" />
              View Last Record
            </CardTitle>
            <CardDescription>
              See the details of the last successfully scanned and recorded payment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" variant="secondary" size="lg">
              <Link href="/treasurer/records">
                View Record <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
