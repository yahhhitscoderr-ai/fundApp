
import { PageHeader } from "@/components/page-header";
import { RecordsClient } from "./records-client";

export default function RecordsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Last Payment Record"
        description="This page displays the details of the most recent transaction."
      />
      <RecordsClient />
    </div>
  );
}
