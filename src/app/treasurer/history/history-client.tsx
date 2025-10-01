
"use client";

import { useState, useMemo } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Transaction } from '@/types';
import { format } from 'date-fns';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableCaption } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Download, Trash2, Filter, X } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function HistoryClient() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [filter, setFilter] = useState('');

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => 
        t.studentName.toLowerCase().includes(filter.toLowerCase()) || 
        t.studentId.includes(filter)
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filter]);
  
  const totalAmount = useMemo(() => {
    return filteredTransactions.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  }, [filteredTransactions]);

  const exportToCSV = () => {
    const headers = ['Student Name', 'Student ID', 'Amount', 'Date', 'Time', 'Treasurer'];
    const rows = filteredTransactions.map(t => [
      `"${t.studentName}"`,
      `"${t.studentId}"`,
      Number(t.amount || 0).toFixed(2),
      format(new Date(t.date), 'yyyy-MM-dd'),
      format(new Date(t.date), 'HH:mm:ss'),
      `"${t.treasurerName}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fundscan_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearRecords = () => {
    setTransactions([]);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <CardTitle>Transactions ({filteredTransactions.length})</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:flex-initial">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Filter by name or ID..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="pl-9"
              />
               {filter && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={() => setFilter('')}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
             <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button onClick={exportToCSV} disabled={transactions.length === 0} size="icon" className="sm:hidden">
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Export CSV</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Export CSV</p>
                    </TooltipContent>
                </Tooltip>
             </TooltipProvider>
            <Button onClick={exportToCSV} disabled={transactions.length === 0} className="hidden sm:inline-flex">
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" disabled={transactions.length === 0} size="icon" className="sm:hidden">
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Clear Transactions</span>
                </Button>
              </AlertDialogTrigger>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={transactions.length === 0} className="hidden sm:inline-flex">
                        <Trash2 className="mr-2 h-4 w-4" /> Clear
                    </Button>
                </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete all transaction records from this device. Consider exporting the data first.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={clearRecords}>
                    Yes, delete all records
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Student ID</TableHead>
                <TableHead className="text-right">Amount (PHP)</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Recorded By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map(t => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.studentName}</TableCell>
                    <TableCell>{t.studentId}</TableCell>
                    <TableCell className="text-right">{Number(t.amount || 0).toFixed(2)}</TableCell>
                    <TableCell>{format(new Date(t.date), "MMM d, yyyy 'at' h:mm a")}</TableCell>
                    <TableCell>{t.treasurerName}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No transactions found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {transactions.length > 0 && (
                 <TableCaption>
                    Total for filtered transactions: <strong>₱{totalAmount.toFixed(2)}</strong>
                </TableCaption>
            )}
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
