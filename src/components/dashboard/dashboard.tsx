import { getLatestScan } from '@/lib/actions';
import { DashboardClient } from './dashboard-client';

export async function Dashboard() {
  const initialScan = await getLatestScan();
  return <DashboardClient initialScan={initialScan} />;
}
