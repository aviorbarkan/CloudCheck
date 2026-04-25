import { EC2Client, DescribeVpcsCommand, DescribeSubnetsCommand } from "@aws-sdk/client-ec2";
import { ClaudeAgent } from "./agents/ClaudeAgent";
import { GeminiAgent } from "./agents/GeminiAgent";
import { AWSNetworkConfig } from "./types";

async function fetchAWSConfig(): Promise<AWSNetworkConfig> {
  // This is a placeholder for actual AWS data fetching
  // Ensure you have valid AWS credentials configured (e.g., via AWS CLI or environment variables)
  const client = new EC2Client({ region: "us-east-1" });
  
  try {
    const vpcsResponse = await client.send(new DescribeVpcsCommand({}));
    const subnetsResponse = await client.send(new DescribeSubnetsCommand({}));
    
    return {
      vpcId: vpcsResponse.Vpcs?.[0]?.VpcId,
      subnets: subnetsResponse.Subnets,
      // Expand this to fetch Security Groups, Route Tables, etc.
    };
  } catch (error) {
    console.error("Error fetching AWS config. Proceeding with mock data.", error);
    
    // Return mock data if AWS credentials are not set up
    return {
      vpcId: "vpc-mock12345",
      subnets: [
        { SubnetId: "subnet-public1", CidrBlock: "10.0.1.0/24", MapPublicIpOnLaunch: true },
        { SubnetId: "subnet-private1", CidrBlock: "10.0.2.0/24", MapPublicIpOnLaunch: false }
      ],
      securityGroups: [
        {
          GroupId: "sg-mock1",
          IpPermissions: [
             { IpProtocol: "tcp", FromPort: 22, ToPort: 22, IpRanges: [{ CidrIp: "0.0.0.0/0" }] }
          ]
        }
      ]
    };
  }
}

async function main() {
  console.log("Starting CloudCheck analysis...");
  
  const awsConfig = await fetchAWSConfig();
  console.log("Fetched AWS Configuration (Summary):", Object.keys(awsConfig));

  // Initialize agents (Ensure API keys are set in the environment)
  const claudeAgent = new ClaudeAgent();
  const geminiAgent = new GeminiAgent();

  try {
    console.log("\n--- Analyzing with Claude ---");
    const claudeResult = await claudeAgent.analyzeNetwork(awsConfig);
    console.log(JSON.stringify(claudeResult, null, 2));
  } catch (error) {
    console.log("Claude analysis failed or skipped (check ANTHROPIC_API_KEY).");
  }

  try {
    console.log("\n--- Analyzing with Gemini ---");
    const geminiResult = await geminiAgent.analyzeNetwork(awsConfig);
    console.log(JSON.stringify(geminiResult, null, 2));
  } catch (error) {
    console.log("Gemini analysis failed or skipped (check GEMINI_API_KEY).");
  }
}

main().catch(console.error);
