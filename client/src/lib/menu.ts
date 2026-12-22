import {
  BookOpenText,
  Building2,
  ClipboardList,
  FileText,
  Flower2,
  Gift,
  HandCoins,
  HeartPulse,
  LayoutDashboard,
  type LucideIcon,
  Shirt,
  UserCog,
  Users,
} from "lucide-react";
import type { Permission } from "./permissions";

export interface MenuItem {
  to: string;
  label: string;
  icon: LucideIcon;
  permission?: Permission;
}

export const menuGroups: { label: string | null; items: MenuItem[] }[] = [
  {
    label: null,
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard },
      { to: "/employees", label: "พนักงาน", icon: Users },
    ],
  },
  {
    label: "สวัสดิการ",
    items: [
      { to: "/funeral-claims", label: "ฌาปนกิจ", icon: Flower2 },
      { to: "/sick-visits", label: "เยี่ยมไข้", icon: HeartPulse },
      { to: "/new-hire-issues", label: "พนักงานเริ่มงานใหม่", icon: Gift },
      { to: "/uniform-surveys", label: "เสื้อฟอร์มประจำปี", icon: Shirt },
      { to: "/memos", label: "บันทึกข้อความ", icon: FileText },
    ],
  },
  {
    label: "ตั้งค่า",
    items: [
      {
        to: "/users",
        label: "ผู้ใช้งาน",
        icon: UserCog,
        permission: "manageUsers",
      },
      {
        to: "/settings/organization",
        label: "องค์กร",
        icon: Building2,
        permission: "viewSettings",
      },
      {
        to: "/settings/welfare-items",
        label: "แบบเสื้อและราคา",
        icon: ClipboardList,
        permission: "viewSettings",
      },
      {
        to: "/settings/funeral-rates",
        label: "อัตราเงินฌาปนกิจ",
        icon: HandCoins,
        permission: "viewSettings",
      },
      {
        to: "/settings/form-revisions",
        label: "ทะเบียนแบบฟอร์ม",
        icon: BookOpenText,
        permission: "viewSettings",
      },
    ],
  },
];
