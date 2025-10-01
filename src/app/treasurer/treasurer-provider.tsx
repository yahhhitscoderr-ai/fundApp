
"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Save } from 'lucide-react';

const treasurerInfoSchema = z.object({
  name: z.string().min(1, 'Your name is required.'),
  id: z.string().optional(),
});

type TreasurerInfo = z.infer<typeof treasurerInfoSchema>;

type TreasurerContextType = {
  treasurerInfo: TreasurerInfo | null;
  setTreasurerInfo: (info: TreasurerInfo | null) => void;
};

const TreasurerContext = createContext<TreasurerContextType | undefined>(undefined);

export function TreasurerProvider({ children }: { children: ReactNode }) {
  const [treasurerInfo, setTreasurerInfo] = useLocalStorage<TreasurerInfo | null>('treasurer-info', null);
  const [isNameDialogOpen, setIsNameDialogOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const form = useForm<TreasurerInfo>({
    resolver: zodResolver(treasurerInfoSchema),
    defaultValues: { name: '', id: '' },
  });

  useEffect(() => {
    setIsClient(true);
    if (treasurerInfo === null) {
      setIsNameDialogOpen(true);
    } else {
      setIsNameDialogOpen(false);
    }
  }, [treasurerInfo]);

  const handleLogout = () => {
    setTreasurerInfo(null);
  };
  
  const onSubmit = (data: TreasurerInfo) => {
    setTreasurerInfo(data);
    setIsNameDialogOpen(false);
    form.reset();
  };

  if (!isClient) {
    return null; // Don't render anything on the server
  }
  
  const contextValue = {
    treasurerInfo,
    setTreasurerInfo: (info: TreasurerInfo | null) => {
        if(info === null) {
            handleLogout();
        } else {
            setTreasurerInfo(info);
        }
    }
  };

  return (
    <TreasurerContext.Provider value={contextValue}>
      {children}
      <Dialog open={isNameDialogOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()} showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Welcome, Treasurer!</DialogTitle>
            <DialogDescription>
              Please enter your details. This will be saved on your device and associated with all payments you record.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Maria Clara" {...field} />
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
                    <FormLabel>Your Student ID (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 2024-12345" {...field} />
                    </FormControl>
                     <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" /> Save and Continue
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </TreasurerContext.Provider>
  );
}

export function useTreasurer() {
  const context = useContext(TreasurerContext);
  if (context === undefined) {
    throw new Error('useTreasurer must be used within a TreasurerProvider');
  }
  return context;
}
