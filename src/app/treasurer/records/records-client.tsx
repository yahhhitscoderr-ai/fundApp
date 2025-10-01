
"use client";

import { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Transaction } from '@/types';
import { format } from 'date-fns';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { User, Tag, CircleDollarSign, Calendar, Clock } from 'lucide-react';

export function RecordsClient() {
  const [transactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    if (transactions && transactions.length > 0) {
      // Transactions are sorted by date descending when created, so the first one is the latest.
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
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <User />
          {lastTransaction.studentName}
        </CardTitle>
        <CardDescription>
          Recorded by {lastTransaction.treasurerName}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium flex items-center gap-2 text-muted-foreground"><Tag className="w-4 h-4" /> Student ID</TableCell>
              <TableCell className="text-right">{lastTransaction.studentId}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium flex items-center gap-2 text-muted-foreground"><CircleDollarSign className="w-4 h-4" /> Amount</TableCell>
              <TableCell className="text-right font-semibold text-lg text-primary">₱{Number(lastTransaction.amount || 0).toFixed(2)}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium flex items-center gap-2 text-muted-foreground"><Calendar className="w-4 h-4" /> Date</TableCell>
              <TableCell className="text-right">{format(new Date(lastTransaction.date), 'MMMM d, yyyy')}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium flex items-center gap-2 text-muted-foreground"><Clock className="w-4 h-4" /> Time</TableCell>
              <TableCell className="text-right">{format(new Date(lastTransaction.date), 'h:mm:ss a')}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
