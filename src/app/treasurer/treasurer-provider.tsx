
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

const nameSchema = z.object({
  name: z.string().min(1, 'Your name is required.'),
});

type TreasurerContextType = {
  treasurerName: string | null;
  setTreasurerName: (name: string | null) => void;
};

const TreasurerContext = createContext<TreasurerContextType | undefined>(undefined);

export function TreasurerProvider({ children }: { children: ReactNode }) {
  const [treasurerName, setTreasurerName] = useLocalStorage<string | null>('treasurer-name', null);
  const [isNameDialogOpen, setIsNameDialogOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const form = useForm<z.infer<typeof nameSchema>>({
    resolver: zodResolver(nameSchema),
    defaultValues: { name: '' },
  });

  useEffect(() => {
    setIsClient(true);
    if (treasurerName === null) {
      setIsNameDialogOpen(true);
    } else {
      setIsNameDialogOpen(false);
    }
  }, [treasurerName]);

  const onSubmit = (data: z.infer<typeof nameSchema>) => {
    setTreasurerName(data.name);
    setIsNameDialogOpen(false);
    form.reset();
  };

  if (!isClient) {
    return null; // Don't render anything on the server
  }

  return (
    <TreasurerContext.Provider value={{ treasurerName, setTreasurerName }}>
      {children}
      <Dialog open={isNameDialogOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()} showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Welcome, Treasurer!</DialogTitle>
            <DialogDescription>
              Please enter your name to continue. This will be saved on your device and associated with all payments you record.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Maria Clara" {...field} />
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
