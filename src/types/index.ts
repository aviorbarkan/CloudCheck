export interface AWSNetworkConfig {
  vpcId?: string;
  subnets?: any[];
  securityGroups?: any[];
  routeTables?: any[];
  internetGateways?: any[];
  natGateways?: any[];
  networkAcls?: any[];
  // Additional AWS EC2/Network configurations can be added here
}

export interface AnalysisResult {
  misconfigurations: string[];
  suggestions: string[];
  securityScore: number; // 0-100
  summary: string;
}
