import RealtimeDashboard from "@/components/dashboard/RealtimeDashboard";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Live Dashboard"
};

export default async function DashboardOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ justUpgraded?: string }>;
}) {
  const params = await searchParams;
  const justUpgraded = params?.justUpgraded === "true";

  const user = await getCurrentUser();

  return (
    <>
      <RealtimeDashboard plan={user?.plan ?? "FREE"} justUpgraded={justUpgraded} />
    </>
  );
}
