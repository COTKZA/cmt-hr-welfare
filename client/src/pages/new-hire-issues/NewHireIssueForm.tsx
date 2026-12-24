import { useParams } from "react-router";
import BackLink from "@/components/common/BackLink";
import EmptyState from "@/components/common/EmptyState";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import NewHireIssueFormFields from "@/components/new-hire-issues/NewHireIssueFormFields";
import { useNewHireIssue } from "@/hooks/useNewHireIssues";
import { useWelfareItems } from "@/hooks/useWelfareItems";
import type { WelfareItem } from "@/types/welfare-items";

const EditIssue = ({ id, items }: { id: number; items: WelfareItem[] }) => {
  const issue = useNewHireIssue(id);
  return (
    <QueryBoundary query={issue} fresh>
      {(data) =>
        data.status === "RECEIVED" ? (
          <EmptyState message="รายการที่ลงชื่อรับแล้วแก้ไขไม่ได้" />
        ) : (
          <NewHireIssueFormFields issue={data} items={items} />
        )
      }
    </QueryBoundary>
  );
};

const NewHireIssueForm = () => {
  const { id } = useParams();
  const items = useWelfareItems();
  return (
    <>
      <BackLink
        to={id ? `/new-hire-issues/${id}` : "/new-hire-issues"}
        label={id ? "กลับไปที่รายการ" : "รายการเบิก"}
      />
      <PageHeader />
      <QueryBoundary query={items}>
        {(data) => {
          const usable = data.filter((item) => item.usedInNewHire);
          return id ? (
            <EditIssue id={Number(id)} items={usable} />
          ) : (
            <NewHireIssueFormFields items={usable} />
          );
        }}
      </QueryBoundary>
    </>
  );
};

export default NewHireIssueForm;
