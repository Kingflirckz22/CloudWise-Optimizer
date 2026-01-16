import type { Scan } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, AlertTriangle, CheckCircle, Clock, Loader2, AlertCircle as AlertIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export function ScanSummary({ scan }: { scan: Scan }) {
  const totalSavings = scan.total_savings.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  const lastScanDate = scan.status !== 'in-progress' ? format(new Date(scan.timestamp), "MMMM d, yyyy 'at' h:mm a") : 'N/A';

  const StatusIcon = () => {
    switch(scan.status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-primary" />;
      case 'in-progress':
        return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
      case 'failed':
        return <AlertIcon className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  }

  const statusTextColor = () => {
    switch(scan.status) {
      case 'completed':
        return 'text-primary';
      case 'in-progress':
        return 'text-primary';
      case 'failed':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Potential Monthly Savings</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">{totalSavings}</div>
          <p className="text-xs text-muted-foreground">across {scan.findings.length} resources</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Findings</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{scan.findings.length}</div>
          <p className="text-xs text-muted-foreground">issues identified</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Last Scan Status</CardTitle>
          <StatusIcon />
        </CardHeader>
        <CardContent>
          <div className={cn("text-2xl font-bold capitalize", statusTextColor())}>{scan.status}</div>
          <p className="text-xs text-muted-foreground">as of latest run</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Last Scan Time</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-lg font-bold">{lastScanDate === 'N/A' ? 'N/A' : lastScanDate.split(' at ')[0]}</div>
          <p className="text-xs text-muted-foreground">{lastScanDate === 'N/A' ? 'Scan in progress...' : `at ${lastScanDate.split(' at ')[1]}`}</p>
        </CardContent>
      </Card>
    </div>
  );
}
