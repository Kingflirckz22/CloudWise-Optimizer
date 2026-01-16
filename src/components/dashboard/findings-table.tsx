import type { Finding } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HardDrive, Server, Globe, FunctionSquare, Webhook, Network } from 'lucide-react';

function ServiceIcon({ service }: { service: string }) {
  switch (service.toUpperCase()) {
    case 'EBS':
      return <HardDrive className="h-4 w-4 mr-2 text-muted-foreground" />;
    case 'EC2':
      return <Server className="h-4 w-4 mr-2 text-muted-foreground" />;
    case 'EIP':
      return <Globe className="h-4 w-4 mr-2 text-muted-foreground" />;
    case 'ELB':
      return <Network className="h-4 w-4 mr-2 text-muted-foreground" />;
    case 'LAMBDA':
      return <FunctionSquare className="h-4 w-4 mr-2 text-muted-foreground" />;
    case 'API GATEWAY':
      return <Webhook className="h-4 w-4 mr-2 text-muted-foreground" />;
    default:
      return null;
  }
}

export function FindingsTable({ findings }: { findings: Finding[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Detailed Findings</CardTitle>
        <CardDescription>
          A breakdown of all potential cost savings identified in the last scan.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[150px]">Service</TableHead>
                <TableHead>Resource ID</TableHead>
                <TableHead className="w-[120px]">Region</TableHead>
                <TableHead>Recommendation</TableHead>
                <TableHead className="text-right w-[200px]">Est. Monthly Waste</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {findings.map((finding) => (
                <TableRow key={finding.id}>
                  <TableCell>
                    <div className="flex items-center font-medium">
                      <ServiceIcon service={finding.service} />
                      <span>{finding.service}</span>
                    </div>

                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-mono text-sm">
                      {finding.resource_id}
                    </Badge>
                  </TableCell>
                  <TableCell>{finding.region}</TableCell>
                  <TableCell className="text-muted-foreground">{finding.recommendation}</TableCell>
                  <TableCell className="text-right font-semibold text-primary">
                    {finding.estimated_waste.toLocaleString('en-US', {
                      style: 'currency',
                      currency: 'USD',
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
