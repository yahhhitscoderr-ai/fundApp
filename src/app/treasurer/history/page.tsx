import { PageHeader } from "@/components/page-header";
import { HistoryClient } from "./history-client";

export default function HistoryPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Transaction History"
        description="View, filter, and export all recorded payments."
      />
      <HistoryClient />
    </div>
  );
}
