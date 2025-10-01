
"use client";

import { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Transaction } from '@/types';
import { format } from 'date-fns';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from '@/components/ui/table';

export function RecordsClient() {
  const [transactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    if (transactions && transactions.length > 0) {
      const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setLastTransaction(sorted[0]);
    } else {
      setLastTransaction(null);
    }
  }, [transactions]);

  if (!lastTransaction) {
    return (
      <Alert>
        <AlertDescription>
          No payment has been recorded yet. Once you scan a QR code on the 'Scan' page, the latest record will appear here.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>
          Last Transaction Details
        </CardTitle>
        <CardDescription>
          Showing the most recently recorded payment.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student Name</TableHead>
              <TableHead>Student ID</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Recorded By</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium">{lastTransaction.studentName}</TableCell>
              <TableCell>{lastTransaction.studentId}</TableCell>
              <TableCell className="text-right font-semibold text-primary">₱{Number(lastTransaction.amount || 0).toFixed(2)}</TableCell>
              <TableCell>{format(new Date(lastTransaction.date), 'MMMM d, yyyy')}</TableCell>
              <TableCell>{format(new Date(lastTransaction.date), 'h:mm:ss a')}</TableCell>
              <TableCell>{lastTransaction.treasurerName}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        </div>
      </CardContent>
    </Card>
  );
}
