import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import PendingList from "@/components/dashboard/PendingList";
import QuickActions from "@/components/dashboard/QuickActions";
import SummaryCards from "@/components/dashboard/SummaryCards";
import { useCan, useMe } from "@/hooks/useAuth";
import { useDashboard } from "@/hooks/useDashboard";
import { formatLongDate, today } from "@/utils/date";

const Dashboard = () => {
  const dashboard = useDashboard();
  const { data: user } = useMe();
  const canManage = useCan()("manageWelfare");
  return (
    <>
      <PageHeader
        title={`สวัสดี ${user?.fullName ?? ""}`}
        description={`วันนี้ ${formatLongDate(today())}`}
      />
      {canManage && <QuickActions />}
      <QueryBoundary query={dashboard}>
        {({ pending, summary }) => (
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <section className="space-y-3">
              <h2>รอดำเนินการ</h2>
              <PendingList pending={pending} />
            </section>
            <section className="space-y-3">
              <h2>สรุปปี {summary.yearBe}</h2>
              <SummaryCards summary={summary} />
            </section>
          </div>
        )}
      </QueryBoundary>
    </>
  );
};

export default Dashboard;
