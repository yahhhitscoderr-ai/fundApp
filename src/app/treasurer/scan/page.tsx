"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useTreasurer } from '../treasurer-provider';
import type { Student, Transaction } from '@/types';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScanSearch, UserCheck, Receipt, Save, XCircle, Info, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const scanSchema = z.object({
  qrData: z.string().min(1, 'Scanned data cannot be empty.'),
});

const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
});

export default function ScanPage() {
  const { treasurerName } = useTreasurer();
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [scannedStudent, setScannedStudent] = useState<Student | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const { toast } = useToast();

  const scanForm = useForm<z.infer<typeof scanSchema>>({
    resolver: zodResolver(scanSchema),
    defaultValues: { qrData: '' },
  });

  const paymentForm = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
  });

  const handleScan: (data: z.infer<typeof scanSchema>) => void = (data) => {
    setScanError(null);
    setScannedStudent(null);
    try {
      const student = JSON.parse(data.qrData) as Student;
      if (student && student.name && student.id) {
        setScannedStudent(student);
      } else {
        throw new Error('Invalid QR code format.');
      }
    } catch (error) {
      setScanError('Invalid or corrupted QR code data. Please ask the student to regenerate their code.');
    }
  };
  
  const handleRecordPayment = (data: z.infer<typeof paymentSchema>) => {
    if (!scannedStudent || !treasurerName) return;

    const newTransaction: Transaction = {
      id: new Date().toISOString() + Math.random(),
      studentId: scannedStudent.id,
      studentName: scannedStudent.name,
      amount: data.amount,
      date: new Date().toISOString(),
      treasurerName: treasurerName,
    };

    setTransactions([...transactions, newTransaction]);
    toast({
        title: "Payment Recorded",
        description: `Successfully recorded payment of ₱${data.amount.toFixed(2)} for ${scannedStudent.name}.`,
        variant: "default",
    });

    resetFlow();
  };

  const resetFlow = () => {
    setScannedStudent(null);
    setScanError(null);
    scanForm.reset({ qrData: '' });
    paymentForm.reset({ amount: undefined });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Scan & Record Payment"
        description="Scan a student's QR code to begin the payment process."
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-accent">
              <ScanSearch /> Step 1: Scan Student QR
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...scanForm}>
              <form onSubmit={scanForm.handleSubmit(handleScan)} className="space-y-4">
                 <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Simulated Scanner</AlertTitle>
                    <AlertDescription>
                      This is a placeholder for a camera scanner. Please paste the student's QR code data into the field below to simulate a scan.
                    </AlertDescription>
                </Alert>
                <FormField
                  control={scanForm.control}
                  name="qrData"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>QR Code Data</FormLabel>
                      <FormControl>
                        <Input placeholder='Paste data here, e.g., {"name":"John Doe","id":"123"}' {...field} disabled={!!scannedStudent} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={!!scannedStudent}>
                  <ScanSearch className="mr-2 h-4 w-4" /> Simulate Scan
                </Button>
                {scanError && (
                  <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertTitle>Scan Error</AlertTitle>
                    <AlertDescription>{scanError}</AlertDescription>
                  </Alert>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className={!scannedStudent ? 'opacity-50 pointer-events-none' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt /> Step 2: Record Payment
            </CardTitle>
          </CardHeader>
          <CardContent>
            {scannedStudent && (
              <>
                <Alert variant="default" className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 mb-4">
                  <UserCheck className="h-4 w-4 text-green-600" />
                  <AlertTitle className="text-green-700 dark:text-green-400">Student Found</AlertTitle>
                  <AlertDescription>
                    <span className="font-semibold">{scannedStudent.name}</span> (ID: {scannedStudent.id})
                  </AlertDescription>
                </Alert>
                <Form {...paymentForm}>
                  <form onSubmit={paymentForm.handleSubmit(handleRecordPayment)} className="space-y-4">
                    <FormField
                      control={paymentForm.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Amount (in Pesos)</FormLabel>
                          <FormControl>
                            <div className="relative">
                               <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">₱</span>
                               <Input type="number" step="0.01" placeholder="e.g., 250.00" {...field} className="pl-7" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1">
                        <Save className="mr-2 h-4 w-4" /> Record Payment
                      </Button>
                      <Button type="button" variant="outline" onClick={resetFlow}>
                        <XCircle className="mr-2 h-4 w-4" /> Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
