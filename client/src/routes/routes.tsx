import { createBrowserRouter } from "react-router";

import AppLayout from "@/components/layout/AppLayout";
import Login from "@/page/auth/Login";
import Dashboard from "@/page/dashboard/Dashboard";
import EmployeeDetail from "@/page/employees/EmployeeDetail";
import EmployeeList from "@/page/employees/EmployeeList";
import Forbidden from "@/page/error/Forbidden";
import NotFound from "@/page/error/NotFound";
import UnexpectedError from "@/page/error/UnexpectedError";
import FuneralClaimDetail from "@/page/funeral-claims/FuneralClaimDetail";
import FuneralClaimForm from "@/page/funeral-claims/FuneralClaimForm";
import FuneralClaimList from "@/page/funeral-claims/FuneralClaimList";
import MemoDetail from "@/page/memos/MemoDetail";
import MemoForm from "@/page/memos/MemoForm";
import MemoList from "@/page/memos/MemoList";
import NewHireIssueDetail from "@/page/new-hire-issues/NewHireIssueDetail";
import NewHireIssueForm from "@/page/new-hire-issues/NewHireIssueForm";
import NewHireIssueList from "@/page/new-hire-issues/NewHireIssueList";
import PrintFuneralClaims from "@/page/print/PrintFuneralClaims";
import PrintMemo from "@/page/print/PrintMemo";
import PrintNewHireIssues from "@/page/print/PrintNewHireIssues";
import PrintSickVisits from "@/page/print/PrintSickVisits";
import PrintUniformSurvey from "@/page/print/PrintUniformSurvey";
import FormRevisionSettings from "@/page/settings/FormRevisionSettings";
import FuneralRateSettings from "@/page/settings/FuneralRateSettings";
import OrganizationSettings from "@/page/settings/OrganizationSettings";
import WelfareItemSettings from "@/page/settings/WelfareItemSettings";
import SickVisitList from "@/page/sick-visits/SickVisitList";
import UniformSurveyDetail from "@/page/uniform-surveys/UniformSurveyDetail";
import UniformSurveyList from "@/page/uniform-surveys/UniformSurveyList";
import UserList from "@/page/users/UserList";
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
          // หน้าพิมพ์เปิดแท็บใหม่ ไม่มีเมนู
          {
            path: "print",
            children: [
              { path: "funeral-claims", Component: PrintFuneralClaims },
              { path: "sick-visits", Component: PrintSickVisits },
              { path: "new-hire-issues", Component: PrintNewHireIssues },
              { path: "uniform-surveys/:id", Component: PrintUniformSurvey },
              { path: "memos/:id", Component: PrintMemo },
            ],
          },
        ],
      },
    ],
  },
]);

export default router;
