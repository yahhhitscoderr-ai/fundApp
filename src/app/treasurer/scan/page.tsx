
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

type ScannedData = Student & { amount: number };

export default function ScanPage() {
  const { treasurerInfo } = useTreasurer();
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [scanError, setScanError] = useState<string | null>(null);
  const { toast } = useToast();
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isSelfPaymentOpen, setIsSelfPaymentOpen] = useState(false);
  const [scannedData, setScannedData] = useState<ScannedData | null>(null);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);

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
      const studentData = JSON.parse(result) as ScannedData;
      if (studentData && studentData.name && studentData.id && studentData.amount) {
        setScannedData(studentData);
        setIsConfirmationOpen(true);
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
  
  const handleRecordPayment = () => {
    if (!scannedData || !treasurerInfo?.name) return;

    const student = { name: scannedData.name, id: scannedData.id };
    const data = { amount: scannedData.amount };

    const today = new Date();
    const existingTransactionToday = transactions.find(t => 
      t.studentId === student.id && isSameDay(new Date(t.date), today)
    );

    if (existingTransactionToday) {
        toast({
            variant: "destructive",
            title: "Duplicate Payment Today",
            description: `${student.name} has already made a payment today.`,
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

  const handleConfirmPayment = () => {
    handleRecordPayment();
  }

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

    const selfAsStudent: ScannedData = { name: treasurerInfo.name, id: treasurerInfo.id, amount: data.amount };
    setScannedData(selfAsStudent);
    // For self-payment, we can directly record it, but for consistency let's show the confirmation too.
    setIsConfirmationOpen(true);
    setIsSelfPaymentOpen(false);
  }

  const resetFlow = () => {
    setScanError(null);
    setScannedData(null);
    setIsConfirmationOpen(false);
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
                        <Button type="submit">Continue</Button>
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

      <Dialog open={isConfirmationOpen} onOpenChange={(open) => { if (!open) resetFlow(); else setIsConfirmationOpen(true);}}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
            <DialogDescription>
              Please review the payment details below before recording the transaction.
            </DialogDescription>
          </DialogHeader>
          {scannedData && (
            <div className="mt-4 space-y-4">
               <div className="flex flex-col space-y-1 text-center bg-muted/50 p-4 rounded-md">
                 <span className="text-3xl font-bold text-primary">₱{scannedData.amount.toFixed(2)}</span>
                 <span className="font-semibold text-lg">{scannedData.name}</span>
                 <span className="text-sm text-muted-foreground">{scannedData.id}</span>
              </div>
               <p className="text-sm text-muted-foreground">
                This payment will be recorded by <span className="font-medium">{treasurerInfo?.name}</span>.
              </p>
            </div>
          )}
          <DialogFooter className="mt-4">
             <Button variant="ghost" onClick={resetFlow}>Cancel</Button>
            <Button onClick={handleConfirmPayment}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Confirm Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
