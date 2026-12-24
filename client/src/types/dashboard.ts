export interface PendingGroup {
  total: number;
  items: { id: number; title: string; date: string }[];
}

export interface DashboardData {
  pending: {
    memosToReview: PendingGroup;
    memosToApprove: PendingGroup;
    sickVisitsToApprove: PendingGroup;
    sickVisitsToReceive: PendingGroup;
    funeralClaimsToSettle: PendingGroup;
    newHireIssuesToReceive: PendingGroup;
  };
  summary: {
    yearBe: number;
    activeEmployees: number;
    funeralCount: number;
    funeralAmount: number;
    sickVisitCount: number;
    sickVisitAmount: number;
    newHireCount: number;
    latestSurvey: { id: number; yearBe: number; respondedCount: number } | null;
  };
}
