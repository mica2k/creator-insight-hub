import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { EmptyConnectState } from "@/components/EmptyConnectState";

export default function InboxPage() {
  return (
    <DashboardLayout>
      <EmptyConnectState />
    </DashboardLayout>
  );
}
