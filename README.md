# CloudWise Optimizer

CloudWise Optimizer is a web application designed to help you identify potential cost savings in your AWS account. By securely connecting to your AWS environment using your credentials, it scans for unused or underutilized resources and provides actionable recommendations.

## Features

-   **Secure Credential Handling**: Your AWS credentials are used for each scan session and are not stored.
-   **Multi-Region Scanning**: Automatically scans multiple AWS regions (`us-east-1`, `us-east-2`, `us-west-1`, `us-west-2`, `eu-west-1`, `eu-central-1`, `ap-southeast-2`) for a comprehensive overview.
-   **Cost-Saving Recommendations**: Identifies several types of resource waste:
    -   **Unattached EBS Volumes**: Finds EBS volumes that are not attached to any EC2 instance.
    -   **Unassociated Elastic IPs**: Detects Elastic IP addresses that are not associated with an EC2 instance or network interface.
    -   **Stale Lambda Functions**: Flags Lambda functions that haven't been modified in over 180 days.
    -   **Undeployed API Gateways**: Identifies API Gateway instances that have no deployment stages.
-   **Dashboard View**: Presents findings in a clear and actionable dashboard, including total estimated monthly savings and a detailed breakdown of each issue.

## Tech Stack

-   **Framework**: [Next.js](httpss://nextjs.org/) (with App Router)
-   **Language**: [TypeScript](httpss://www.typescriptlang.org/)
-   **UI**: [React](httpss://react.dev/)
-   **Styling**: [Tailwind CSS](httpss://tailwindcss.com/)
-   **Component Library**: [ShadCN/UI](httpss://ui.shadcn.com/)
-   **Cloud Integration**: [AWS SDK for JavaScript v3](httpss://aws.amazon.com/sdk-for-javascript/)

## Getting Started

Follow these steps to get the application running on your local machine.

### Prerequisites

-   Node.js (v18 or later recommended)
-   npm or yarn

### Installation & Running the App

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd <repository-folder>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open the application:**
    Open [http://localhost:9002](http://localhost:9002) in your browser to see the application.

## How It Works

1.  **Connect Your AWS Account**: On the main screen, enter your AWS `Access Key ID` and `Secret Access Key`. These credentials are required for the AWS SDK to make read-only API calls to your account. They are not stored anywhere.
2.  **Run a Scan**: Once connected, click the "Run New Scan" button. The application will invoke server-side functions that use the provided credentials to scan your AWS resources.
3.  **View Results**: The dashboard will update in real-time to show the scan progress and then display a summary of potential savings and a detailed table of all findings.
