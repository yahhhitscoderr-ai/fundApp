
"use client";

import { useState, useRef, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Student } from '@/types';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, QrCode, User, Save, Edit, Download } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PageHeader } from '@/components/page-header';

const studentSchema = z.object({
  name: z.string().min(1, { message: 'Full name is required.' }),
  id: z.string().min(1, { message: 'Student ID is required.' }),
});

export default function StudentPage() {
  const [studentInfo, setStudentInfo] = useLocalStorage<Student | null>('student-info', null);
  const [isEditing, setIsEditing] = useState(true);
  const [isQrDialogOpen, setIsQrDialogOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const qrImageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setIsClient(true);
    if (studentInfo) {
      setIsEditing(false);
    } else {
      setIsEditing(true);
    }
  }, [studentInfo]);

  const form = useForm<z.infer<typeof studentSchema>>({
    resolver: zodResolver(studentSchema),
    defaultValues: studentInfo || { name: '', id: '' },
  });

  // Sync form with studentInfo from localStorage
  useEffect(() => {
    if (studentInfo) {
      form.reset(studentInfo);
    }
  }, [studentInfo, form]);

  const onSubmit: SubmitHandler<z.infer<typeof studentSchema>> = (data) => {
    setStudentInfo(data);
    setIsEditing(false);
  };
  
  const qrData = studentInfo ? encodeURIComponent(JSON.stringify({ name: studentInfo.name, id: studentInfo.id })) : '';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${qrData}&qzone=1&margin=0`;

  const handleDownload = async () => {
    if (!qrUrl) return;
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeName = studentInfo?.name.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'student';
      link.setAttribute('download', `fundscan_qr_${safeName}.png`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download QR code", error);
    }
  };

  if (!isClient) {
    // Render a loading state or null on the server to avoid hydration mismatch
    return null; 
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
       <main className="flex-1 flex flex-col items-center justify-start p-4 w-full">
        <div className="w-full max-w-md">
          <div className="flex items-center mb-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ArrowLeft />
                <span className="sr-only">Back to home</span>
              </Link>
            </Button>
          </div>
          <PageHeader
            title="Student Mode"
            description="Manage your student information and generate your payment QR code."
          />

          <Card className="mt-8 text-left">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-6 h-6" /> Your Information
                  </CardTitle>
                  <CardDescription>
                    This information is saved locally on your device.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Juan Dela Cruz" {...field} disabled={!isEditing} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student ID</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 2024-12345" {...field} disabled={!isEditing} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                  {isEditing ? (
                    <Button type="submit">
                      <Save className="mr-2 h-4 w-4" /> Save
                    </Button>
                  ) : (
                    <Button type="button" variant="outline" onClick={() => setIsEditing(true)}>
                      <Edit className="mr-2 h-4 w-4" /> Edit
                    </Button>
                  )}
                </CardFooter>
              </form>
            </Form>
          </Card>

          {studentInfo && !isEditing && (
            <div className="mt-6 w-full">
              <Dialog open={isQrDialogOpen} onOpenChange={setIsQrDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full text-lg h-14">
                    <QrCode className="mr-2 h-6 w-6" /> Show QR Code
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md p-4">
                    <div className="p-6 text-center bg-gray-50 rounded-2xl">
                        <DialogHeader className="mb-4">
                            <DialogTitle className="text-2xl font-bold">Your Payment QR Code</DialogTitle>
                            <DialogDescription className="text-base">
                            Let the treasurer scan this code to record your payment.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="mt-4 flex justify-center p-4 bg-white rounded-xl shadow-md">
                            {qrUrl && <Image ref={qrImageRef} src={qrUrl} alt="Student QR Code" width={220} height={220} crossOrigin="anonymous" />}
                        </div>
                        <div className="text-center mt-6">
                            <p className="font-bold text-xl">{studentInfo.name}</p>
                            <p className="text-md text-muted-foreground">{studentInfo.id}</p>
                        </div>
                    </div>
                    <div className="mt-4">
                        <Button onClick={handleDownload} className="w-full h-14 text-lg bg-blue-600 hover:bg-blue-700 text-white">
                        <Download className="mr-2 h-6 w-6" /> Download QR
                        </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

