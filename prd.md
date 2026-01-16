# Product Requirements Document: CloudWise Optimizer

## 1. Introduction & Purpose

*   **Product Name:** CloudWise Optimizer
*   **Purpose:** To help users identify and eliminate wasted resources within their AWS cloud accounts, thereby reducing their monthly cloud spend.
*   **Target Audience:** Developers, DevOps engineers, and small-to-medium-sized businesses managing their own AWS infrastructure.
*   **Problem:** Cloud billing is complex, and it's easy to leave unused, costly resources running in an account. Manually auditing for this waste is time-consuming and requires expertise.
*   **Solution:** CloudWise Optimizer provides a simple, secure, and read-only interface to scan an AWS account and highlight the most common sources of waste, presenting them in an easy-to-understand dashboard.

## 2. Product Vision & Strategy

*   **Vision:** To provide a simple, secure, and insightful tool that makes cloud cost optimization accessible to everyone, regardless of their expertise level.
*   **Strategy:** Start with the most common and easily identifiable sources of waste in AWS (the "low-hanging fruit") and progressively add more sophisticated scanning capabilities. The app is designed to be client-side focused for security and ease of use, ensuring credentials are never stored.

## 3. Features & Functionality

### 3.1. Core Feature: Secure AWS Account Connection
*   **Description:** Users must be able to securely provide their AWS credentials to the application. These credentials are used for on-demand, read-only scanning and are never stored persistently by the application.
*   **User Story:** "As a security-conscious user, I want to enter my AWS Access Key ID and Secret Access Key into a form so that the application can temporarily use them to scan my account for resources."
*   **Acceptance Criteria:**
    *   A form exists to input an AWS Access Key ID and Secret Access Key.
    *   The Secret Access Key field masks the input for security.
    *   Credentials are held in memory only for the duration of the scan and are not stored on any server or in the browser.
    *   Once credentials are provided, the user is moved to the main dashboard.

### 3.2. Core Feature: Multi-Resource Cloud Scanning
*   **Description:** The primary function of the app. It scans the user's connected AWS account for specific types of wasteful resources across multiple regions.
*   **User Story:** "As a user, I want to click a 'Run Scan' button to initiate an analysis of my AWS account for cost-saving opportunities."
*   **Acceptance Criteria:**
    *   The scan is initiated by a user action (a "Run New Scan" button).
    *   The UI provides clear feedback that a scan is in progress (e.g., loading spinner, status message).
    *   The scan automatically iterates through multiple common AWS regions (e.g., us-east-1, us-west-2, etc.).
    *   The scan currently checks for:
        *   **Unattached EBS Volumes:** Volumes in an 'available' state.
        *   **Unassociated EIP Addresses:** Elastic IPs not attached to an EC2 instance or network interface.
        *   **Stale Lambda Functions:** Functions not modified in over 180 days.
        *   **Undeployed API Gateways:** REST APIs that have no deployment stages.
    *   The scan handles regional errors gracefully (e.g., due to permissions) without halting the entire process.

### 3.3. Core Feature: Dashboard & Scan Summary
*   **Description:** A high-level overview of the most recent scan results, providing at-a-glance insights into potential savings.
*   **User Story:** "As a user, after a scan is complete, I want to see a summary of the key findings, including the total estimated monthly savings and the number of issues found."
*   **Acceptance Criteria:**
    *   A dashboard view is the main interface after connecting an account.
    *   Summary cards display:
        *   Total Potential Monthly Savings (in USD).
        *   Total number of findings (issues).
        *   Status of the last scan (e.g., Completed, In-Progress, Failed, Idle).
        *   Timestamp of the last scan.
    *   The UI clearly indicates when no savings opportunities are found with a positive, congratulatory message.

### 3.4. Core Feature: Detailed Findings Report
*   **Description:** A detailed, table-based view of every individual finding from the scan, giving the user actionable information.
*   **User Story:** "As a user, I want to see a list of all identified wasteful resources, including their ID and region, so I can investigate and take action on each one."
*   **Acceptance Criteria:**
    *   A table displays all findings from the most recent scan.
    *   Table columns include:
        *   Service (e.g., EBS, EIP) with a corresponding icon.
        *   Resource ID (e.g., `vol-0123abc`, `12.34.56.78`).
        *   AWS Region.
        *   A clear Recommendation (e.g., "Delete unattached volume.").
        *   Estimated Monthly Waste (in USD).

## 4. User Flow & Design

*   **Onboarding:** A user opens the app and is immediately presented with the AWS credential form. The description reassures them about security.
*   **Scanning:** After successfully entering credentials, the user is taken to the main dashboard. They can trigger a scan from here. The UI shows a loading/in-progress state while the scan runs.
*   **Results:** Once the scan is complete, the dashboard updates with the summary cards and the detailed findings table.
*   **Design Principles:**
    *   **Clarity:** Information must be presented clearly and concisely.
    *   **Security-First:** Emphasize the ephemeral, read-only nature of the credential handling.
    *   **Action-Oriented:** The results should empower the user to easily find and address the issues within their own AWS console.
    *   **Clean & Modern UI:** Utilize a professional and aesthetically pleasing design system (shadcn/ui, Tailwind CSS).

## 5. Technical Stack & Architecture

*   **Framework:** Next.js (App Router)
*   **Language:** TypeScript
*   **UI:** React, shadcn/ui, Tailwind CSS
*   **Cloud Interaction:** AWS SDK for JavaScript v3 (`@aws-sdk/client-*`)
*   **Architecture:**
    *   Interactive components (forms, dashboard) are React Client Components (`'use client'`).
    *   The core scanning logic is encapsulated in a Next.js Server Action (`'use server'`), ensuring credentials are not exposed to the browser.
    *   Application state (scan results, status) is managed ephemerally within React components using `useState` and `useTransition`. No database or persistent server-side storage is used.

## 6. Future Enhancements (Roadmap)

*   **Expanded Scanning:**
    *   Scan for underutilized EC2 instances (low CPU usage).
    *   Scan for idle RDS (database) instances.
    *   Scan for old, unneeded S3 snapshots.
*   **Enhanced User Experience:**
    *   "One-click" remediation actions (e.g., a button to delete an EBS volume directly, which would require expanded IAM permissions).
    *   Historical scan data and trend analysis to track optimization progress.
    *   User accounts and scheduled/automated scanning.
*   **Platform Expansion:**
    *   Support for other cloud providers (e.g., Azure, GCP).
