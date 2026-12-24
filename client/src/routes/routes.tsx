import { createBrowserRouter } from "react-router";

import AppLayout from "@/components/layout/AppLayout";
import Login from "@/pages/auth/Login";
import Dashboard from "@/pages/dashboard/Dashboard";
import EmployeeDetail from "@/pages/employees/EmployeeDetail";
import EmployeeList from "@/pages/employees/EmployeeList";
import Forbidden from "@/pages/error/Forbidden";
import NotFound from "@/pages/error/NotFound";
import UnexpectedError from "@/pages/error/UnexpectedError";
import FuneralClaimDetail from "@/pages/funeral-claims/FuneralClaimDetail";
import FuneralClaimForm from "@/pages/funeral-claims/FuneralClaimForm";
import FuneralClaimList from "@/pages/funeral-claims/FuneralClaimList";
import MemoDetail from "@/pages/memos/MemoDetail";
import MemoForm from "@/pages/memos/MemoForm";
import MemoList from "@/pages/memos/MemoList";
import NewHireIssueDetail from "@/pages/new-hire-issues/NewHireIssueDetail";
import NewHireIssueForm from "@/pages/new-hire-issues/NewHireIssueForm";
import NewHireIssueList from "@/pages/new-hire-issues/NewHireIssueList";
import PrintBlankMemo from "@/pages/print/PrintBlankMemo";
import PrintFuneralClaims from "@/pages/print/PrintFuneralClaims";
import PrintMemo from "@/pages/print/PrintMemo";
import PrintNewHireIssues from "@/pages/print/PrintNewHireIssues";
import PrintSickVisits from "@/pages/print/PrintSickVisits";
import PrintUniformSurvey from "@/pages/print/PrintUniformSurvey";
import FormRevisionSettings from "@/pages/settings/FormRevisionSettings";
import FuneralRateSettings from "@/pages/settings/FuneralRateSettings";
import OrganizationSettings from "@/pages/settings/OrganizationSettings";
import WelfareItemSettings from "@/pages/settings/WelfareItemSettings";
import SickVisitList from "@/pages/sick-visits/SickVisitList";
import UniformSurveyDetail from "@/pages/uniform-surveys/UniformSurveyDetail";
import UniformSurveyList from "@/pages/uniform-surveys/UniformSurveyList";
import UserList from "@/pages/users/UserList";
import RequireRole from "./RequireRole";

const title = (text: string) => ({ title: text });

const router = createBrowserRouter([
  {
    ErrorBoundary: UnexpectedError,
    children: [
      { path: "/login", Component: Login },
      {
        element: <RequireRole />,
        children: [
          {
            Component: AppLayout,
            children: [
              { index: true, Component: Dashboard, handle: title("Dashboard") },
              {
                path: "employees",
                Component: EmployeeList,
                handle: title("พนักงาน"),
              },
              {
                path: "employees/:id",
                Component: EmployeeDetail,
                handle: title("รายละเอียดพนักงาน"),
              },
              {
                path: "funeral-claims",
                Component: FuneralClaimList,
                handle: title("ฌาปนกิจ"),
              },
              {
                path: "funeral-claims/:id",
                Component: FuneralClaimDetail,
                handle: title("รายละเอียดฌาปนกิจ"),
              },
              {
                path: "sick-visits",
                Component: SickVisitList,
                handle: title("เยี่ยมไข้"),
              },
              {
                path: "new-hire-issues",
                Component: NewHireIssueList,
                handle: title("พนักงานเริ่มงานใหม่"),
              },
              {
                path: "new-hire-issues/:id",
                Component: NewHireIssueDetail,
                handle: title("รายละเอียดการเบิก"),
              },
              {
                path: "uniform-surveys",
                Component: UniformSurveyList,
                handle: title("เสื้อฟอร์มประจำปี"),
              },
              {
                path: "uniform-surveys/:id",
                Component: UniformSurveyDetail,
                handle: title("เสื้อฟอร์มประจำปี"),
              },
              {
                path: "memos",
                Component: MemoList,
                handle: title("บันทึกข้อความ"),
              },
              {
                path: "memos/:id",
                Component: MemoDetail,
                handle: title("รายละเอียด Memo"),
              },
              {
                element: <RequireRole permission="manageWelfare" />,
                children: [
                  {
                    path: "funeral-claims/new",
                    Component: FuneralClaimForm,
                    handle: title("สร้างรายการฌาปนกิจ"),
                  },
                  {
                    path: "funeral-claims/:id/edit",
                    Component: FuneralClaimForm,
                    handle: title("แก้ไขรายการฌาปนกิจ"),
                  },
                  {
                    path: "new-hire-issues/new",
                    Component: NewHireIssueForm,
                    handle: title("สร้างรายการเบิก"),
                  },
                  {
                    path: "new-hire-issues/:id/edit",
                    Component: NewHireIssueForm,
                    handle: title("แก้ไขรายการเบิก"),
                  },
                  {
                    path: "memos/new",
                    Component: MemoForm,
                    handle: title("สร้าง Memo"),
                  },
                  {
                    path: "memos/:id/edit",
                    Component: MemoForm,
                    handle: title("แก้ไข Memo"),
                  },
                ],
              },
              {
                element: <RequireRole permission="manageUsers" />,
                children: [
                  {
                    path: "users",
                    Component: UserList,
                    handle: title("ผู้ใช้งาน"),
                  },
                ],
              },
              {
                path: "settings",
                element: <RequireRole permission="viewSettings" />,
                children: [
                  {
                    path: "organization",
                    Component: OrganizationSettings,
                    handle: title("องค์กร"),
                  },
                  {
                    path: "welfare-items",
                    Component: WelfareItemSettings,
                    handle: title("แบบเสื้อ ไซซ์ และราคา"),
                  },
                  {
                    path: "funeral-rates",
                    Component: FuneralRateSettings,
                    handle: title("อัตราเงินฌาปนกิจ"),
                  },
                  {
                    path: "form-revisions",
                    Component: FormRevisionSettings,
                    handle: title("ทะเบียนแบบฟอร์ม"),
                  },
                ],
              },
              {
                path: "forbidden",
                Component: Forbidden,
                handle: title("ไม่มีสิทธิ์"),
              },
              { path: "*", Component: NotFound, handle: title("ไม่พบหน้า") },
            ],
          },
          // Print pages open in a new tab without the app layout.
          {
            path: "print",
            children: [
              { path: "funeral-claims", Component: PrintFuneralClaims },
              { path: "sick-visits", Component: PrintSickVisits },
              { path: "new-hire-issues", Component: PrintNewHireIssues },
              { path: "uniform-surveys/:id", Component: PrintUniformSurvey },
              { path: "memos/blank", Component: PrintBlankMemo },
              { path: "memos/:id", Component: PrintMemo },
            ],
          },
        ],
      },
    ],
  },
]);

export default router;
