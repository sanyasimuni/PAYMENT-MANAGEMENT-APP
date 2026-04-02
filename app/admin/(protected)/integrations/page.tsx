import IntegrationsClient from "./IntegrationsClient";

export const metadata = {
  title: "System Health | Azure Ledger"
};

export default function AdminIntegrationsPage() {
  const initialLogs = [
    { id: "1", timestamp: "14:22:01", level: "HANDSHAKE", title: "Chase API v3.2", message: "200 OK: payload_received_verified", color: "text-emerald-600", dot: "bg-emerald-500" },
    { id: "2", timestamp: "14:21:45", level: "WEBHOOK", title: "Stripe Event", message: "charge.succeeded: id_ch_32mK", color: "text-blue-600", dot: "bg-blue-500" },
    { id: "3", timestamp: "14:20:12", level: "RETRY", title: "HDFC Bank", message: "503 Service Unavailable: retrying...", color: "text-amber-600", dot: "bg-amber-500" },
    { id: "4", timestamp: "14:18:55", level: "PING", title: "ICICI Bank", message: "Latency: 24ms | Status: Healthy", color: "text-emerald-600", dot: "bg-emerald-500" },
    { id: "5", timestamp: "14:15:30", level: "AUDIT", title: "System Health Check", message: "Integrity scan: 100% complete", color: "text-indigo-600", dot: "bg-indigo-500" },
  ];

  return <IntegrationsClient initialLogs={initialLogs} />;
}
