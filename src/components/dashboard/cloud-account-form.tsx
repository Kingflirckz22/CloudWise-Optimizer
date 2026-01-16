'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2, KeyRound } from 'lucide-react';

const formSchema = z.object({
  accessKeyId: z.string().min(1, 'AWS Access Key ID is required.'),
  secretAccessKey: z.string().min(1, 'AWS Secret Access Key is required.'),
});

type CloudAccountFormValues = z.infer<typeof formSchema>;

export function CloudAccountForm({ onSuccess }: { onSuccess: () => void }) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<CloudAccountFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      accessKeyId: '',
      secretAccessKey: '',
    },
  });

  function onSubmit(values: CloudAccountFormValues) {
    startTransition(() => {
      // Simulate saving credentials and verifying them.
      // In a real app, this would be a secure server-side call.
      console.log('Simulating credential verification with:', values);
      setTimeout(() => {
        toast({
          title: 'Success!',
          description: 'Your AWS account has been connected.',
        });
        onSuccess();
      }, 1000);
    });
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="w-6 h-6" />
          Connect your AWS Account
        </CardTitle>
        <CardDescription>
          Enter your AWS credentials to allow CloudWise Optimizer to scan for savings. Your credentials will be handled securely.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="accessKeyId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>AWS Access Key ID</FormLabel>
                  <FormControl>
                    <Input placeholder="AKIA..." {...field} />
                  </FormControl>
                  <FormDescription>
                    Your public AWS access key.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="secretAccessKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>AWS Secret Access Key</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••••••••••" {...field} />
                  </FormControl>
                  <FormDescription>
                    Your secret AWS access key. It will be encrypted.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Connect Account
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
