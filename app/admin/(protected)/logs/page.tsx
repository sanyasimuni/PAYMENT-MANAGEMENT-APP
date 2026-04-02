import SystemLogsClient from "./SystemLogsClient";

export const metadata = {
  title: "System Logs | Azure Ledger"
};

export default function AdminLogsPage() {
  const initialLogs = [
    { id: "1", timestamp: "14:22:01.442", level: "INFO", message: "POST /api/v2/ledger/sync complete", source: "worker-node-04" },
    { id: "2", timestamp: "14:21:58.109", level: "ERROR", message: "Connection timeout on DB-Primary-Cluster", source: "db-proxy-01" },
    { id: "3", timestamp: "14:21:45.002", level: "WARN", message: "Unusual login attempt from unauthorized region", source: "auth-svc-us-east" },
    { id: "4", timestamp: "14:21:30.991", level: "INFO", message: "Background Job: nightly-reconciliation-v2 started", source: "job-scheduler" },
    { id: "5", timestamp: "14:21:12.420", level: "SUCCESS", message: "User auth: 'jane_dev' MFA verification passed", source: "gateway-02" },
  ];

  return <SystemLogsClient initialLogs={initialLogs} />;
}

