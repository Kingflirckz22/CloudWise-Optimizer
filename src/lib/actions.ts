'use server';

import { revalidatePath } from 'next/cache';
import type { Scan, Finding } from './types';

// In a real app, this would be in a database.
// For this simulation, we'll use a simple in-memory object.
let scanData: Scan = {
  id: 'scan_initial',
  timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  total_savings: 175.5,
  status: 'completed',
  findings: [
    {
      id: 'finding_001',
      resource_id: 'vol-0123456789abcdef0',
      service: 'EBS',
      region: 'us-east-1',
      estimated_waste: 75.5,
      recommendation: 'Delete unattached volume.',
    },
    {
      id: 'finding_002',
      resource_id: 'i-0abcdef1234567890',
      service: 'EC2',
      region: 'us-west-2',
      estimated_waste: 50.0,
      recommendation: 'Downsize instance due to low CPU utilization.',
    },
    {
      id: 'finding_003',
      resource_id: 'vol-fedcba9876543210',
      service: 'EBS',
      region: 'eu-west-1',
      estimated_waste: 50.0,
      recommendation: 'Delete unattached volume.',
    },
  ],
};

let scanStartTime: number | null = null;
const SCAN_DURATION_MS = 5000;

export async function getLatestScan(): Promise<Scan> {
  // Simulate scan completion
  if (scanData.status === 'in-progress' && scanStartTime && (Date.now() - scanStartTime > SCAN_DURATION_MS)) {
    const newFindings: Finding[] = [
      {
        id: `finding_new_001_${Math.random()}`,
        resource_id: `vol-abc${Math.floor(Math.random() * 1000)}`,
        service: 'EBS',
        region: 'us-east-1',
        estimated_waste: Number((Math.random() * 100).toFixed(2)),
        recommendation: 'Delete unattached volume.',
      },
      {
        id: `finding_new_002_${Math.random()}`,
        resource_id: `i-def${Math.floor(Math.random() * 1000)}`,
        service: 'EC2',
        region: 'ap-southeast-2',
        estimated_waste: Number((Math.random() * 150).toFixed(2)),
        recommendation: 'Downsize instance due to low CPU utilization.',
      },
      {
        id: `finding_new_003_${Math.random()}`,
        resource_id: `vol-ghi${Math.floor(Math.random() * 1000)}`,
        service: 'EBS',
        region: 'eu-central-1',
        estimated_waste: Number((Math.random() * 50).toFixed(2)),
        recommendation: 'Delete unattached volume.',
      }
    ];
    const totalSavings = newFindings.reduce((acc, f) => acc + f.estimated_waste, 0);

    scanData = {
      id: `scan_${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'completed',
      findings: newFindings,
      total_savings: Number(totalSavings.toFixed(2)),
    };
    scanStartTime = null;
    revalidatePath('/');
  }
  return scanData;
}

export async function triggerScan(): Promise<{ success: boolean; message: string }> {
  if (scanData.status === 'in-progress') {
    return { success: false, message: 'A scan is already in progress.' };
  }

  scanData = {
    ...scanData,
    status: 'in-progress',
    findings: [],
    total_savings: 0,
  };
  scanStartTime = Date.now();
  revalidatePath('/');
  
  return { success: true, message: 'Scan initiated successfully.' };
}
