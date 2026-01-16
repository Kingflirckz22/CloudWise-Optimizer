# **App Name**: CloudWise Optimizer

## Core Features:

- AWS Connection Utility: Connect to AWS using boto3, handling credentials and rate limiting.
- EBS Scanner: Identify and calculate waste from unattached EBS volumes.
- EC2 Scanner: Identify underutilized EC2 instances based on CPU utilization metrics using CloudWatch.
- Database Schema: Store scan summaries and individual findings in a PostgreSQL database.
- Trigger Scan API: API endpoint to initiate multi-region AWS scans in the background.
- Retrieve Latest Scan API: API endpoint to retrieve the latest scan summary and its findings.

## Style Guidelines:

- Primary color: Deep Blue (#1A237E) to evoke trust and stability.
- Background color: Light Blue-Gray (#E8EAF6), a desaturated version of the primary color, for a clean and professional feel.
- Accent color: Soft Purple (#9FA8DA), an analogous color to the primary, for highlighting key elements.
- Font pairing: 'Inter' (sans-serif) for body text and 'Space Grotesk' (sans-serif) for headlines.
- Use minimalist, professional icons representing AWS services and cost metrics.
- Clean, structured layout with clear data presentation. Prioritize key savings metrics.
- Subtle transitions and loading animations to enhance user experience during data retrieval and processing.