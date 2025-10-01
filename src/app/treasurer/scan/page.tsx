
"use client";

import { useState, useRef } from 'react';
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { XCircle, CheckCircle, Upload, ScanLine, ArrowRight, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Scanner } from '@yudiel/react-qr-scanner';
import QrScanner from 'qr-scanner';


const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
});

export default function ScanPage() {
  const { treasurerInfo } = useTreasurer();
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [scanError, setScanError] = useState<string | null>(null);
  const { toast } = useToast();
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const paymentForm = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { amount: undefined },
  });
  
  const processQrData = (result: string | null) => {
     if (!result) {
        handleError('Could not decode QR code from image.');
        return;
     }
     try {
      const student = JSON.parse(result) as Student;
      if (student && student.name && student.id) {
        handleRecordPayment(paymentForm.getValues(), student);
      } else {
        throw new Error('Invalid QR code format.');
      }
    } catch (error) {
      const errorMessage = 'Invalid or corrupted QR code data. Please ask the student to regenerate their code or use a valid file.';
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

    const newTransaction: Transaction = {
      id: new Date().toISOString() + Math.random(),
      studentId: student.id,
      studentName: student.name,
      amount: data.amount,
      date: new Date().toISOString(),
      treasurerName: treasurerInfo.name,
    };

    setTransactions([...transactions, newTransaction]);
    toast({
        title: "Payment Recorded",
        description: `Successfully recorded payment of ₱${data.amount.toFixed(2)} for ${student.name}.`,
        variant: "default",
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
    });

    resetFlow();
  };

  const handleSelfPayment = async () => {
    const isValid = await paymentForm.trigger("amount");
    if (!isValid || !treasurerInfo || !treasurerInfo.name) {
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

    const amount = paymentForm.getValues('amount');
    const selfAsStudent: Student = { name: treasurerInfo.name, id: treasurerInfo.id };
    
    handleRecordPayment({ amount }, selfAsStudent);
  }

  const resetFlow = () => {
    setScanError(null);
    paymentForm.reset({ amount: undefined });
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const onScannerOpen = async () => {
    const isValid = await paymentForm.trigger("amount");
    if (!isValid) return;
    setScanError(null);
    setIsScannerOpen(true);
  }

  const handleFileUploadClick = async () => {
    const isValid = await paymentForm.trigger("amount");
    if (!isValid) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }
    const file = e.target.files[0];
    setScanError(null);
    try {
      const result = await QrScanner.scanImage(file, { returnDetailedScanResult: true });
      processQrData(result.data);
    } catch (error) {
       const message = (error as any)?.message || 'Unknown error';
       if (message.includes('No QR code found')) {
        handleError('No QR code could be found in the uploaded image.');
      } else {
        handleError('Could not decode QR code. The file might be corrupted or in an unsupported format.');
      }
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Record a Payment"
        description="Enter an amount, then scan a student's QR code to record the transaction."
      />
      
      <div className="mx-auto max-w-md w-full">
         <Form {...paymentForm}>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
              <Card>
                <CardHeader>
                  <FormLabel className="text-base font-semibold">1. Enter Payment Amount</FormLabel>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={paymentForm.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-lg text-muted-foreground">₱</span>
                            <Input 
                              type="number" 
                              step="0.01" 
                              placeholder="250.00" 
                              {...field} 
                              className="pl-9 h-14 text-2xl font-bold" 
                            />
                          </div>
                        </FormControl>
                        <FormMessage className="text-red-500" />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <FormLabel className="text-base font-semibold">2. Choose Scan Method</FormLabel>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button type="button" size="lg" className="w-full h-12 text-base group" onClick={onScannerOpen}>
                    <ScanLine className="mr-3 h-6 w-6" /> Scan with Camera
                    <ArrowRight className="ml-auto h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                   <Button type="button" variant="secondary" size="lg" className="w-full h-12 text-base group" onClick={handleFileUploadClick}>
                    <Upload className="mr-3 h-6 w-6" /> Upload QR Image
                    <ArrowRight className="ml-auto h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                   <Button type="button" variant="outline" size="lg" className="w-full h-12 text-base group" onClick={handleSelfPayment}>
                    <UserPlus className="mr-3 h-6 w-6" /> Record Self-Payment
                    <ArrowRight className="ml-auto h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/png, image/jpeg, image/gif"
                        className="hidden"
                    />
                </CardContent>
              </Card>
            </form>
          </Form>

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
