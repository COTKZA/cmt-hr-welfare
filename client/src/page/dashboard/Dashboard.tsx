import QueryBoundary from "@/components/common/QueryBoundary";
import PendingList from "@/components/dashboard/PendingList";
import SummaryCards from "@/components/dashboard/SummaryCards";
import { useDashboard } from "@/hooks/useDashboard";

const Dashboard = () => {
  const dashboard = useDashboard();
  return (
    <QueryBoundary query={dashboard}>
      {({ pending, summary }) => (
        <>
          <section className="space-y-3">
            <h2>รอดำเนินการ</h2>
            <PendingList pending={pending} />
          </section>
          <section className="space-y-3">
            <h2>สรุปปี {summary.yearBe}</h2>
            <SummaryCards summary={summary} />
          </section>
        </>
      )}
    </QueryBoundary>
  );
};

export default Dashboard;
