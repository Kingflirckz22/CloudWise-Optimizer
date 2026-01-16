export type Finding = {
  id: string;
  resource_id: string;
  service: 'EBS' | 'EC2' | 'EIP' | 'Lambda' | 'API Gateway' | 'ELB' | string;
  region: string;
  estimated_waste: number;
  recommendation: string;
};

export type Scan = {
  id: string;
  timestamp: string;
  total_savings: number;
  status: 'completed' | 'in-progress' | 'failed' | 'idle';
  findings: Finding[];
};

export type AwsCredentials = {
  accessKeyId: string;
  secretAccessKey: string;
};
