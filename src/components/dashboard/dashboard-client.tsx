'use client';

import { useState, useEffect, useTransition } from 'react';
import { triggerScan, getLatestScan } from '@/lib/actions';
import type { Scan } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ScanSummary } from './scan-summary';
import { FindingsTable } from './findings-table';
import { Loader2, Search, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CloudAccountForm } from './cloud-account-form';

export function DashboardClient({ initialScan }: { initialScan: Scan }) {
  const [scan, setScan] = useState<Scan>(initialScan);
  const [isScanning, startScanTransition] = useTransition();
  const [isConfigured, setIsConfigured] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setScan(initialScan);
  }, [initialScan]);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isConfigured && scan.status === 'in-progress') {
      interval = setInterval(async () => {
        const latestScan = await getLatestScan();
        setScan(latestScan);
        if (latestScan.status !== 'in-progress') {
          clearInterval(interval);
          if (latestScan.status === 'completed') {
            toast({
              title: "Scan Complete",
              description: `Found ${latestScan.findings.length} potential savings.`,
            });
          }
        }
      }, 2000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [scan.status, toast, isConfigured]);

  const handleTriggerScan = () => {
    startScanTransition(async () => {
      const result = await triggerScan();
      if (result.success) {
        toast({
          title: 'Scan Started',
          description: 'Your AWS account is being scanned for savings.',
        });
        const latestScan = await getLatestScan(); // Get initial "in-progress" state
        setScan(latestScan);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: result.message,
        });
      }
    });
  };
  
  const handleAccountConnected = () => {
    setIsConfigured(true);
  };

  if (!isConfigured) {
    return <CloudAccountForm onSuccess={handleAccountConnected} />;
  }

  const isScanInProgress = isScanning || scan.status === 'in-progress';

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-headline font-bold text-foreground">Dashboard</h2>
          <p className="text-muted-foreground">Latest scan results and insights.</p>
        </div>
        <Button onClick={handleTriggerScan} disabled={isScanInProgress} size="lg">
          {isScanInProgress ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Search className="mr-2 h-4 w-4" />
          )}
          {isScanInProgress ? 'Scanning...' : 'Run New Scan'}
        </Button>
      </div>
      
      {isScanInProgress ? (
        <Card className="animate-pulse">
          <CardHeader>
            <CardTitle>Scan in Progress</CardTitle>
            <CardDescription>We're analyzing your AWS resources for cost-saving opportunities.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center h-80 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">This may take a few moments...</p>
          </CardContent>
        </Card>
      ) : scan.findings.length > 0 ? (
        <div className="space-y-8">
          <ScanSummary scan={scan} />
          <FindingsTable findings={scan.findings} />
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Clear!</CardTitle>
            <CardDescription>Congratulations, your resources look optimized.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center h-80 space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <p className="text-lg font-medium text-foreground">No immediate cost savings found.</p>
            <p className="text-muted-foreground text-center max-w-md">The last scan didn't find any unattached EBS volumes or significantly underutilized EC2 instances. Run a new scan to check again.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
