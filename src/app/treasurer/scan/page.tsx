
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useTreasurer } from '../treasurer-provider';
import type { Student, Transaction } from '@/types';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { XCircle, CheckCircle, ScanLine, UserPlus, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Scanner } from '@yudiel/react-qr-scanner';
import { isSameDay } from 'date-fns';

const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
});

export default function ScanPage() {
  const { treasurerInfo } = useTreasurer();
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [scanError, setScanError] = useState<string | null>(null);
  const { toast } = useToast();
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isSelfPaymentOpen, setIsSelfPaymentOpen] = useState(false);

  const paymentForm = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { amount: '' as any },
  });
  
  const processQrData = (result: string | null) => {
     if (!result) {
        handleError('Could not decode QR code from image.');
        return;
     }
     try {
      // The amount is now encoded in the QR code
      const studentData = JSON.parse(result) as Student & { amount: number };
      if (studentData && studentData.name && studentData.id && studentData.amount) {
        handleRecordPayment({ amount: studentData.amount }, { name: studentData.name, id: studentData.id });
      } else {
        throw new Error('QR code is missing required information (name, id, or amount).');
      }
    } catch (error) {
      const errorMessage = 'Invalid or corrupted QR code data. Please ask the student to regenerate their code with an amount.';
      setScanError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Scan Error',
        description: errorMessage,
      });
      resetFlow();
    }
  }

  const handleDecode = (result: string) => {
    setIsScannerOpen(false);
    setScanError(null);
    processQrData(result);
  };
  
  const handleError = (error: Error | string) => {
    const errorMsg = typeof error === 'string' ? error : error.message;

    if (errorMsg.includes('permission denied')) {
       setScanError("Camera permission denied. Please enable camera access in your browser settings.");
       toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings to use this app.',
      });
      setIsScannerOpen(false);
     } else if (!errorMsg.toLowerCase().includes('not found')) {
        const friendlyMessage = 'An error occurred during scanning. Please try again.';
        setScanError(friendlyMessage);
        toast({
            variant: 'destructive',
            title: 'Scan Error',
            description: friendlyMessage,
        });
     }
  };
  
  const handleRecordPayment = (data: z.infer<typeof paymentSchema>, student: Student) => {
    if (!student || !treasurerInfo?.name) return;

    const today = new Date();
    const existingTransactionToday = transactions.find(t => 
      t.studentId === student.id && isSameDay(new Date(t.date), today)
    );

    if (existingTransactionToday) {
        toast({
            variant: "destructive",
            title: "Duplicate Payment Today",
            description: `${student.name} has already made a payment today.`,
            icon: <XCircle className="h-5 w-5 text-white" />,
        });
        resetFlow();
        return;
    }

    const amountAsNumber = Number(data.amount);

    const newTransaction: Transaction = {
      id: new Date().toISOString() + Math.random(),
      studentId: student.id,
      studentName: student.name,
      amount: amountAsNumber,
      date: new Date().toISOString(),
      treasurerName: treasurerInfo.name,
    };

    setTransactions([...transactions, newTransaction]);
    toast({
        title: "Payment Recorded",
        description: `Successfully recorded payment of ₱${amountAsNumber.toFixed(2)} for ${student.name}.`,
        variant: "default",
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
    });

    resetFlow();
  };

  const handleSelfPaymentSubmit = async (data: z.infer<typeof paymentSchema>) => {
    if (!treasurerInfo || !treasurerInfo.name) {
      if(!treasurerInfo?.name) {
         toast({ variant: 'destructive', title: 'Error', description: 'Treasurer name not set.' });
      }
      return;
    };
     if (!treasurerInfo.id) {
       toast({
        variant: 'destructive',
        title: 'Student ID Missing',
        description: 'Please set your Student ID in the treasurer settings to record a self-payment.',
      });
      return;
    }

    const selfAsStudent: Student = { name: treasurerInfo.name, id: treasurerInfo.id };
    
    handleRecordPayment({ amount: data.amount }, selfAsStudent);
    setIsSelfPaymentOpen(false);
  }

  const resetFlow = () => {
    setScanError(null);
    paymentForm.reset({ amount: '' as any });
  };
  
  const onScannerOpen = async () => {
    setScanError(null);
    setIsScannerOpen(true);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Record a Payment"
        description="Scan a student's QR code to record the transaction with the encoded amount."
      />
      
      <div className="mx-auto max-w-md w-full">
          <Card>
            <CardHeader>
              <CardTitle>Scan QR Code</CardTitle>
              <CardDescription>Choose a method to record a payment.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button type="button" size="lg" className="w-full h-12 text-base group" onClick={onScannerOpen}>
                <ScanLine className="mr-3 h-6 w-6" /> Scan with Camera
                <ArrowRight className="ml-auto h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
              <Dialog open={isSelfPaymentOpen} onOpenChange={setIsSelfPaymentOpen}>
                <DialogTrigger asChild>
                  <Button type="button" variant="outline" size="lg" className="w-full h-12 text-base group">
                    <UserPlus className="mr-3 h-6 w-6" /> Record Self-Payment
                    <ArrowRight className="ml-auto h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Record Self-Payment</DialogTitle>
                    <DialogDescription>Enter the amount for your own payment.</DialogDescription>
                  </DialogHeader>
                  <Form {...paymentForm}>
                    <form onSubmit={paymentForm.handleSubmit(handleSelfPaymentSubmit)} className="space-y-4 pt-4">
                      <FormField
                        control={paymentForm.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Amount</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-lg text-muted-foreground">₱</span>
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="250.00" 
                                  {...field} 
                                  className="pl-9 h-12 text-xl font-bold" 
                                />
                              </div>
                            </FormControl>
                            <FormMessage className="text-red-500" />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button type="submit">Record Payment</Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {scanError && (
            <Alert variant="destructive" className="mt-6">
              <XCircle className="h-4 w-4" />
              <AlertTitle>Scan Failed</AlertTitle>
              <AlertDescription>{scanError}</AlertDescription>
            </Alert>
          )}
      </div>
      
      <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scan Student QR Code</DialogTitle>
            <DialogDescription>
              Align the student's QR code within the frame to capture it.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 rounded-lg overflow-hidden aspect-video border">
            {isScannerOpen && (
              <Scanner
                  onDecode={(result) => handleDecode(result)}
                  onError={(err) => handleError(err)}
                  constraints={{ facingMode: 'environment' }}
                  videoStyle={{ objectFit: 'cover', width: '100%', height: '100%' }}
                  containerStyle={{ width: '100%', height: '100%', paddingTop: 0 }}
              />
            )}
          </div>
          <p className="text-sm text-center text-muted-foreground mt-2">Looking for a QR code...</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
