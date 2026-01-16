'use server';

import { revalidatePath } from 'next/cache';
import type { Scan, Finding, AwsCredentials } from './types';
import { EC2Client, DescribeVolumesCommand, DescribeAddressesCommand, DescribeInstancesCommand } from '@aws-sdk/client-ec2';
import { LambdaClient, ListFunctionsCommand } from '@aws-sdk/client-lambda';
import { APIGatewayClient, GetRestApisCommand, GetStagesCommand } from '@aws-sdk/client-api-gateway';
import { 
  ElasticLoadBalancingV2Client, 
  DescribeLoadBalancersCommand, 
  DescribeTargetGroupsCommand, 
  DescribeTargetHealthCommand 
} from '@aws-sdk/client-elastic-load-balancing-v2';
import { CloudWatchClient, GetMetricStatisticsCommand } from '@aws-sdk/client-cloudwatch';

// In a real app, this would be in a database.
let scanData: Scan = {
  id: 'scan_initial_idle',
  timestamp: new Date().toISOString(),
  total_savings: 0,
  status: 'idle',
  findings: [],
};

async function performAwsScan(credentials: AwsCredentials) {
  const regions = ['us-east-1', 'us-east-2', 'us-west-1', 'us-west-2', 'eu-west-1', 'eu-central-1', 'ap-southeast-2'];
  const allFindings: Finding[] = [];
  
  try {
    for (const region of regions) {
      try {
        const ec2Client = new EC2Client({
          region,
          credentials,
        });
        const lambdaClient = new LambdaClient({
          region,
          credentials,
        });
        const apiGatewayClient = new APIGatewayClient({
            region,
            credentials,
        });
        const elbClient = new ElasticLoadBalancingV2Client({
            region,
            credentials
        });
        const cloudWatchClient = new CloudWatchClient({
            region,
            credentials
        });


        // Scan for unattached EBS volumes
        const { Volumes } = await ec2Client.send(new DescribeVolumesCommand({}));

        if (Volumes) {
          const oneDayAgo = new Date();
          oneDayAgo.setDate(oneDayAgo.getDate() - 1);

          for (const volume of Volumes) {
            if (volume.State === 'available' && volume.CreateTime && new Date(volume.CreateTime) < oneDayAgo) {
              // Simplified cost calculation for gp2 volumes ($0.10 per GB-month)
              const waste = (volume.Size || 0) * 0.10; 
              if (waste > 0) {
                allFindings.push({
                  id: `finding_ebs_${volume.VolumeId}`,
                  resource_id: volume.VolumeId!,
                  service: 'EBS',
                  region: region,
                  estimated_waste: parseFloat(waste.toFixed(2)),
                  recommendation: 'Delete unattached volume.',
                });
              }
            } else if (volume.State === 'available') {
                console.log(`Skipping recently created EBS volume ${volume.VolumeId}.`);
            }
          }
        }

        // Scan for unassociated Elastic IPs
        const { Addresses } = await ec2Client.send(new DescribeAddressesCommand({}));

        if (Addresses) {
          for (const address of Addresses) {
            if (!address.InstanceId && !address.NetworkInterfaceId && address.PublicIp) {
              // Cost for unassociated EIP is approx $0.005/hr -> ~$3.65/month
              const waste = 3.65;
              allFindings.push({
                id: `finding_eip_${address.AllocationId || address.PublicIp}`,
                resource_id: address.PublicIp,
                service: 'EIP',
                region: region,
                estimated_waste: waste,
                recommendation: 'Release unassociated Elastic IP.',
              });
            }
          }
        }
        
        // Scan for idle EC2 instances
        try {
          let nextTokenEc2: string | undefined = undefined;
          do {
            const { Reservations, NextToken } = await ec2Client.send(new DescribeInstancesCommand({
              Filters: [{ Name: 'instance-state-name', Values: ['running'] }],
              NextToken: nextTokenEc2,
            }));

            if (Reservations) {
              for (const reservation of Reservations) {
                for (const instance of reservation.Instances || []) {
                  if (!instance.InstanceId) continue;
                  
                  const sevenDaysAgo = new Date();
                  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

                  const stats = await cloudWatchClient.send(new GetMetricStatisticsCommand({
                    Namespace: 'AWS/EC2',
                    MetricName: 'CPUUtilization',
                    Dimensions: [{ Name: 'InstanceId', Value: instance.InstanceId }],
                    StartTime: sevenDaysAgo,
                    EndTime: new Date(),
                    Period: 3600, // Hourly stats over 7 days
                    Statistics: ['Average'],
                  }));
                  
                  if (stats.Datapoints && stats.Datapoints.length > 0) {
                      const avgCpu = stats.Datapoints.reduce((acc, dp) => acc + (dp.Average ?? 0), 0) / stats.Datapoints.length;
                      
                      if (avgCpu < 5) {
                         allFindings.push({
                           id: `finding_ec2_${instance.InstanceId}`,
                           resource_id: instance.InstanceId,
                           service: 'EC2',
                           region: region,
                           estimated_waste: 0, // EC2 pricing is complex, recommend manual review.
                           recommendation: `Instance has an average CPU utilization of ${avgCpu.toFixed(2)}% over the last 7 days. Review for downsizing or termination.`,
                         });
                      }
                  } else {
                      console.log(`No CPU utilization metrics found for instance ${instance.InstanceId} in region ${region}.`);
                  }
                }
              }
            }
            nextTokenEc2 = NextToken;
          } while (nextTokenEc2);
        } catch(error) {
            console.warn(`Could not scan EC2 instances in region ${region}.`, error);
        }


        // Scan for idle Load Balancers (ALB/NLB)
        try {
            const { LoadBalancers } = await elbClient.send(new DescribeLoadBalancersCommand({}));
            if (LoadBalancers) {
                for (const lb of LoadBalancers) {
                    const { TargetGroups } = await elbClient.send(new DescribeTargetGroupsCommand({ LoadBalancerArn: lb.LoadBalancerArn }));
                    
                    let totalTargets = 0;
                    if (TargetGroups) {
                        for (const tg of TargetGroups) {
                            const { TargetHealthDescriptions } = await elbClient.send(new DescribeTargetHealthCommand({ TargetGroupArn: tg.TargetGroupArn }));
                            if (TargetHealthDescriptions) {
                                totalTargets += TargetHealthDescriptions.length;
                            }
                        }
                    }

                    if (totalTargets === 0) {
                        // Approximate cost for an idle ALB is ~$16.42/month
                        const waste = 16.42;
                        allFindings.push({
                            id: `finding_elb_${lb.LoadBalancerName}_${region}`,
                            resource_id: lb.LoadBalancerName!,
                            service: 'ELB',
                            region,
                            estimated_waste: waste,
                            recommendation: 'Load Balancer has no registered targets. Consider deleting if unused.',
                        });
                    }
                }
            }
        } catch (error) {
            console.warn(`Could not scan ELBv2 in region ${region}.`, error);
        }

        // Scan for unused Lambda functions (not updated in 180 days)
        try {
            const { Functions } = await lambdaClient.send(new ListFunctionsCommand({}));
            if (Functions) {
                const sixMonthsAgo = new Date();
                sixMonthsAgo.setDate(sixMonthsAgo.getDate() - 180);
                for (const func of Functions) {
                    if (func.LastModified && new Date(func.LastModified) < sixMonthsAgo) {
                        allFindings.push({
                            id: `finding_lambda_${func.FunctionName}_${region}`,
                            resource_id: func.FunctionName!,
                            service: 'Lambda',
                            region,
                            estimated_waste: 0,
                            recommendation: 'Function not updated in over 6 months. Review for deletion.',
                        });
                    }
                }
            }
        } catch (error) {
            console.warn(`Could not scan Lambda in region ${region}.`, error);
        }

        // Scan for undeployed API Gateways
        try {
            const { items: apiGateways } = await apiGatewayClient.send(new GetRestApisCommand({}));
            if (apiGateways) {
                for (const api of apiGateways) {
                    try {
                        const { item: stages } = await apiGatewayClient.send(new GetStagesCommand({ restApiId: api.id }));
                        if (!stages || stages.length === 0) {
                            allFindings.push({
                                id: `finding_apigw_${api.id}`,
                                resource_id: api.name || api.id!,
                                service: 'API Gateway',
                                region,
                                estimated_waste: 0,
                                recommendation: 'API has no deployment stages. Consider deleting if unused.',
                            });
                        }
                    } catch(stageError){
                        console.warn(`Could not get stages for API ${api.id} in region ${region}.`, stageError);
                    }
                }
            }
        } catch (error) {
            console.warn(`Could not scan API Gateway in region ${region}.`, error);
        }
        
      } catch (error) {
        console.warn(`Could not scan region ${region}. Please check permissions. Error:`, error);
        // Don't fail the whole scan, just skip this region
      }
    }
    
    const totalSavings = allFindings.reduce((acc, f) => acc + f.estimated_waste, 0);
    scanData = {
      id: `scan_${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'completed',
      findings: allFindings,
      total_savings: parseFloat(totalSavings.toFixed(2)),
    };

  } catch (error) {
    console.error("AWS Scan Failed:", error);
    scanData = {
      ...scanData,
      status: 'failed',
      id: `scan_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
  }
  revalidatePath('/');
}

export async function getLatestScan(): Promise<Scan> {
  return scanData;
}

export async function triggerScan(credentials: AwsCredentials): Promise<{ success: boolean; message: string }> {
  if (scanData.status === 'in-progress') {
    return { success: false, message: 'A scan is already in progress.' };
  }

  scanData = {
    ...scanData,
    status: 'in-progress',
    findings: [],
    total_savings: 0,
    id: `scan_${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  revalidatePath('/');
  
  // Don't await this so the UI can update immediately
  performAwsScan(credentials);
  
  return { success: true, message: 'Scan initiated successfully.' };
}
