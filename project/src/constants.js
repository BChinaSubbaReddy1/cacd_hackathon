export const MOCK_ASSETS = [
  {
    id: 1,
    hostname: "web-server-01",
    ip: "192.168.1.10",
    os: "Ubuntu 22.04",
    criticality: "High",
  },
  {
    id: 2,
    hostname: "db-server-01",
    ip: "192.168.1.20",
    os: "Ubuntu 20.04",
    criticality: "Critical",
  },
  {
    id: 3,
    hostname: "windows-client-07",
    ip: "192.168.1.45",
    os: "Windows 11",
    criticality: "Medium",
  },
  {
    id: 4,
    hostname: "api-gateway-01",
    ip: "192.168.1.30",
    os: "Amazon Linux 2",
    criticality: "High",
  },
];

// Mock vulnerability dataset
export const MOCK_CVES = [
  {
    id: "CVE-2024-3094",
    description: "Critical OpenSSH remote code execution vulnerability.",
    cvss: 9.8,
    exploitAvailable: true,
    affectedSoftware: "OpenSSH",
  },
  {
    id: "CVE-2023-4863",
    description: "Heap buffer overflow in WebP image processing library.",
    cvss: 8.8,
    exploitAvailable: true,
    affectedSoftware: "libwebp",
  },
  {
    id: "CVE-2022-30190",
    description: "Follina Microsoft Office RCE vulnerability.",
    cvss: 7.8,
    exploitAvailable: true,
    affectedSoftware: "Microsoft Office",
  },
  {
    id: "CVE-2023-23397",
    description: "Microsoft Outlook privilege escalation vulnerability.",
    cvss: 9.0,
    exploitAvailable: true,
    affectedSoftware: "Outlook",
  },
];
