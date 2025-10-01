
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
import { Receipt, Camera, XCircle, CheckCircle, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Scanner } from '@yudiel/react-qr-scanner';
import QrScanner from 'qr-scanner';


const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
});

export default function ScanPage() {
  const { treasurerName } = useTreasurer();
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [scannedStudent, setScannedStudent] = useState<Student | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const { toast } = useToast();
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const paymentForm = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { amount: 0 },
  });
  
  const processQrData = (result: string | null) => {
     if (!result) {
        handleError(new Error('Could not decode QR code from image.'));
        return;
     }
     try {
      const student = JSON.parse(result) as Student;
      if (student && student.name && student.id) {
        const amount = paymentForm.getValues('amount');
        if (!amount || amount <= 0) {
          toast({
            variant: 'destructive',
            title: 'Invalid Amount',
            description: 'Please enter a valid payment amount before scanning.',
          });
          return;
        }
        handleRecordPayment({ amount }, student);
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
    setScannedStudent(null);
    processQrData(result);
  };
  
  const handleError = (error: Error | string) => {
    const errorObj = typeof error === 'string' ? new Error(error) : error;
     if (errorObj.name === 'NotAllowedError') {
       setScanError("Camera permission denied. Please enable camera access in your browser settings.");
       toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings to use this app.',
      });
      setIsScannerOpen(false);
     } else if(errorObj.name !== "NotFoundError") {
        const errorMessage = 'An error occurred while scanning: ' + (errorObj.message || 'Unknown error');
        setScanError(errorMessage);
        toast({
            variant: 'destructive',
            title: 'Scan Error',
            description: errorMessage,
        });
     }
  };
  
  const handleRecordPayment = (data: z.infer<typeof paymentSchema>, student: Student) => {
    if (!student || !treasurerName) return;

    const newTransaction: Transaction = {
      id: new Date().toISOString() + Math.random(),
      studentId: student.id,
      studentName: student.name,
      amount: data.amount,
      date: new Date().toISOString(),
      treasurerName: treasurerName,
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

  const resetFlow = () => {
    setScannedStudent(null);
    setScanError(null);
    paymentForm.reset({ amount: 0 });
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
    setScannedStudent(null);
    try {
      const result = await QrScanner.scanImage(file, { returnDetailedScanResult: false });
      processQrData(result);
    } catch (error) {
      const message = (error as Error)?.message || 'Unknown error';
      if (message.includes('No QR code found')) {
        handleError(new Error('No QR code could be found in the uploaded image.'));
      } else {
        handleError(new Error('Could not decode QR code. The file might be corrupted or in an unsupported format.'));
      }
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Scan & Record Payment"
        description="Enter the amount, then scan or upload a student's QR code to record the payment."
      />
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt /> Record Payment
          </CardTitle>
        </CardHeader>
        <CardContent>
           <Form {...paymentForm}>
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button type="button" onClick={onScannerOpen}>
                    <Camera className="mr-2 h-4 w-4" /> Scan with Camera
                  </Button>
                   <Button type="button" variant="outline" onClick={handleFileUploadClick}>
                    <Upload className="mr-2 h-4 w-4" /> Upload QR Code
                  </Button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />
                </div>
              </form>
            </Form>

            {scanError && (
              <Alert variant="destructive" className="mt-4">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{scanError}</AlertDescription>
              </Alert>
            )}
        </CardContent>
      </Card>
      
      <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scan Student QR Code</DialogTitle>
            <DialogDescription>
              Align the student's QR code within the frame.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 rounded-lg overflow-hidden aspect-video">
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
          <p className="text-sm text-center text-muted-foreground mt-2">Scanning for QR code...</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
