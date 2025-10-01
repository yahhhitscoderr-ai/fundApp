
"use client";

import { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Transaction } from '@/types';
import { format } from 'date-fns';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableRow, TableHead, TableHeader } from '@/components/ui/table';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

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

  const exportToCSV = () => {
    if (!lastTransaction) return;

    const headers = ['Student Name', 'Student ID', 'Amount', 'Date', 'Time', 'Recorded By'];
    const row = [
      `"${lastTransaction.studentName}"`,
      `"${lastTransaction.studentId}"`,
      Number(lastTransaction.amount || 0).toFixed(2),
      format(new Date(lastTransaction.date), 'yyyy-MM-dd'),
      format(new Date(lastTransaction.date), 'HH:mm:ss'),
      `"${lastTransaction.treasurerName}"`
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), row.join(',')].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const fileName = `fundscan_record_${lastTransaction.studentId}_${format(new Date(lastTransaction.date), 'yyyyMMdd')}.csv`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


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
     <div className="space-y-8">
        <PageHeader
            title="Last Transaction Details"
            description="Showing the most recently recorded payment."
        >
            <Button onClick={exportToCSV} disabled={!lastTransaction} variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export CSV
            </Button>
        </PageHeader>
        <div className="border rounded-lg overflow-x-auto">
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
    </div>
  );
}
