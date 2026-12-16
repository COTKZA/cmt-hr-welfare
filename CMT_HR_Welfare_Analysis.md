# รายงานการวิเคราะห์และ Reverse Engineering โปรแกรม `CMT_HR_Welfare`

> **เป้าหมายที่ตรวจสอบ:** `D:\cmt\CMT_HR_Welfare`
> **วิธีการตรวจสอบ:** Static Reverse Engineering แบบไม่รันโปรแกรม (Execution-Free) ด้วย **REA (`rea@7.1.0`)** ร่วมกับการวิเคราะห์โครงสร้าง CIL, Manifest Resources, OLE2 `.rpt` และ Debug Symbols (`.pdb`) จาก Snapshot แบบ Read-Only โดยไม่ได้แก้ไขไฟล์ต้นฉบับ
> **วันที่จัดทำรายงาน:** 2026-12-15

---

## สารบัญ

1. [ภาพรวมสถาปัตยกรรมและไฟล์ในโฟลเดอร์](#1-ภาพรวมสถาปัตยกรรมและไฟล์ในโฟลเดอร์)
2. [แผนผังการนำทาง (Navigation Flow) และโครงสร้างระบบทั้งหมด](#2-แผนผังการนำทาง-navigation-flow-และโครงสร้างระบบทั้งหมด)
3. [รายการหน้าจอทั้งหมด (ครบทั้ง 61 WinForms)](#3-รายการหน้าจอทั้งหมด-ครบทั้ง-61-winforms)
4. [รายละเอียดเชิงลึกของแต่ละระบบย่อย (Subsystems & Business Logic)](#4-รายละเอียดเชิงลึกของแต่ละระบบย่อย-subsystems--business-logic)
5. [โครงสร้างฐานข้อมูล (Database Architecture & Reconstructed Schema)](#5-โครงสร้างฐานข้อมูล-database-architecture--reconstructed-schema)
6. [ระบบรายงาน Crystal Reports (`RPT\*.rpt`)](#6-ระบบรายงาน-crystal-reports-rptrpt)
7. [ระบบอัปเดตอัตโนมัติ (`GetUpdate.exe`) และประวัติเวอร์ชัน](#7-ระบบอัปเดตอัตโนมัติ-getupdateexe-และประวัติเวอร์ชัน)
8. [จุดบกพร่อง (Bugs), ฟีเจอร์ที่ยังไม่เชื่อมต่อ และความเสี่ยงด้านความปลอดภัย](#8-จุดบกพร่อง-bugs-ฟีเจอร์ที่ยังไม่เชื่อมต่อ-และความเสี่ยงด้านความปลอดภัย)
9. [หลักฐาน REA (Evidence Ledger), ขอบเขต และข้อจำกัด (Unknowns)](#9-หลักฐาน-rea-evidence-ledger-ขอบเขต-และข้อจำกัด-unknowns)

---

## 1. ภาพรวมสถาปัตยกรรมและไฟล์ในโฟลเดอร์

โปรแกรม **`CMT_HRWelfare.exe`** เป็นแอปพลิเคชันเดสก์ท็อป **VB.NET WinForms (.NET Framework 4.7.2, x86 / AnyCPU Prefer 32-bit)** ของบริษัท **Carpet Maker (Thailand) (`carpetmaker.co.th`)** สำหรับงานฝ่ายบุคคลด้าน **สวัสดิการและแรงงาน (HR Welfare & Labor Relations)**

### 1.1 เทคโนโลยีและไลบรารีหลัก (Observed จาก AssemblyRef)
| องค์ประกอบ | รายละเอียดที่พบใน PE/CLI Metadata |
|---|---|
| ภาษา / Runtime | **VB.NET** (`Microsoft.VisualBasic v10.0.0.0`), **`.NETFramework,Version=v4.7.2`** (CLR `v4.0.30319`) |
| UI Framework | **Windows Forms** + **DevExpress WinForms v22.1.3.0** (`XtraEditors`, `XtraDialogs`, `XtraPdfViewer`, Dark Skin ใน `CMT_HRWelfare.exe.config`) + **DevComponents.DotNetBar2 v14.1.0.37** |
| รายงาน (Reporting) | **SAP Crystal Reports for .NET v13.0.2000.0** (`CrystalDecisions.CrystalReports.Engine`, `CrystalDecisions.Windows.Forms`) |
| ฐานข้อมูล (Database) | **Microsoft SQL Server** (`System.Data.SqlClient`) เชื่อมต่อผ่าน `192.168.0.33` (+ อ้างอิง `System.Data.SqlServerCe v4.0.0.0` จากเทมเพลตเดิมแต่ไม่ได้เรียกใช้งานจริงในโมดูล HR Welfare) |
| นำเข้า/ส่งออกข้อมูล | **OLE DB Excel** (`Microsoft.Jet.OLEDB.4.0` / `Microsoft.ACE.OLEDB.12.0`), **Excel COM Interop**, OpenOffice Calc (เทมเพลตเดิม) |
| อีเมล (SMTP) | `System.Net.Mail.SmtpClient` ไปยัง `mail.carpetmaker.co.th` (พอร์ต `587`) |

### 1.2 ไฟล์สำคัญใน `D:\cmt\CMT_HR_Welfare`
| ไฟล์ / โฟลเดอร์ | ขนาด (Bytes) | วันที่แก้ไข | บทบาทและข้อสังเกต |
|---|---:|---|---|
| `CMT_HRWelfare.exe` | 3,625,984 | 2024-08-14 | **โปรแกรมหลักเวอร์ชันปัจจุบัน** (95 Types, 3,441 Methods, 63 ManifestResources, 61 Forms) |
| `CMT_HRWelfare.exe.config` | 2,358 | 2024-07-26 | ตั้งค่า DevExpress Skin (`Skin/DevExpress Dark Style`), ระบุ `<supportedRuntime sku=".NETFramework,Version=v4.6.1"/>` (เก่ากว่าตัว `.exe` ที่คอมไพล์เป็น 4.7.2) |
| `CMT_HRWelfare.pdb` | 732,672 | 2024-07-26 | Debug Symbols จากบิลด์ก่อนหน้า (โปรเจกต์ต้นทางอยู่ที่ `E:\HR\CRM\...`) |
| `app.publish\CMT_HRWelfare.exe` | 3,442,096 | 2024-07-26 | บิลด์ ClickOnce รุ่นเก่ากว่า (.NET 4.6.1, 76 Types — ยังไม่มีระบบเสื้อฟอร์มและหน้า Hub รายงานทั้ง 4 หน้า) |
| `GetUpdate.exe` | 210,432 | 2024-08-28 10:25 | **โปรแกรม Auto-Updater** ตรวจสอบและคัดลอกไฟล์ใหม่จาก `\\192.168.0.33\CMT_program\UPDATE\CMT_HR_Welfare` แล้วเปิด `CMT_HRWelfare.exe` |
| `GET UPDATE.exe` | 210,432 | 2024-08-28 10:20 | บิลด์ก่อนหน้า 5 นาทีของ `GetUpdate.exe` (IL ของเมธอดหลักเหมือนกัน 100%, ต่างเฉพาะ MVID และ Timestamp) |
| `Template_Program.exe` | 3,245,568 | 2019-08-13 | โปรแกรมแม่แบบเดิมของบริษัท (.NET 4.5.2, 40 Types, โปรเจกต์ `E:\ProjectPank\Template_NewProgram\CRM\`) ซึ่งเป็นที่มาของ Root Namespace `Template_Program` และโค้ดค้างใน `DataModule`/`PMSModule`/`Utility` |
| `RPT\*.rpt` (9 ไฟล์) | 9–20 KB/ไฟล์ | มิ.ย.–ส.ค. 2024 | เทมเพลตรายงาน Crystal Reports 9 ฉบับ (`AC016`, `GA004`, `HRM007`, `LG006`, `TR013`, `WL002`, `WL003`, `WL007`, `WL011`) |
| `de\`, `es\`, `ja\` | 33 ไฟล์/โฟลเดอร์ | 2024-08-28 | Satellite Resource Assemblies ของ DevExpress |
| `DevExpress.*.dll`, `CrystalDecisions.*.dll`, `DevComponents.DotNetBar2.dll`, `log4net.dll` | หลายไฟล์ | 2019–2024 | ไลบรารี Third-Party (หมายเหตุ: มี DevExpress ปนกันทั้ง v22.1 และ v23.1 แต่ `CMT_HRWelfare.exe` อ้างอิง v22.1 เท่านั้น) |

> **ข้อสังเกตสำคัญด้านโครงสร้างโค้ด:** โปรแกรมถูกพัฒนาต่อยอดจาก `Template_Program.exe` (ระบบโรงงานพรม/PMS เดิม) จึงยังคง Root Namespace เป็น `Template_Program.*` และยังมีคลาส `DataModule` (440 เมธอด) ติดมาด้วย แต่จากการวิเคราะห์ Call Graph ด้วย REA พบว่า **438 จาก 440 เมธอดใน `DataModule` เป็นโค้ดโรงงานพรมเดิมที่ไม่ได้ถูกเรียกใช้เลย** และโค้ด SQL ของระบบ HR Welfare ทั้งหมดถูกเขียนฝังไว้ตรง ๆ ภายในแต่ละ Form (`System.Windows.Forms` / `XtraForm`)!

---

## 2. แผนผังการนำทาง (Navigation Flow) และโครงสร้างระบบทั้งหมด

โปรแกรมแบ่งโครงสร้างการทำงานหลักที่หน้า `Main` (`สวัสดิการและแรงงาน`) ออกเป็น **5 กลุ่มงานหลัก** (ใช้งานจริงได้ **4 กลุ่มงาน**, อีก **1 กลุ่มงานยังเป็นปุ่มว่าง**) และมี **กลุ่มงานจัดการข้อมูล/อนุมัติที่ซ่อนอยู่ (Orphan Forms)** ที่คอมไพล์อยู่ใน `.exe` แต่ยังไม่ได้ผูกปุ่มเรียกจากหน้า `Main`

```mermaid
flowchart TD
    Startup["GetUpdate.exe (Auto-Updater: SMB 192.168.0.33/CMT_program/UPDATE/CMT_HR_Welfare)"] --> Main["Main (สวัสดิการและแรงงาน)"]

    %% 1. เงินช่วยเหลือ (ฌาปนกิจศพ)
    Main -->|btndeid| Died["Died (เงินช่วยเหลือ / ฌาปนกิจศพ)"]
    Died --> WL002["WL002 (แจ้งขอสวัสดิการฌาปนกิจศพ)"]
    Died --> GA004_1["GA004 (General Memorandum)"]
    Died --> TR013["TR013 (ใบรับเงิน)"]
    Died --> AC016_1["AC016 (ใบเคลียร์ Advance)"]
    Died --> Deathcert["Deathcert (แนบสำเนามรณบัตร PDF)"]
    Died --> Iden["Iden (แนบสำเนาบัตรประชาชน PDF)"]
    Died --> RptDiedShort["ReportWL002 / ReportGA004 / ReportTR013 / ReportAC016"]

    %% 2. การเยี่ยมไข้พนักงาน
    Main -->|btnvisint| Visiting["Visiting (การเยี่ยมไข้พนักงาน)"]
    Visiting --> WL007["WL007 (บันทึกเยี่ยมไข้พนักงาน)"]
    Visiting --> GA004_2["GA004 (General Memorandum)"]
    Visiting --> TaxPic["TaxPic (แนบใบกำกับภาษี/ใบรับเงิน PDF)"]
    Visiting --> LG006["LG006 (ขออนุญาตใช้รถ)"]
    Visiting --> HRM007["HRM007 (ขออนุญาตออกนอกสถานที่)"]
    Visiting --> AC016_2["AC016 (ใบเคลียร์ Advance)"]
    Visiting --> Medicalcer["Medicalcer (แนบใบรับรองแพทย์ PDF)"]
    Visiting --> RptVisitShort["ReportWL007 / ReportGA004 / ReportLG006 / ReportHRM007 / ReportAC016"]

    %% 3. อุทกภัย / อัคคีภัย
    Main -->|btnflood| Flood["Flood (สวัสดิการอุทกภัย/อัคคีภัย)"]
    Flood --> GA004_3["GA004 (General Memorandum)"]
    Flood --> Housepic["Housepic (แนบรูปถ่ายบ้าน 3 รูป)"]
    Flood --> Houseregis["Houseregis (แนบสำเนาทะเบียนบ้าน PDF)"]

    %% 4. เสื้อฟอร์มพนักงาน
    Main -->|btnshirtemp| Uniform["Uniform (เสื้อฟอร์มพนักงาน)"]
    Uniform --> Welfarelist["Welfarelist (สิทธิสวัสดิการ: รถรับส่ง/น้ำดื่ม PDF)"]
    Uniform --> Regularity["Regularity (กฏระเบียบข้อบังคับ WI_01 PDF)"]
    Uniform --> ReguUniform["ReguUniform (ระเบียบการแจกเสื้อฟอร์ม WI_02 PDF)"]
    Uniform --> WelfareRegis["WelfareRegis (WL-003 ลงทะเบียนสวัสดิการพนักงานใหม่)"]
    Uniform --> stock["stock (คลังเสื้อสวัสดิการ)"]
    stock -->|ContextMenu| Editstock["Editstock (เพิ่ม/แก้ไขสต็อกสินค้า)"]
    Uniform --> EmpShirtres["EmpShirtres (WL-011 แบบสำรวจและนับเสื้อฟอร์ม)"]
    Uniform --> GA004_4["GA004 (General Memorandum)"]
    Uniform --> PO["PO (Purchase Order)"]
    Uniform --> Deli_note["Deli_note (แนบสำเนาใบส่งของ PDF)"]

    %% 5. ตรวจสุขภาพประจำปี (ยังไม่มี Handler)
    Main -.->|"SimpleButton3 (ยังไม่ผูกโค้ด)"| HealthCheck["ตรวจสุขภาพประจำปี (Placeholder)"]

    %% ส่วนรายงานหลัก 4 Hub
    Main -->|btnrptdeid| ReportMainDeid["ReportMainDeid (รายงานเงินช่วยเหลือ)"]
    Main -->|btnrptvisting| ReportMainVisit["ReportMainVisit (รายงานเยี่ยมไข้)"]
    Main -->|btnrptuniform| ReportManiUniform["ReportManiUniform (รายงานเสื้อฟอร์ม)"]
    Main -->|btnrptflood| ReportMainFlood["ReportMainFlood (รายงานอุทกภัย - ปุ่มไม่ทำงาน)"]
    Main -.->|"SimpleButton4 (ยังไม่ผูกโค้ด)"| HealthRpt["รายงานตรวจสุขภาพประจำปี (Placeholder)"]

    ReportMainDeid --> RptViewers1["ReportWL002/GA004/TR013/AC016 -> rpt*"]
    ReportMainVisit --> RptViewers2["ReportWL007/GA004/LG006/HRM007/AC016 -> rpt*"]
    ReportManiUniform --> RptViewers3["ReportWL003/GA004/WL011 -> rpt*"]

    %% Orphan / Unreachable Forms
    subgraph Orphan["หน้าจอที่มีในไฟล์ .exe แต่ยังไม่ได้เชื่อมปุ่มเรียก (Unreachable)"]
        Aproveshirt["Aproveshirt (อนุมัติจ่ายเสื้อ)"] --> Confirmshirt["Confirmshirt (ยืนยันการจ่าย & ตัดสต็อก)"]
        Confirmshirt --> frmSendEmail["frmSendEmail (ส่งอีเมล HTML ผ่าน SMTP)"]
        Editemp["Editemp (จัดการข้อมูลพนักงาน CRUD)"] --> ManageEmp["ManageEmp (Import Excel พนักงาน)"]
        ManageOT["ManageOT (Import Excel เวลาทำงาน/OT)"]
        ManageShirt["ManageShirt (Import Excel สต็อกเสื้อ)"]
        dlgImportEmpTraining["dlgImportEmpTraining (Import Excel คะแนนอบรม)"]
    end
```

---

## 3. รายการหน้าจอทั้งหมด (ครบทั้ง 61 WinForms)

จากการตรวจสอบ Metadata (`MyForms` 60 คลาส + `dlgProgess` 1 คลาส) พบหน้าจอ WinForms ทั้งหมด **61 หน้าจอ** แบ่งตามหมวดหมู่ดังนี้:

### 3.1 หน้าจอหลัก (1 หน้า)
| # | ชื่อคลาส (`Template_Program.*`) | ชื่อหน้าจอ (Form Text) | สถานะการเข้าถึง | หน้าที่และองค์ประกอบหลัก |
|---:|---|---|---|---|
| 1 | `Main` | `สวัสดิการและแรงงาน` | Startup Form | หน้า Dashboard หลัก แบ่งเป็นปุ่มเข้าโมดูลงาน 5 ปุ่ม (`เงินช่วยเหลือ`, `การเยี่ยมไข้พนักงาน`, `ตรวจสุขภาพประจำปี` [ยังไม่ผูกโค้ด], `เสื้อฟอร์มพนักงาน`, `อุทกภัย / อัคคีภัย`), ปุ่มเข้ารายงาน 5 ปุ่ม, `PdfViewer1` และกล่อง `Sign in` / `ออกจากระบบ` (ยังไม่ผูกโค้ด — ไม่มีระบบล็อกอินจริง) |

### 3.2 หน้าเมนูศูนย์กลางของแต่ละโมดูล (4 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | เปิดจาก | หน้าที่หลัก |
|---:|---|---|---|---|
| 2 | `Died` | `เงินช่วยเหลือ ` | `Main.btndeid` | ค้นหาพนักงานจาก `CMT_HR_Emp` (Double-Click เพื่อเลือกพนักงาน) และเปิดฟอร์มสวัสดิการฌาปนกิจศพ/เงินช่วยเหลือ (`WL002`, `GA004`, `TR013`, `AC016`), แนบเอกสาร (`Deathcert`, `Iden`) และเปิดรายงาน (`ReportWL002`, `ReportGA004`, `ReportTR013`, `ReportAC016`) |
| 3 | `Visiting` | `การเยี่ยมไข้พนักงาน` | `Main.btnvisint` | ค้นหาพนักงานจาก `CMT_HR_Emp` และเปิดฟอร์มเยี่ยมไข้ (`WL007`, `GA004`, `LG006`, `HRM007`, `AC016`), แนบเอกสาร (`TaxPic`, `Medicalcer`) และเปิดรายงาน (`ReportWL007`, `ReportGA004`, `ReportLG006`, `ReportHRM007`, `ReportAC016`) |
| 4 | `Flood` | `สวัสดิการอุทกภัย/อัคคีภัย` | `Main.btnflood` | หน้าศูนย์รวมงานช่วยเหลือผู้ประสบอุทกภัย/อัคคีภัย เปิด `GA004`, `Housepic` (รูปถ่ายบ้าน) และ `Houseregis` (สำเนาทะเบียนบ้าน) |
| 5 | `Uniform` | `เสื้อฟอร์มพนักงาน` | `Main.btnshirtemp` | หน้าศูนย์รวมงานเสื้อฟอร์ม แบ่งเป็น **ส่วนพนักงานใหม่** (`Welfarelist`, `Regularity`, `stock`, `ReguUniform`, `WelfareRegis`) และ **ส่วนพนักงานครบปี** (`EmpShirtres`, `GA004`, `PO`, `Deli_note`) |

### 3.3 หน้ากรอกเอกสาร/แบบฟอร์มมาตรฐาน ISO & HR (9 หน้า)
| # | ชื่อคลาส | รหัสเอกสาร | ชื่อหน้าจอ | เปิดจาก | ตารางฐานข้อมูลที่ใช้งาน |
|---:|---|---|---|---|---|
| 6 | `WL002` | `FR-WL-002` | `บันทึกการแจ้งขอสวัสดิการฌาปนกิจศพ และเงินช่วยเหลือพนักงาน` | `Died` | อ่าน `CMT_HR_Emp`, `CMT_HR_Position`, `CMT_HR_Relation`; บันทึก `CMT_HR_Inform` |
| 7 | `WL007` | `FR-WL-007` | `สวัสดิการเยี่ยมไข้พนักงาน` | `Visiting` | อ่าน `CMT_HR_Emp`; บันทึก `CMT_HR_VisitSick` |
| 8 | `GA004` | `FR-GA-004` | `General memorandum` | `Died`, `Visiting`, `Flood`, `Uniform` | บันทึก `CMT_HR_MEMO` (Auto-ID Prefix `GM`) |
| 9 | `TR013` | `FR-TR-013` | `ใบรับเงิน` | `Died` | บันทึก `CMT_HR_Receipt` (Auto-ID Prefix `RP`) |
| 10 | `AC016` | `FR-AC-016` | ` ใบเคลียร์ Advance` | `Died`, `Visiting` | บันทึก `CMT_HR_Advance` + `CMT_HR_AdvanceDetail` (Auto-ID Prefix `CA`) |
| 11 | `LG006` | `FR-LG-006` | `ขออนุญาติใช้รถ` | `Visiting` | บันทึก `CMT_HR_ReqCar`, `CMT_HR_ReqCarUserDetail`, (`CMT_HR_ReqCarSerCheck` ยังไม่ถูกเรียก) (Auto-ID Prefix `RC`) |
| 12 | `HRM007` | `FR-HRM-007` | `ขออนุญาตออกนอกสถานที่` | `Visiting` | GenID จาก `CMT_HR_Requestout` (Prefix `RQ`), แต่คำสั่ง INSERT มี Bug ใส่ชื่อตารางผิดเป็น `CMT_HR_ReqCar` |
| 13 | `WelfareRegis` | `FR-WL-003` | `ลงทะเบียนรับสวัสดิการสำหรับพนักงานเริ่มงานใหม่` | `Uniform` | อ่าน `CMT_HR_Emp`, `CMT_HR_StockShirt`; บันทึก `CMT_HR_WelfareRegis` + `CMT_HR_WelfareRegisDetail` (Auto-ID Prefix `WR`) |
| 14 | `EmpShirtres` | `FR-WL-011` | `แบบสำรวจและนับเสื้อฟอร์มพนักงาน` | `Uniform` | อ่าน `CMT_HR_Emp`; บันทึก `CMT_HR_ExploreShirt` + `CMT_HR_ExploreDetail` (Auto-ID Prefix `WL`) |

### 3.4 หน้าแนบเอกสารหลักฐาน (PDF / รูปภาพ) (7 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | เปิดจาก | รูปแบบไฟล์ที่รับ | ตารางและคอลัมน์ที่บันทึก (เก็บเป็น File Path String) |
|---:|---|---|---|---|---|
| 15 | `Deathcert` | `สำเนามรณบัตร` | `Died` | `*.pdf` | `UPDATE CMT_HR_Inform SET Deathcertpic = @1` |
| 16 | `Iden` | `สำเนาบัตรประชาชน` | `Died` | `*.pdf` | `UPDATE CMT_HR_Inform SET Idenpic = @1` |
| 17 | `Medicalcer` | `ใบรับรองแพทย์` | `Visiting` | `*.pdf` | `UPDATE CMT_HR_VisitSick SET CVS_Cerpic = @1` |
| 18 | `TaxPic` | `ใบกำกับภาษี/ใบรับเงิน` | `Visiting` | `*.pdf` | `UPDATE CMT_HR_AdvanceDetail SET CLAd_Pic = @1` |
| 19 | `Housepic` | `รูปถ่ายบ้าน` | `Flood` | `*.jpg;*.png;*.gif;*.bmp` (3 รูป) | `INSERT/UPDATE CMT_HR_MEMODETAIL` (`GM_pic`, `GM_pic2`, `GM_pic3`) |
| 20 | `Houseregis` | `สำเนาทะเบียนบ้าน` | `Flood` | `*.pdf` | `INSERT CMT_HR_MEMODETAIL` (`GM_Hregis`) *(มีเมธอด `updateimg` ที่ค้างจาก Copy-Paste แต่ไม่ได้ถูกเรียก)* |
| 21 | `Deli_note` | `ใบส่งของ` | `Uniform` | `*.pdf` | `UPDATE CMT_HR_PO SET PO_Pdf = @1` |

### 3.5 หน้าอ่านระเบียบและสิทธิสวัสดิการ (PDF Viewer) (3 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | เปิดจาก | รหัสเอกสาร (`WB_ID`) ใน `CMT_HR_WelfareListPDF` |
|---:|---|---|---|---|
| 22 | `Regularity` | `กฏระเบียบข้อบังคับของบริษัท` | `Uniform` | โหลดอัตโนมัติ `WB_ID = 'WI_01'` |
| 23 | `ReguUniform` | `ระเบียบการแจกเสื้อฟอร์ม` | `Uniform` | โหลดอัตโนมัติ `WB_ID = 'WI_02'` |
| 24 | `Welfarelist` | `สิทธิสวัสดิการ` | `Uniform` | 2 ปุ่มเลือกอ่าน PDF: รถรับ-ส่งพนักงาน (`WB_ID = 'WB_05'`), น้ำดื่ม/น้ำเย็น (`WB_ID = 'WB_13'`) |

### 3.6 หน้าจัดการคลังเสื้อและใบสั่งซื้อ PO (3 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | เปิดจาก | ตารางที่ใช้งาน | หน้าที่หลัก |
|---:|---|---|---|---|---|
| 25 | `stock` | `คลังเสื้อสวัสดิการ` | `Uniform` | `CMT_HR_StockShirt` | แสดงรายการสต็อกเสื้อทั้งหมด, ค้นหาด้วย `Productdetail`, มี Context Menu คลิกขวา `เพิ่มสินค้า` เพื่อเปิด `Editstock` |
| 26 | `Editstock` | `เพิ่ม / แก้ไข สินค้า` | `stock` (คลิกขวา) | `CMT_HR_StockShirt` | แก้ไขรายละเอียดสินค้า (`Productdetail`, `Size`, `Amount`, `Unit`) ตาม `AutoID` *(สังเกต: มีเฉพาะคำสั่ง `UPDATE` ไม่มี `INSERT` สินค้าใหม่)* |
| 27 | `PO` | `Purchase Order (PO)` | `Uniform` | `CMT_HR_PO` | เพิ่ม/แก้ไขใบสั่งซื้อ PO, ค้นหาจาก `PO_ID` หรือช่วงวันที่ `PO_Date` |

### 3.7 หน้าศูนย์รวมรายงาน (Report Hubs) (4 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | เปิดจาก | หน้ารายงานที่เรียกต่อได้ |
|---:|---|---|---|---|
| 28 | `ReportMainDeid` | `ReportMainDeid` | `Main.btnrptdeid` | `ReportWL002`, `ReportGA004`, `ReportTR013`, `ReportAC016` |
| 29 | `ReportMainVisit` | `ReportMainVisit` | `Main.btnrptvisting` | `ReportWL007`, `ReportGA004`, `ReportLG006`, `ReportHRM007`, `ReportAC016` |
| 30 | `ReportManiUniform` | `ReportManiUniform` | `Main.btnrptuniform` | `ReportWL003`, `ReportGA004`, `ReportWL011` |
| 31 | `ReportMainFlood` | `ReportMainFlood` | `Main.btnrptflood` | มีปุ่ม `REPORT-FRGA004` (`btnga004`) แต่ **ยังไม่ได้เขียน Click Handler** |

### 3.8 หน้าค้นหาและกรองเงื่อนไขก่อนออกรายงาน (9 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | เงื่อนไขการค้นหา | ตารางที่ดึงข้อมูล | หน้า Viewer ที่เปิด |
|---:|---|---|---|---|---|
| 32 | `ReportAC016` | `ReportAC016` | รายเดือน (ช่วงวันที่ `CLAd_Dateinfo`) / รายใบ (`CLAd_GenID`) | `CMT_HR_Advance` | `rptAC016` |
| 33 | `ReportGA004` | `ReportGA004` | รายเดือน (ช่วงวันที่ `Gm_Insertdate`) / รายใบ (`GM_GenID`) | `CMT_HR_MEMO` | `rptGA004` |
| 34 | `ReportHRM007` | `RPTHRM007` | รายเดือน (ช่วงวันที่ `DateAdd`) / รายใบ (`HM_GenID`) | `CMT_HR_Requestout` | `rptHRM007` *(มี Bug อ่านคอลัมน์ `'GM_GenID'` แทน `'HM_GenID'`)* |
| 35 | `ReportLG006` | `ReportLG006` | รายเดือน (ช่วงวันที่ `DateEdite`) / รายใบ (`UC_GenID`) | `CMT_HR_ReqCar` | `rptLG006` |
| 36 | `ReportTR013` | `รายงานใบรับเงิน` | รายเดือน (ช่วงวันที่ `ReceiptDate`) / รายใบ (`ReceiptID`) | `CMT_HR_Receipt` | `rptTR013` |
| 37 | `ReportWL002` | `ReportWL002` | ช่วงวันที่ `DateInform` | `CMT_HR_Inform` | `rptWL002` |
| 38 | `ReportWL003` | `ReportWL003` | วันที่ `dateinform` + เลือกแถว `WR_genID` | `CMT_HR_WelfareRegis` | `rptWL003` |
| 39 | `ReportWL007` | `ReportWL007` | ช่วงวันที่ `CVS_Dateinsert` | `CMT_HR_VisitSick` | `rptWL007` |
| 40 | `ReportWL011` | `ReportWL011` | วันที่ `dateinform` + เลือกแถว `WL_GenID` | `CMT_HR_ExploreShirt` | `rptWL011` |

### 3.9 หน้าแสดงผล Crystal Report Viewer (9 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | ไฟล์ `.rpt` ที่โหลด | Record Selection Formula |
|---:|---|---|---|---|
| 41 | `rptAC016` | `rptAC016` | `\RPT\ReportAC016.rpt` | `{CMT_HR_Advance.CLAd_GenID} = '<id>'` |
| 42 | `rptGA004` | `rptGA004` | `\RPT\ReportGA004.rpt` | `{CMT_HR_MEMO.GM_GenID} = '<id>'` |
| 43 | `rptHRM007` | `rptWL007` *(ตั้งชื่อ Title ผิด)* | `\RPT\ReportHRM007.rpt` | `{CMT_HR_Requestout.HM_GenID} = '<id>'` |
| 44 | `rptLG006` | `rptLG006` | `\RPT\ReportHRM007.rpt` **(BUG: ควรเป็น `ReportLG006.rpt`)** | `{CMT_HR_ReqCar.UC_GenID} = '<id>'` |
| 45 | `rptTR013` | `rptTR013` | `\RPT\ReportTR013.rpt` | `{CMT_HR_Receipt.ReceiptID} = '<id>'` *(เมธอด `LoadReportDate` ที่ไม่ถูกเรียกมี Bug ใช้ `{CMT_HR_Inform.ReceiptDate}`)* |
| 46 | `rptWL002` | `rptWL002` | `\RPT\ReportWL002.rpt` | `{CMT_HR_Inform.DateInform} IN (Date(#start#) TO Date(#end#))` |
| 47 | `rptWL003` | `rptWL003` | `\RPT\ReportWL003.rpt` | `{CMT_HR_WelfareRegis.WR_genID} = '<id>'` |
| 48 | `rptWL007` | `rptWL007` | `\RPT\ReportWL007.rpt` | `{CMT_HR_VisitSick.CVS_Dateinsert} IN (Date(#start#) TO Date(#end#))` |
| 49 | `rptWL011` | `rptWL011` | `\RPT\ReportWL011.rpt` | `{CMT_HR_ExploreShirt.WL_GenID} = '<id>'` |

### 3.10 หน้าจอที่มีโค้ดสมบูรณ์/กำลังพัฒนา แต่ยังไม่ได้เชื่อมปุ่มเข้าถึง (Orphan / Unreachable Forms) (8 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | ความสัมพันธ์ภายใน | ตารางที่ใช้ | หน้าที่ |
|---:|---|---|---|---|---|
| 50 | `Aproveshirt` | `อนุมัติจ่าย` | ไม่มีผู้เรียก -> เปิด `Confirmshirt` | `CMT_HR_WelfareRegis`, `CMT_HR_WelfareRegisDetail` | แสดงรายการใบเบิกเสื้อ (`WR_genID`, `WR_status`) เช็กว่าอนุมัติแล้วหรือยัง (`'Y'`) และเปิดหน้ายืนยันการจ่าย |
| 51 | `Confirmshirt` | `ยืนยันการจ่าย` | เปิดจาก `Aproveshirt` -> เปิด `frmSendEmail` | `CMT_HR_WelfareRegis`, `CMT_HR_WelfareRegisDetail`, `CMT_HR_StockShirt` | เทียบจำนวนเบิกกับสต็อก, อัปเดต `WR_status = 'Y'`, ตัดสต็อกเสื้อ (`Amount = Amount - 1`) แล้วส่งอีเมลแจ้งเตือน |
| 52 | `frmSendEmail` | `frmSendEmail_Load` | เปิดจาก `Confirmshirt` | `CMT_HR_WelfareRegisDetail`, `CMT_HR_StockShirt` | ส่งอีเมล HTML ด้วย `BackgroundWorker` ผ่าน `mail.carpetmaker.co.th:587` จาก `hrsend@carpetmaker.co.th` ถึง `kulravee@carpetmaker.co.th` |
| 53 | `Editemp` | `จัดการข้อมูลพนักงาน` | ไม่มีผู้เรียก -> เปิด `ManageEmp` | `CMT_HR_Emp`, `CMT_HR_Position` | เพิ่ม/แก้ไข/ลบข้อมูลพนักงานรายคน และมีปุ่ม `นำเข้า Excel` |
| 54 | `ManageEmp` | `นำเข้าข้อมูลพนักงาน` | เปิดจาก `Editemp` | `CMT_HR_Emp` (อ่านชีท `[DATA$]` จาก Excel) | นำเข้า (Upsert) ข้อมูลพนักงานจากไฟล์ `.xls`/`.xlsx` |
| 55 | `ManageOT` | `นำเข้าข้อมูล` | ไม่มีผู้เรียก | `CMT_HR_Worktime` (อ่านชีท `[DATA$]` จาก Excel) | นำเข้าข้อมูลเวลาทำงาน/OT พนักงาน (`EmpID`, `Section`, `Workdate`, `Worktime`, `WorkSection`) |
| 56 | `ManageShirt` | `นำเข้าข้อมูลเสื้อพนักงาน` | ไม่มีผู้เรียก | `CMT_HR_StockShirt` (อ่านชีท `[DATA$]` จาก Excel) | นำเข้าข้อมูลสต็อกเสื้อ (`ProductID`, `Productdetail`, `Price`, `Size`, `Amount`, `Unit`) |
| 57 | `dlgImportEmpTraining` | `นำเข้าข้อมูลจาก Excel` | ไม่มีผู้เรียก | `CMT_HR_Training_Emp` (อ่านชีท `[DATA$]` จาก Excel) | นำเข้าคะแนนการอบรมพนักงาน 4 ส่วน (`Emp_Score_Sec1` ถึง `Emp_Score_Sec4`) |

### 3.11 Dialogs พื้นฐานจาก `Template_Program` (4 หน้า)
| # | ชื่อคลาส | ชื่อหน้าจอ | เปิดจาก | หน้าที่ |
|---:|---|---|---|---|
| 58 | `InfoBox` | `InfoBox` | `Utility.ShowMsg` | กล่องข้อความแจ้งเตือนทั่วไป (ปุ่ม `OK`) |
| 59 | `ErrorMsg` | `ErrorMsg` | `Utility.ErrMsg` (เรียกจาก `DBEngine`) | กล่องข้อความแจ้งข้อผิดพลาด (ปุ่ม `OK`) |
| 60 | `ConfirmMsg` | `ConfirmMsg` | `Utility.ConfMsg` | กล่องยืนยันการทำงาน (`YES` / `NO`) |
| 61 | `dlgProgess` | `dlgProgess` | ไม่มีผู้เรียก (Orphan จากเทมเพลตเดิม) | หน้าต่าง Progress Bar ระหว่างโหลด |

---

## 4. รายละเอียดเชิงลึกของแต่ละระบบย่อย (Subsystems & Business Logic)

### 4.1 ระบบสวัสดิการเงินช่วยเหลือและฌาปนกิจศพ (`Died` -> `WL002`, `GA004`, `TR013`, `AC016`, `Deathcert`, `Iden`)
1. **การค้นหาพนักงาน:** พิมพ์ชื่อพนักงานที่หน้า `Died` -> Query `CMT_HR_Emp WHERE EmpName LIKE '%...%'` -> ดับเบิลคลิกแถวเพื่อส่ง `EmpID` (`pempID`) เข้าสู่หน้า `WL002`
2. **การคำนวณอายุงานและเงินช่วยเหลืออัตโนมัติใน `WL002` (Observed จาก CIL `WL002.loadinform`, `WL002.sumnon`, `WL002.Sumwelfare`):**
   - โปรแกรมคำนวณข้อความอายุงาน `X ปี Y เดือน Z วัน` ด้วย SQL `DATEDIFF` จากคอลัมน์ `Workdate` และใช้ค่า `Yearservice`, `PositionID`, `Company` จาก `CMT_HR_Emp` มาคำนวณเงินสวัสดิการดังนี้:

   **กรณีที่ 1: พนักงานสังกัด `Company = 'ชค.'` (`sumnon()`)**
   | กรณี | `PositionID = 1` | `PositionID = 2` | `PositionID` อื่น ๆ (3+) |
   |---|---:|---:|---:|
   | ญาติเสียชีวิต (`Ckrelation = True`) | 1,000 บาท | 1,000 บาท | 1,000 บาท |
   | พนักงานเสียชีวิตเอง (`Ckrelation = False`) | 1,000 บาท | 2,000 บาท | 3,000 บาท |

   **กรณีที่ 2: พนักงานทั่วไป `Company <> 'ชค.'` (`Sumwelfare()`)**
   | กรณี / ช่วงอายุงาน (`Yearservice`) | `PositionID = 1` | `PositionID = 2` | `PositionID` อื่น ๆ (3+) |
   |---|---:|---:|---:|
   | **ญาติเสียชีวิต:** `< 3 ปี` | 1,000 บาท | 1,000 บาท | 1,000 บาท |
   | **ญาติเสียชีวิต:** `3 – < 5 ปี` | 2,000 บาท | 2,000 บาท | 2,000 บาท |
   | **ญาติเสียชีวิต:** `>= 5 ปี` | 3,000 บาท | 3,000 บาท | 3,000 บาท |
   | **พนักงานเสียชีวิตเอง:** `< 1 ปี` | 1,000 บาท | 2,000 บาท | 3,000 บาท |
   | **พนักงานเสียชีวิตเอง:** `1 – < 3 ปี` | 2,000 บาท | 4,000 บาท | 6,000 บาท |
   | **พนักงานเสียชีวิตเอง:** `3 – < 5 ปี` | 3,000 บาท | 6,000 บาท | 9,000 บาท |
   | **พนักงานเสียชีวิตเอง:** `5 – < 10 ปี` | 5,000 บาท | 10,000 บาท | 15,000 บาท |
   | **พนักงานเสียชีวิตเอง:** `>= 10 ปี` | 10,000 บาท | 20,000 บาท | 30,000 บาท |

3. **เอกสารประกอบในกระบวนการ:**
   - **`GA004` (General Memorandum):** บันทึกข้อความภายใน 2 ส่วน (ผู้แจ้งข่าวสาร + ผู้รับข่าวสาร/ผู้ตรวจสอบอนุมัติปิด), ความเร่งด่วน (6 วัน / 3 วัน / 1 วัน / ครึ่งวัน / ทันที / อื่นๆ), ช่องทางแจ้งข่าวสาร (บอกตรง / โทรศัพท์ / ประชุม / Morning Talk / อื่นๆ)
   - **`TR013` (ใบรับเงิน):** บันทึกข้อมูลผู้รับเงิน, ที่อยู่ 5 ช่อง, โครงการ/ค่าบรรยาย, เช็กบ็อกซ์เอกสารแนบ (บัตรประชาชน, หักภาษี ณ ที่จ่าย + %, ใบเสร็จโรงแรม, ค่าน้ำมัน, อื่นๆ) และรวมยอดเงินจาก 5 ช่อง (`txtsum1`..`txtsum5`)
   - **`AC016` (ใบเคลียร์ Advance):** เลือกบริษัทในเครือได้ 8 แห่ง (`IK`, `IKI`, `CMT`, `P2W`, `Small`, `IKKraft`, `IKH`, `IKR`), อ้างอิงใบ Advance เดิม และเพิ่มรายการใบกำกับภาษีแบบ Master-Detail (`CMT_HR_Advance` + `CMT_HR_AdvanceDetail`)
   - **`Deathcert` & `Iden`:** แนบไฟล์ PDF สำเนามรณบัตรและสำเนาบัตรประชาชน (เก็บเป็น **Path ของไฟล์ PDF** ลง `CMT_HR_Inform.Deathcertpic` และ `CMT_HR_Inform.Idenpic` แล้วเปิดดูผ่าน DevExpress `PdfViewer`)

### 4.2 ระบบสวัสดิการเยี่ยมไข้พนักงาน (`Visiting` -> `WL007`, `GA004`, `TaxPic`, `LG006`, `HRM007`, `AC016`, `Medicalcer`)
1. ค้นหาพนักงานจาก `CMT_HR_Emp` แล้วเปิด **`WL007`** เพื่อบันทึกค่าใช้จ่ายในการเยี่ยมไข้, วันที่เยี่ยมไข้ และสาเหตุการป่วยลงตาราง `CMT_HR_VisitSick`
2. ออกเอกสารประกอบการเดินทางไปเยี่ยมไข้:
   - **`LG006` (ขออนุญาตใช้รถ):** ระบุรถ (`รถปิคอัพ` / `รถฮีโน่`), พนักงานขับรถ, รายชื่อผู้โดยสารสูงสุด 4 คน, ตารางบันทึกเลขไมล์เข้า-ออกของพนักงานขับรถ (`CMT_HR_ReqCarUserDetail`) และของ รปภ. หน้าป้อมยาม (`CMT_HR_ReqCarSerCheck`) *(หมายเหตุ: ปัจจุบันพบ Bug ใน `LG006` ทั้งจำนวนคอลัมน์ไม่ตรงค่า และไม่ได้เรียกบันทึกส่วน รปภ.)*
   - **`HRM007` (ขออนุญาตออกนอกสถานที่):** บันทึกเหตุผลการออกนอกสถานที่ (งานบริษัท / กิจส่วนตัว) และความเห็นผู้มีอำนาจ *(มี Bug บันทึกผิดตารางเป็น `CMT_HR_ReqCar`)*
   - **`AC016` & `TaxPic`:** เคลียร์เงินทดรองจ่าย และแนบไฟล์ PDF ใบกำกับภาษี/ใบรับเงินลง `CMT_HR_AdvanceDetail.CLAd_Pic`
   - **`Medicalcer`:** แนบไฟล์ PDF ใบรับรองแพทย์ลง `CMT_HR_VisitSick.CVS_Cerpic`

### 4.3 ระบบสวัสดิการอุทกภัย / อัคคีภัย (`Flood` -> `GA004`, `Housepic`, `Houseregis`)
1. บันทึกเรื่องผ่าน **`GA004`** ลงตาราง `CMT_HR_MEMO`
2. ค้นหาใบ MEMO จากหัวข้อเรื่อง (`GM_Href2`) เพื่อแนบหลักฐานประกอบลงตารางลูก `CMT_HR_MEMODETAIL`:
   - **`Housepic`:** แนบไฟล์รูปภาพบ้านได้สูงสุด 3 รูป (`GM_pic`, `GM_pic2`, `GM_pic3` เก็บเป็น Path แล้วแสดงด้วย `Image.FromFile`)
   - **`Houseregis`:** แนบไฟล์ PDF สำเนาทะเบียนบ้าน (`GM_Hregis` เก็บเป็น Path แล้วแสดงด้วย `PdfViewer`)

### 4.4 ระบบเสื้อฟอร์มพนักงาน, คลังเสื้อ, การจัดซื้อ และระเบียบสวัสดิการ (`Uniform`)
แบ่งเป็น 2 ส่วนหลักบนหน้าจอ `Uniform`:
1. **ส่วนพนักงานใหม่:**
   - **เอกสารระเบียบ PDF (`Welfarelist`, `Regularity`, `ReguUniform`):** ดึง Path ไฟล์ PDF จากตาราง `CMT_HR_WelfareListPDF` ตาม `WB_ID` (`WI_01`, `WI_02`, `WB_05`, `WB_13`) มาแสดงใน `PdfViewer`
   - **`WelfareRegis` (`FR-WL-003`):** เลือกพนักงาน (ค้นหาจากชื่อหรือกรองตามแผนก) + เลือกรายการเสื้อ/ไซส์จาก `CMT_HR_StockShirt` + ระบุจำนวนเบิก เพิ่มลงตารางแล้วบันทึกแบบ Master-Detail (`CMT_HR_WelfareRegis` สถานะเริ่มต้น `'N'` + `CMT_HR_WelfareRegisDetail`)
   - **`stock` & `Editstock`:** ดูยอดคงเหลือเสื้อใน `CMT_HR_StockShirt` และคลิกขวาเพื่อแก้ไขจำนวน/ไซส์/หน่วย
   - **ระบบอนุมัติจ่ายและแจ้งเตือนอีเมล (Orphan — `Aproveshirt` -> `Confirmshirt` -> `frmSendEmail`):** ตรวจสอบยอดเบิกเทียบสต็อก, เปลี่ยน `WR_status = 'Y'`, ตัดสต็อกใน `CMT_HR_StockShirt` และส่งอีเมล HTML แจ้งเตือนไปยัง `kulravee@carpetmaker.co.th`
2. **ส่วนพนักงานครบปี:**
   - **`EmpShirtres` (`FR-WL-011`):** แบบสำรวจและนับเสื้อฟอร์มพนักงาน ค้นหาพนักงานตามชื่อหรือแผนก เพิ่มลงตารางและบันทึกแบบ Master-Detail (`CMT_HR_ExploreShirt` สถานะ `'N'` + `CMT_HR_ExploreDetail`)
   - **`GA004`:** บันทึกข้อความขอจัดซื้อ/อนุมัติ
   - **`PO` & `Deli_note`:** บันทึก/แก้ไขใบสั่งซื้อเสื้อลง `CMT_HR_PO` และแนบไฟล์ PDF ใบส่งของลง `CMT_HR_PO.PO_Pdf`

### 4.5 ระบบนำเข้าข้อมูลจาก Excel และจัดการข้อมูลหลัก (Orphan Modules)
มี 4 โมดูลนำเข้าจากไฟล์ Excel (`.xls` / `.xlsx` อ่านจากชื่อ Sheet **`[DATA$]`** ด้วย OLEDB) ที่คอมไพล์อยู่ในโปรแกรมแต่ยังไม่ได้ผูกเข้าเมนูหลัก:
- **`Editemp` + `ManageEmp`:** จัดการ/นำเข้าข้อมูลพนักงาน -> `CMT_HR_Emp`
- **`ManageOT`:** นำเข้าข้อมูลเวลาทำงาน/OT -> `CMT_HR_Worktime`
- **`ManageShirt`:** นำเข้าสต็อกเสื้อและราคา -> `CMT_HR_StockShirt`
- **`dlgImportEmpTraining`:** นำเข้าคะแนนการอบรมพนักงาน 4 ส่วน -> `CMT_HR_Training_Emp`

### 4.6 รูปแบบการสร้างเลขที่เอกสารอัตโนมัติ (`GenCodeID_Withdraw`)
ฟอร์มเอกสาร 7 หน้า (`AC016`, `GA004`, `TR013`, `LG006`, `HRM007`, `WelfareRegis`, `EmpShirtres`) ใช้ตรรกะ SQL สร้างรหัสเอกสารรูปแบบเดียวกันคือ **`<Prefix 2 ตัว><YYYY><MM><Running 4 หลัก>`** (ความยาว 12 ตัวอักษร รีเซ็ตเลขรัน `0001` ทุกเดือน):

| Prefix | ตารางต้นทาง | คอลัมน์ | ตัวอย่างรูปแบบ | ฟอร์มที่ใช้ |
|---|---|---|---|---|
| `CA` | `CMT_HR_Advance` | `CLAd_GenID` | `CA2024080001` | `AC016` |
| `GM` | `CMT_HR_MEMO` | `GM_GenID` | `GM2024080001` | `GA004` |
| `RP` | `CMT_HR_Receipt` | `ReceiptID` | `RP2024080001` | `TR013` |
| `RC` | `CMT_HR_ReqCar` | `UC_GenID` | `RC2024080001` | `LG006` |
| `RQ` | `CMT_HR_Requestout` | `HM_GenID` | `RQ2024080001` | `HRM007` |
| `WR` | `CMT_HR_WelfareRegis` | `WR_genID` | `WR2024080001` | `WelfareRegis` |
| `WL` | `CMT_HR_ExploreShirt` | `WL_genID` | `WL2024080001` | `EmpShirtres` |

---

## 5. โครงสร้างฐานข้อมูล (Database Architecture & Reconstructed Schema)

### 5.1 การเชื่อมต่อฐานข้อมูล (Observed)
ระบบทั้งหมดเชื่อมต่อกับ **Microsoft SQL Server ที่ `192.168.0.33`** โดยใช้บัญชี `sa` (รหัสผ่านฝังแบบ Plaintext ในโค้ด — `[REDACTED]`) และมีจุดสำคัญคือ:
- ฟอร์ม HR Welfare ส่วนใหญ่เรียก `DBEngine.SQLExe(sql, "Data", "CMTBS")` ซึ่งเปิด Connection ไปที่ Database **`CMTBS`** แต่ตัวคำสั่ง SQL ระบุชื่อตารางแบบ 3-Part Name ชี้ข้ามฐานข้อมูลไปที่ **`SaleAccessDB.dbo.CMT_HR_*`** ทั้งหมด
- ฟอร์มที่เรียก `PMSModule.SqlQueryCARPET` (`PO`, `Editemp`, `Editstock`, `ManageEmp`, `ManageOT`, `ManageShirt`, `dlgImportEmpTraining`) เปิด Connection ไปที่ Database **`Carpet`** แล้วสั่ง Query ข้ามไปที่ **`SaleAccessDB.dbo.CMT_HR_*`** เช่นกัน
- ฟอร์มแนบเอกสาร PDF ที่เรียก `updateimg` (`Deathcert`, `Iden`, `Medicalcer`, `TaxPic`, `Deli_note`, `Houseregis`) เปิด `SqlConnection` ตรงไปยัง Database **`SaleAccessDB`**

> **สรุป:** ฐานข้อมูลจริงของระบบ HR Welfare คือ **`SaleAccessDB`** (Schema `dbo`) บน SQL Server `192.168.0.33` ประกอบด้วย **23 ตาราง** (prefix `CMT_HR_`) ส่วนฐานข้อมูล `CMTBS`, `Carpet`, `M5CM-AE-01` และไฟล์ `DBTEMP.sdf` เป็นการอ้างอิงเดิมจาก `Template_Program` (ใน `DataModule`, `PMSModule`, `Utility`, `GobolVar`)

### 5.2 แผนภาพความสัมพันธ์ข้อมูล (ER Diagram — Reconstructed)

> **หมายเหตุการแยกข้อเท็จจริง:** ชื่อตารางและคอลัมน์ด้านล่างเป็น **Observed** จากคำสั่ง SQL และ Crystal Report Formula ในไบนารี (แผนภาพ ER แสดงคอลัมน์สำคัญ ส่วนรายละเอียดครบทุกคอลัมน์อยู่ในหัวข้อ 5.3) ส่วนชนิดข้อมูล (Data Type), Primary Key (`PK`) และความสัมพันธ์ (`FK`) เป็น **Inferred** จากรูปแบบ SQL (`JOIN`, `WHERE`, `INSERT`, `Format`, `ToInteger`, `AutoID`) เนื่องจากไม่ได้เชื่อมต่อกับ SQL Server จริงเพื่ออ่าน `INFORMATION_SCHEMA`

```mermaid
erDiagram
    CMT_HR_Position ||--o{ CMT_HR_Emp : "PositionID (inferred)"
    CMT_HR_Emp ||--o{ CMT_HR_Inform : "Nameinform / EmpID (logical)"
    CMT_HR_Relation ||--o{ CMT_HR_Inform : "RelationID -> RelaStatus (inferred)"
    CMT_HR_Emp ||--o{ CMT_HR_VisitSick : "EmpName -> CVS_Name (logical)"
    CMT_HR_Emp ||--o{ CMT_HR_WelfareRegisDetail : "EmpID -> WR_empID (inferred)"
    CMT_HR_Emp ||--o{ CMT_HR_ExploreDetail : "EmpID -> WL_EmpID (inferred)"
    CMT_HR_Emp ||--o{ CMT_HR_Worktime : "EmpID (inferred)"
    CMT_HR_Emp ||--o{ CMT_HR_Training_Emp : "EmpID (inferred)"
    CMT_HR_Emp ||--o{ CMT_HR_Requestout : "EmpID -> HM_EmpID (inferred)"

    CMT_HR_WelfareRegis ||--o{ CMT_HR_WelfareRegisDetail : "WR_genID"
    CMT_HR_StockShirt ||--o{ CMT_HR_WelfareRegisDetail : "ProductID -> WR_productID"
    CMT_HR_ExploreShirt ||--o{ CMT_HR_ExploreDetail : "WL_GenID"

    CMT_HR_Advance ||--o{ CMT_HR_AdvanceDetail : "CLAd_GenID"
    CMT_HR_MEMO ||--o{ CMT_HR_MEMODETAIL : "GM_GenID"

    CMT_HR_ReqCar ||--o{ CMT_HR_ReqCarUserDetail : "UC_GenID"
    CMT_HR_ReqCar ||--o{ CMT_HR_ReqCarSerCheck : "UC_GenID"

    CMT_HR_Emp {
        int AutoID PK
        nvarchar EmpID UK
        nvarchar EmpName
        nvarchar Department
        nvarchar Position
        date Workdate
        nvarchar PositionID FK
        nvarchar Company
        nvarchar Gender
        nvarchar ID_Card
        int Yearservice
    }
    CMT_HR_Position {
        nvarchar PositionID PK
        nvarchar JopPosition
    }
    CMT_HR_Relation {
        nvarchar RelationID PK
        nvarchar RelationName
    }
    CMT_HR_Inform {
        int AutoID PK
        date DateInform
        nvarchar Nameinform
        nvarchar NameDeceased
        nvarchar Relationship
        date Datedied
        date Datecremation
        nvarchar Yearservice
        date Dateservice
        numeric Summoneyinform
        nvarchar RelaStatus FK
        nvarchar Level
        nvarchar Deathcertpic
        nvarchar Idenpic
    }
    CMT_HR_VisitSick {
        int AutoID PK
        nvarchar CVS_Name
        nvarchar CVS_Derpart
        int CVS_Amount
        date CVS_Date
        nvarchar CVS_Ref
        date CVS_Dateinsert
        nvarchar CVS_Cerpic
    }
    CMT_HR_Advance {
        nvarchar CLAd_GenID PK
        nvarchar CLAd_IKCheck
        nvarchar CLAd_CMTCheck
        date CLAd_Date
        nvarchar CLAd_IDADV
        nvarchar CLAd_Name
        nvarchar CLAd_Department
        nvarchar CLAd_RequestID
        nvarchar CLAd_Project
        int CLAd_Amountref
        date CLAd_Dateinfo
    }
    CMT_HR_AdvanceDetail {
        int AutoID PK
        nvarchar CLAd_GenID FK
        nvarchar CLAd_TaxID
        nvarchar CLAd_List
        numeric CLAd_Amount
        nvarchar CLAd_Pic
    }
    CMT_HR_MEMO {
        nvarchar GM_GenID PK
        nvarchar GM_Agency
        nvarchar GM_Href
        nvarchar GM_Href1
        nvarchar GM_Href2
        nvarchar GM_Text
        date Gm_Insertdate
    }
    CMT_HR_MEMODETAIL {
        int AutoID PK
        nvarchar GM_GenID FK
        nvarchar GM_Agency
        nvarchar GM_Href2
        date Gm_Insertdate
        nvarchar GM_pic
        nvarchar GM_pic2
        nvarchar GM_pic3
        nvarchar GM_Hregis
    }
    CMT_HR_Receipt {
        nvarchar ReceiptID PK
        nvarchar Receipt_Name
        nvarchar ProjectName
        datetime ProjectDate
        int SumReceipt
        date ReceiptDate
    }
    CMT_HR_ReqCar {
        nvarchar UC_GenID PK
        date UC_Indertdate
        date UC_Reqdate
        nvarchar UC_Reqtime1
        nvarchar UC_Reqtime2
        nvarchar UC_NameDriver
        nvarchar UC_ReqRef
        date DateEdite
    }
    CMT_HR_ReqCarUserDetail {
        nvarchar UC_GenID FK
        nvarchar ReqD_Carmeterin
        nvarchar ReqD_Carin
        nvarchar ReqD_Driverin
        nvarchar ReqD_Carmeterout
        nvarchar ReqD_Carout
        nvarchar ReqD_Driverout
    }
    CMT_HR_ReqCarSerCheck {
        nvarchar UC_GenID FK
        nvarchar ReqS_Carmeterin
        nvarchar ReqS_Carin
        nvarchar ReqS_Sercheckin
        nvarchar ReqS_Carmeterout
        nvarchar ReqS_Carout
        nvarchar ReqS_Sercheckout
    }
    CMT_HR_Requestout {
        nvarchar HM_GenID PK
        nvarchar HM_EmpID FK
        nvarchar HM_Name
        nvarchar HM_Position
        nvarchar HM_Department
        nvarchar HM_RefWork1
        nvarchar HM_RefWork2
        date DateAdd
    }
    CMT_HR_StockShirt {
        int AutoID PK
        nvarchar ProductID UK
        nvarchar Productdetail
        numeric Price
        nvarchar Size
        int Amount
        nvarchar Unit
    }
    CMT_HR_WelfareRegis {
        nvarchar WR_genID PK
        char WR_status
        date dateinform
    }
    CMT_HR_WelfareRegisDetail {
        nvarchar WR_genID FK
        nvarchar WR_empID FK
        nvarchar WR_empname
        nvarchar WR_depart
        nvarchar WR_position
        nvarchar WR_productID FK
        nvarchar WR_productdetail
        nvarchar WR_prosize
        int WR_Amount
    }
    CMT_HR_ExploreShirt {
        nvarchar WL_GenID PK
        char WL_status
        date dateinform
    }
    CMT_HR_ExploreDetail {
        nvarchar WL_GenID FK
        nvarchar WL_EmpID FK
        nvarchar WL_EmpName
        nvarchar WL_Empdepart
        nvarchar WL_Empposition
    }
    CMT_HR_PO {
        int AutoID PK
        nvarchar PO_ID
        nvarchar PO_Project
        nvarchar PO_Desscription
        nvarchar PO_Notes
        date PO_Date
        nvarchar PO_Pdf
    }
    CMT_HR_WelfareListPDF {
        nvarchar WB_ID PK
        nvarchar WB_Name
        nvarchar WB_PDF
    }
    CMT_HR_Worktime {
        nvarchar EmpID FK
        nvarchar Section
        date Workdate
        nvarchar Worktime
        nvarchar WorkSection
    }
    CMT_HR_Training_Emp {
        nvarchar EmpID FK
        nvarchar Training_ID PK
        nvarchar Emp_Score_Sec1
        nvarchar Emp_Score_Sec2
        nvarchar Emp_Score_Sec3
        nvarchar Emp_Score_Sec4
    }
```

---

### 5.3 พจนานุกรมข้อมูล (Data Dictionary) ครบทั้ง 23 ตารางใน `SaleAccessDB.dbo`

#### กลุ่ม A: ข้อมูลหลักพนักงานและตัวเลือกพื้นฐาน (Master Tables)

##### 1. `SaleAccessDB.dbo.CMT_HR_Emp` — ทะเบียนข้อมูลพนักงาน
- **ฟอร์มที่ใช้งาน:** `Died` (R), `Visiting` (R), `WL002` (R), `WL007` (R), `WelfareRegis` (R), `EmpShirtres` (R), `Editemp` (CRUD), `ManageEmp` (Upsert)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย / การใช้งาน |
|---|---|---|
| `AutoID` | `INT IDENTITY` (PK) | รหัสลำดับอัตโนมัติ (ใช้ใน `DELETE WHERE AutoID=...`) |
| `EmpID` | `NVARCHAR` (Unique Key) | รหัสพนักงาน |
| `EmpName` | `NVARCHAR` | ชื่อ-นามสกุลพนักงาน |
| `Department` | `NVARCHAR` | แผนก |
| `Position` | `NVARCHAR` | ตำแหน่ง/ส่วนงาน |
| `Workdate` | `DATE` / `DATETIME` | วันที่เริ่มงาน (format `yyyy/MM/dd`, ใช้คำนวณอายุงานใน `WL002`) |
| `PositionID` | `NVARCHAR` (FK -> `CMT_HR_Position`) | รหัสระดับตำแหน่ง (ใช้คำนวณเรตเงินช่วยเหลือ `1`, `2`, `3+` ใน `WL002`) |
| `Company` | `NVARCHAR` | สังกัดบริษัท (เช่น `'ชค.'` แยกสูตรคำนวณใน `WL002`) |
| `Gender` | `NVARCHAR` | เพศ |
| `ID_Card` | `NVARCHAR` | เลขบัตรประจำตัวประชาชน |
| `Yearservice` | `INT` / `NUMERIC` *(อาจเป็น Computed Column หรือคอลัมน์ใน DB)* | อายุงานเป็นปี (ถูก `SELECT` ใน `WL002.loadinform` แต่ไม่ได้ `INSERT/UPDATE` จาก `Editemp`/`ManageEmp`) |

##### 2. `SaleAccessDB.dbo.CMT_HR_Position` — ข้อมูลระดับตำแหน่งงาน
- **ฟอร์มที่ใช้งาน:** `WL002` (R), `Editemp` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `PositionID` | `NVARCHAR` / `INT` (PK) | รหัสระดับตำแหน่ง (`ValueMember`) |
| `JopPosition` | `NVARCHAR` | ชื่อตำแหน่ง/ระดับ (`DisplayMember`, สะกด `JopPosition`) |

##### 3. `SaleAccessDB.dbo.CMT_HR_Relation` — ข้อมูลความสัมพันธ์ญาติ (สำหรับสวัสดิการงานศพ)
- **ฟอร์มที่ใช้งาน:** `WL002` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `RelationID` | `NVARCHAR` / `INT` (PK) | รหัสความสัมพันธ์ (`ValueMember`) |
| `RelationName` | `NVARCHAR` | ชื่อความสัมพันธ์ เช่น บิดา/มารดา/คู่สมรส/บุตร (`DisplayMember`) |

##### 4. `SaleAccessDB.dbo.CMT_HR_WelfareListPDF` — เอกสารระเบียบและสิทธิสวัสดิการ (PDF Paths)
- **ฟอร์มที่ใช้งาน:** `Regularity` (R), `ReguUniform` (R), `Welfarelist` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `WB_ID` | `NVARCHAR` (PK) | รหัสเอกสารที่ถูกอ้างอิงในโค้ด: `'WI_01'` (กฏระเบียบ), `'WI_02'` (ระเบียบเสื้อฟอร์ม), `'WB_05'` (รถรับ-ส่ง), `'WB_13'` (น้ำดื่ม) |
| `WB_Name` | `NVARCHAR` | ชื่อเอกสาร |
| `WB_PDF` | `NVARCHAR` | **Path ของไฟล์ PDF** (เปิดด้วย `PdfViewer.LoadDocument`) |

---

#### กลุ่ม B: ระบบเงินช่วยเหลือฌาปนกิจศพและการเยี่ยมไข้

##### 5. `SaleAccessDB.dbo.CMT_HR_Inform` — บันทึกการแจ้งขอสวัสดิการฌาปนกิจศพ (FR-WL-002)
- **ฟอร์มที่ใช้งาน:** `WL002` (C), `Deathcert` (R/U), `Iden` (R/U), `ReportWL002` (R), `rptWL002` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `AutoID` | `INT IDENTITY` (PK) | รหัสลำดับอัตโนมัติ (ใช้ `WHERE AutoID` ตอนอัปเดต PDF) |
| `DateInform` | `DATE` | วันที่ได้รับแจ้ง (`yyyy/MM/dd`) |
| `Nameinform` | `NVARCHAR` | ชื่อพนักงานเจ้าของผู้เสียชีวิต |
| `NameDeceased` | `NVARCHAR` | ชื่อผู้เสียชีวิต |
| `Relationship` | `NVARCHAR` | ความสัมพันธ์ (ถ้าเป็นพนักงานเสียชีวิตเองเก็บ `'-'`) |
| `Datedied` | `DATE` | วันที่เสียชีวิต |
| `Datecremation` | `DATE` | วันที่กำหนดฌาปนกิจศพ |
| `Yearservice` | `NVARCHAR` | ข้อความอายุงาน (`X ปี Y เดือน Z วัน`) |
| `Dateservice` | `DATE` | วันที่เริ่มงานของพนักงาน |
| `Summoneyinform` | `NUMERIC` / `NVARCHAR` | ยอดเงินช่วยเหลือที่คำนวณได้ |
| `RelaStatus` | `NVARCHAR` | รหัสความสัมพันธ์ (`CmbRelation.SelectedValue`) |
| `Level` | `NVARCHAR` | รหัสระดับตำแหน่ง (`PositionID`) |
| `Deathcertpic` | `NVARCHAR` | Path ไฟล์ PDF สำเนามรณบัตร (อัปเดตจาก `Deathcert`) |
| `Idenpic` | `NVARCHAR` | Path ไฟล์ PDF สำเนาบัตรประชาชน (อัปเดตจาก `Iden`) |

##### 6. `SaleAccessDB.dbo.CMT_HR_VisitSick` — บันทึกสวัสดิการเยี่ยมไข้พนักงาน (FR-WL-007)
- **ฟอร์มที่ใช้งาน:** `WL007` (C), `Medicalcer` (R/U), `ReportWL007` (R), `rptWL007` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `AutoID` | `INT IDENTITY` (PK) | รหัสลำดับอัตโนมัติ |
| `CVS_Name` | `NVARCHAR` | ชื่อ-สกุลพนักงานที่ป่วย |
| `CVS_Derpart` | `NVARCHAR` | แผนก (สะกด `CVS_Derpart`) |
| `CVS_Amount` | `INT` / `NUMERIC` | ค่าใช้จ่ายในการเยี่ยมไข้ |
| `CVS_Date` | `DATE` | วันที่ไปเยี่ยมไข้ |
| `CVS_Ref` | `NVARCHAR` | สาเหตุการเจ็บป่วย |
| `CVS_Dateinsert` | `DATE` | วันที่บันทึกข้อมูล |
| `CVS_Cerpic` | `NVARCHAR` | Path ไฟล์ PDF ใบรับรองแพทย์ (อัปเดตจาก `Medicalcer`) |

---

#### กลุ่ม C: เอกสารกลาง บันทึกข้อความ การเงิน และใบรับเงิน

##### 7. `SaleAccessDB.dbo.CMT_HR_MEMO` — บันทึกข้อความภายใน (FR-GA-004)
- **ฟอร์มที่ใช้งาน:** `GA004` (C), `Housepic` (R), `Houseregis` (R), `ReportGA004` (R), `rptGA004` (R)
- **คอลัมน์ทั้งหมด 41 คอลัมน์ (Observed จาก `GA004.btnsave_Click`):**
  - **ส่วนหัวเอกสาร:** `GM_GenID` (PK, Prefix `GM`), `GM_Agency` (หน่วยงาน), `GM_Href` (เรียน), `GM_Href1` (สำเนาเรียน), `GM_Href2` (เรื่อง), `GM_Text` (ข้อความ), `Gm_Insertdate` (วันที่บันทึก)
  - **ระดับความเร่งด่วน (Boolean String `'True'`/`'False'`):** `CB_6day`, `CB_3day`, `CB_1day`, `CB_Harftday` *(สะกดตามโค้ด)*, `CB_Now`, `CB_Other`, `CB_Otherref` (ข้อความระบุอื่นๆ)
  - **การดำเนินการส่วนที่ 1:** `FT_Cbmanage` (โปรดจัดการ), `FT_Cbinto` (เก็บเข้าแฟ้ม), `FT_CbCallBack` (ติดต่อกลับ), `Calltime` (เวลาติดต่อกลับ), `FT_Cbapprove` (เพื่ออนุมัติ), `FT_Cbsento` (ส่งคืน), `GM_Sentoname` (ส่งอะไร), `FT_Cbcomment` (ขอความเห็น), `FT_Cblert` (แจ้งผู้เกี่ยวข้องภายใน), `GM_AlertTime` (เวลา), `GM_AlertDay` (วันที่)
  - **การดำเนินการส่วนที่ 2 (ผู้รับข่าวสาร):** `GM_Related` (ผู้เกี่ยวข้อง), `FT_CbAlertto` (บอกโดยตรง), `FT_CbAlertphone` (โทรศัพท์), `FT_CbAlertmeet` (ประชุมชี้แจง), `FT_CbAlertmorning` (Morning Talk), `FT_CbAlertOther` (อื่นๆ), `AlertOtherRef` (ข้อความระบุ), `Dateinfor` (เมื่อวันที่), `Timeinfor` (เวลา), `Otherreftext` (รายละเอียดเพิ่มเติม)
  - **ผู้ลงนาม:** `NameAlert`, `AlertPosition`, `DateSigneger` *(ผู้แจ้ง/ผู้ดำเนินการ)*, `NameAlertChk`, `PositionChk`, `DateChk` *(ผู้ตรวจสอบและอนุมัติปิด)*

##### 8. `SaleAccessDB.dbo.CMT_HR_MEMODETAIL` — ไฟล์แนบของ MEMO (รูปบ้าน/ทะเบียนบ้านกรณีอุทกภัย-อัคคีภัย)
- **ฟอร์มที่ใช้งาน:** `Housepic` (R/C/U), `Houseregis` (R/C)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `AutoID` | `INT IDENTITY` (PK) | รหัสลำดับอัตโนมัติ |
| `GM_GenID` | `NVARCHAR` (FK -> `CMT_HR_MEMO`) | เลขที่เอกสาร MEMO |
| `GM_Agency` | `NVARCHAR` | หน่วยงานที่ทำเรื่อง (คัดลอกมาเก็บซ้ำ Denormalized) |
| `GM_Href2` | `NVARCHAR` | หัวข้อเรื่อง (Denormalized) |
| `Gm_Insertdate` | `DATE` | วันที่ทำ MEMO |
| `GM_pic`, `GM_pic2`, `GM_pic3` | `NVARCHAR` | Path ไฟล์รูปถ่ายบ้าน 3 รูป (`Housepic`) |
| `GM_Hregis` | `NVARCHAR` | Path ไฟล์ PDF สำเนาทะเบียนบ้าน (`Houseregis`) |

##### 9. `SaleAccessDB.dbo.CMT_HR_Advance` — หัวเอกสารใบเคลียร์เงินทดรองจ่าย (FR-AC-016)
- **ฟอร์มที่ใช้งาน:** `AC016` (C), `TaxPic` (R), `ReportAC016` (R), `rptAC016` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `CLAd_GenID` | `NVARCHAR` (PK, Prefix `CA`) | เลขที่ใบ Clear Advance |
| `CLAd_IKCheck`, `CLAd_IKICheck`, `CLAd_CMTCheck`, `CLAd_P2WCheck`, `CLAd_SmallCheck`, `CLAd_IKKCheck`, `CLAd_IKHCheck`, `CLAd_IKRCheck` | `NVARCHAR` / `BIT` | เช็กบ็อกซ์เลือกบริษัทในเครือ 8 บริษัท (`'True'`/`'False'`) |
| `CLAd_Date` | `DATE` | วันที่เอกสาร |
| `CLAd_IDADV` | `NVARCHAR` | เลขที่ Clear ADV. (กรอกเอง) |
| `CLAd_Name` | `NVARCHAR` | ชื่อผู้เบิก |
| `CLAd_Department` | `NVARCHAR` | แผนก |
| `CLAd_RequestID` | `NVARCHAR` | อ้างอิงเลขที่ใบ Advance เดิม |
| `CLAd_Project` | `NVARCHAR` | ชื่องาน/โครงการ |
| `CLAd_Amountref` | `INT` / `NUMERIC` | จำนวนเงินที่ทดรองจ่ายไป |
| `CLAd_Dateinfo` | `DATE` | วันที่บันทึกข้อมูล |

##### 10. `SaleAccessDB.dbo.CMT_HR_AdvanceDetail` — รายละเอียดใบกำกับภาษีของใบเคลียร์ Advance
- **ฟอร์มที่ใช้งาน:** `AC016` (C), `TaxPic` (R/U)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `AutoID` | `INT IDENTITY` (PK) | รหัสลำดับอัตโนมัติ (ใช้ `WHERE AutoID` ใน `TaxPic.updateimg`) |
| `CLAd_GenID` | `NVARCHAR` (FK -> `CMT_HR_Advance`) | เลขที่ใบ Clear Advance |
| `CLAd_TaxID` | `NVARCHAR` | เลขที่ใบเสร็จ/ใบกำกับภาษี |
| `CLAd_List` | `NVARCHAR` | รายการค่าใช้จ่าย |
| `CLAd_Amount` | `NUMERIC` / `NVARCHAR` | จำนวนเงิน |
| `CLAd_Pic` | `NVARCHAR` | Path ไฟล์ PDF ใบกำกับภาษี/ใบรับเงิน (อัปเดตจาก `TaxPic`) |

##### 11. `SaleAccessDB.dbo.CMT_HR_Receipt` — ใบรับเงิน (FR-TR-013)
- **ฟอร์มที่ใช้งาน:** `TR013` (C), `ReportTR013` (R), `rptTR013` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `ReceiptID` | `NVARCHAR` (PK, Prefix `RP`) | เลขที่ใบรับเงิน |
| `Receipt_Name` | `NVARCHAR` | ชื่อผู้รับเงิน (ข้าพเจ้า) |
| `Receipt_Add`, `Receipt_Add1`..`Receipt_Add4` | `NVARCHAR` | ที่อยู่ 5 ช่อง (บ้านเลขที่, แขวง/ตำบล, เขต/อำเภอ, จังหวัด, รหัสไปรษณีย์) |
| `ProjectCheckDoc` | `NVARCHAR` (`'True'`/`'False'`) | เช็กบ็อกซ์ค่าบรรยาย/ค่าที่ปรึกษาโครงการ |
| `ProjectName`, `ProjectRef` | `NVARCHAR` | ชื่อโครงการ / ให้กับ |
| `ProjectDate` | `DATETIME` / `NVARCHAR` | วันและเวลาโครงการ (`yyyy/MM/dd HH:mm`) |
| `ProjectHour` | `NVARCHAR` | จำนวนชั่วโมงรวม |
| `ProjectDoc`, `Iden`, `Tax`, `HotelReceipt`, `OilReceipt`, `OtherReceipt`, `OtherDetail` | `NVARCHAR` (`'True'`/`'False'`) | เช็กบ็อกซ์เอกสารแนบ (เอกสารแนบ, บัตร ปชช., หักภาษี ณ ที่จ่าย, โรงแรม, น้ำมัน, อื่นๆ) |
| `TaxPer` | `NVARCHAR` | อัตราหักภาษี ณ ที่จ่าย (%) |
| `OtherDetailRef` | `NVARCHAR` | รายละเอียดอื่นๆ |
| `SumReceipt` | `INT` / `NUMERIC` | ยอดรวมเงินทั้งหมด (`txtsum1` + ... + `txtsum5`) |
| `ReceiptDate` | `DATE` | วันที่ออกใบรับเงิน |

---

#### กลุ่ม D: ระบบขอใช้รถและขอออกนอกสถานที่

##### 12. `SaleAccessDB.dbo.CMT_HR_ReqCar` — แบบขออนุญาตใช้รถ (FR-LG-006)
- **ฟอร์มที่ใช้งาน:** `LG006` (C), `ReportLG006` (R), `rptLG006` (R), *(และ `HRM007.insertHm` เขียนชื่อตารางผิดมาที่นี่)*
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `UC_GenID` | `NVARCHAR` (PK, Prefix `RC`) | เลขที่ใบขอใช้รถ |
| `UC_Indertdate` | `DATE` | วันที่เขียนคำร้อง *(สะกด `UC_Indertdate`)* |
| `UC_Reqdate` | `DATE` | วันที่ต้องการใช้รถ |
| `UC_Reqtime1`, `UC_Reqtime2` | `NVARCHAR` / `TIME` | ช่วงเวลาขอใช้รถ (เริ่มต้น–สิ้นสุด) |
| `UC_Ck_Pikup`, `UC_Ck_Truck` | `NVARCHAR` (`'True'`/`'False'`) | ประเภทรถ (รถปิคอัพ / รถฮีโน่) |
| `UC_Ck_Truckref` | `NVARCHAR` | ระบุรายละเอียดรถฮีโน่ |
| `UC_NameDriver` | `NVARCHAR` | ชื่อพนักงานขับรถ |
| `UC_ReqRef` | `NVARCHAR` | เหตุผลที่ขอใช้รถ |
| `UC_Caruser1`..`UC_Caruser4` | `NVARCHAR` | รายชื่อบุคคลที่ได้รับอนุญาตให้ไปกับรถ (สูงสุด 4 คน) |
| `DateEdite` | `DATE` | วันที่บันทึกข้อมูล |

##### 13. `SaleAccessDB.dbo.CMT_HR_ReqCarUserDetail` — บันทึกเลขไมล์พนักงานขับรถ (FR-LG-006)
- **ฟอร์มที่ใช้งาน:** `LG006` (C)
- **คอลัมน์:** `UC_GenID` (FK), `ReqD_Carmeterin`, `ReqD_Carin`, `ReqD_Driverin` (เลขไมล์/วันที่/ชื่อคนขับขาเข้า), `ReqD_Carmeterout`, `ReqD_Carout`, `ReqD_Driverout` (ขาออก)

##### 14. `SaleAccessDB.dbo.CMT_HR_ReqCarSerCheck` — บันทึก รปภ. หน้าป้อมยาม (FR-LG-006)
- **ฟอร์มที่ใช้งาน:** `LG006.insertSCdetail` *(โค้ดมีอยู่แต่ไม่ถูกเรียกใน `Savetbn_Click`)*
- **คอลัมน์:** `UC_GenID` (FK), `ReqS_Carmeterin`, `ReqS_Carin`, `ReqS_Sercheckin` (ขาเข้า), `ReqS_Carmeterout`, `ReqS_Carout`, `ReqS_Sercheckout` (ขาออก)

##### 15. `SaleAccessDB.dbo.CMT_HR_Requestout` — แบบขออนุญาตออกนอกสถานที่ (FR-HRM-007)
- **ฟอร์มที่ใช้งาน:** `HRM007` (GenID), `ReportHRM007` (R), `rptHRM007` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `HM_GenID` | `NVARCHAR` (PK, Prefix `RQ`) | รหัสใบคำร้อง |
| `HM_EmpID` | `NVARCHAR` (FK -> `CMT_HR_Emp`) | รหัสพนักงาน |
| `HM_Name` | `NVARCHAR` | ชื่อ-สกุล |
| `HM_Position` | `NVARCHAR` | ส่วนงาน/ตำแหน่ง *(ใน `HRM007.insertHm` สะกดผิดเป็น `HM_Positoin`)* |
| `HM_Department` | `NVARCHAR` | แผนก *(ใน `HRM007.insertHm` สะกดผิดเป็น `HM_Departmant`)* |
| `HM_RefWork1`, `HM_RefWork2` | `NVARCHAR` | เหตุผล (ไปปฏิบัติงานของบริษัท / ไปทำกิจส่วนตัว) |
| `HM_Ck_App`, `HM_Ck_Noapp`, `HM_Ck_NoappRef` | `NVARCHAR` | ผลการอนุมัติ (เห็นควรอนุมัติ / ไม่เห็นควรอนุมัติ / เหตุผล) |
| `HM_Ck_Inform` | `NVARCHAR` | รับทราบและบันทึกประวัติ |
| `DateAdd` | `DATE` | วันที่ยื่นคำร้อง |

---

#### กลุ่ม E: ระบบเสื้อฟอร์มพนักงาน คลังสต็อก และใบสั่งซื้อ PO

##### 16. `SaleAccessDB.dbo.CMT_HR_StockShirt` — คลังสินค้า/สต็อกเสื้อฟอร์มพนักงาน
- **ฟอร์มที่ใช้งาน:** `stock` (R), `Editstock` (U), `ManageShirt` (Upsert), `WelfareRegis` (R), `Confirmshirt` (R/U), `frmSendEmail` (R)
| คอลัมน์ | ชนิดข้อมูล (Inferred) | คำอธิบาย |
|---|---|---|
| `AutoID` | `INT IDENTITY` (PK) | รหัสลำดับอัตโนมัติ |
| `ProductID` | `NVARCHAR` (Unique Key) | รหัสสินค้า/เสื้อ |
| `Productdetail` | `NVARCHAR` | รายละเอียด/ประเภทเสื้อ |
| `Price` | `NUMERIC` | ราคาต่อหน่วย (นำเข้าผ่าน `ManageShirt`) |
| `Size` | `NVARCHAR` | ขนาดไซส์เสื้อ |
| `Amount` | `INT` | จำนวนคงเหลือในคลัง (ถูกตัดยอดใน `Confirmshirt.Cutstock`) |
| `Unit` | `NVARCHAR` | หน่วยนับ |

##### 17. `SaleAccessDB.dbo.CMT_HR_WelfareRegis` — หัวเอกสารลงทะเบียนรับสวัสดิการพนักงานใหม่ (FR-WL-003)
- **ฟอร์มที่ใช้งาน:** `WelfareRegis` (C), `Aproveshirt` (R), `Confirmshirt` (U), `ReportWL003` (R), `rptWL003` (R)
- **คอลัมน์:** `WR_genID` (PK, Prefix `WR`), `WR_status` (`'N'` = รออนุมัติ, `'Y'` = อนุมัติจ่ายแล้ว), `dateinform` (`DATE`)

##### 18. `SaleAccessDB.dbo.CMT_HR_WelfareRegisDetail` — รายละเอียดรายการเบิกเสื้อพนักงานใหม่
- **ฟอร์มที่ใช้งาน:** `WelfareRegis` (C), `Aproveshirt` (R), `Confirmshirt` (R), `frmSendEmail` (R)
- **คอลัมน์:** `WR_genID` (FK -> `CMT_HR_WelfareRegis`), `WR_empID`, `WR_empname`, `WR_depart`, `WR_position`, `WR_productID` (FK -> `CMT_HR_StockShirt`), `WR_productdetail`, `WR_prosize`, `WR_Amount` (`INT`)

##### 19. `SaleAccessDB.dbo.CMT_HR_ExploreShirt` — หัวเอกสารแบบสำรวจและนับเสื้อฟอร์มพนักงานครบปี (FR-WL-011)
- **ฟอร์มที่ใช้งาน:** `EmpShirtres` (C), `ReportWL011` (R), `rptWL011` (R)
- **คอลัมน์:** `WL_GenID` (PK, Prefix `WL`), `WL_status` (`'N'`), `dateinform` (`DATE`)

##### 20. `SaleAccessDB.dbo.CMT_HR_ExploreDetail` — รายชื่อพนักงานในใบสำรวจเสื้อฟอร์ม
- **ฟอร์มที่ใช้งาน:** `EmpShirtres` (C)
- **คอลัมน์:** `WL_GenID` (FK -> `CMT_HR_ExploreShirt`), `WL_EmpID`, `WL_EmpName`, `WL_Empdepart`, `WL_Empposition`

##### 21. `SaleAccessDB.dbo.CMT_HR_PO` — ใบสั่งซื้อเสื้อฟอร์ม (Purchase Order) & ใบส่งของ
- **ฟอร์มที่ใช้งาน:** `PO` (R/C/U), `Deli_note` (R/U)
- **คอลัมน์:** `AutoID` (PK), `PO_ID` (เลขที่ PO), `PO_Project`, `PO_Desscription` *(สะกดตัว s สองตัวตามโค้ด)*, `PO_Notes`, `PO_Date` (`DATE`), `PO_Pdf` (Path ไฟล์ PDF ใบส่งของ)

---

#### กลุ่ม F: ระบบนำเข้าเวลาทำงานและประวัติการอบรม (Orphan Import Tables)

##### 22. `SaleAccessDB.dbo.CMT_HR_Worktime` — ข้อมูลเวลาทำงาน / OT (นำเข้าจาก Excel)
- **ฟอร์มที่ใช้งาน:** `ManageOT` (Upsert)
- **คอลัมน์:** `EmpID` (FK), `Section`, `Workdate` (`DATE`), `Worktime` (`HH:mm`), `WorkSection`

##### 23. `SaleAccessDB.dbo.CMT_HR_Training_Emp` — คะแนนการฝึกอบรมพนักงาน (นำเข้าจาก Excel)
- **ฟอร์มที่ใช้งาน:** `dlgImportEmpTraining` (Upsert)
- **คอลัมน์:** `EmpID` (FK), `Training_ID` (รหัสหลักสูตรอบรม), `Emp_Score_Sec1`, `Emp_Score_Sec2`, `Emp_Score_Sec3`, `Emp_Score_Sec4`

---

### 5.4 ตารางฐานข้อมูลเก่าที่ติดมาจาก `Template_Program` (ไม่ได้ใช้ใน HR Welfare)
- ใน `DataModule` (438 เมธอด), `PMSModule`, `Utility` มีการอ้างอิงตารางระบบผลิตพรมและระบบ ERP เดิมใน **`CMTBS`** และ **`Carpet`** กว่า ~198 ตาราง เช่น `USERS`, `GROUPUSER`, `DOCPREFIX`, `DESIGNS`, `RAWMAT`, `DYEDOCHEADER`, `SPUNDATA`, `PMS_Main`, `PMS_SCHEDULING_STD_TIME`, `JOB_EMP_LISTVIEW`, `LG_DOC_VIEW`, `PERFORM_TIMETABLE`, `PRODUCT`, `RECEIPTID` และ SQL Server CE `DBTEMP.sdf`
- จาก Call Graph ของ REA ยืนยันว่า **ไม่มีหน้าจอ HR Welfare ใดเรียกใช้ตารางโรงงานพรมหรือ `DBTEMP.sdf` เหล่านี้เลย**

---

## 6. ระบบรายงาน Crystal Reports (`RPT\*.rpt`)

โฟลเดอร์ `D:\cmt\CMT_HR_Welfare\RPT\` มีไฟล์รายงาน Crystal Reports รูปแบบ OLE2 Compound File (`D0 CF 11 E0`) ทั้งหมด **9 ฉบับ**:

| ไฟล์ `.rpt` | ขนาด (B) | ฟอร์มที่โหลด | ตารางหลักตาม Selection Formula | ลักษณะการกรองรายงาน | สตรีมภายใน OLE2 (Observed) |
|---|---:|---|---|---|---|
| `ReportAC016.rpt` | 13,312 | `rptAC016` | `CMT_HR_Advance` | รายใบ (`CLAd_GenID`) | `Contents`, `QESession` (`QENG`), `ReportInfo`, `SummaryInformation` |
| `ReportGA004.rpt` | 19,968 | `rptGA004` | `CMT_HR_MEMO` | รายใบ (`GM_GenID`) | `Contents`, `DataSourceManager`, `QESession`, `SavedRecordsStream`, `TotallerStream` *(มี Saved Data ฝังอยู่)* |
| `ReportHRM007.rpt` | 12,800 | `rptHRM007` *(และ `rptLG006` เรียกผิดมาที่นี่!)* | `CMT_HR_Requestout` | รายใบ (`HM_GenID`) | `Contents`, `DataSourceManager`, `QESession`, `ReportParametersStream` |
| `ReportLG006.rpt` | 9,216 | *(ไม่ได้ถูกโหลดเพราะ `rptLG006` ชี้ผิดไฟล์)* | `CMT_HR_ReqCar` *(ตามชื่อและฟอร์ม `rptLG006`)* | รายใบ (`UC_GenID`) | `Contents`, `DataSourceManager`, `QESession` (64B) |
| `ReportTR013.rpt` | 13,312 | `rptTR013` | `CMT_HR_Receipt` | รายใบ (`ReceiptID`) | `Contents`, `QESession`, `ReportInfo` |
| `ReportWL002.rpt` | 10,752 | `rptWL002` | `CMT_HR_Inform` | ช่วงวันที่ (`DateInform`) | `Contents`, `QESession`, `ReportInfo` |
| `ReportWL003.rpt` | 12,800 | `rptWL003` | `CMT_HR_WelfareRegis` | รายใบ (`WR_genID`) | `Contents`, `DataSourceManager`, `QESession`, `SavedRecordsStream` *(มี Saved Data)* |
| `ReportWL007.rpt` | 12,288 | `rptWL007` | `CMT_HR_VisitSick` | ช่วงวันที่ (`CVS_Dateinsert`) | `Contents`, `DataSourceManager`, `QESession`, `SavedRecordsStream`, `MemoValuesStream` *(มี Saved Data)* |
| `ReportWL011.rpt` | 13,312 | `rptWL011` | `CMT_HR_ExploreShirt` | รายใบ (`WL_GenID`) | `Contents`, `DataSourceManager`, `QESession`, `SavedRecordsStream` *(มี Saved Data)* |

> **ข้อจำกัดของการตรวจไฟล์ `.rpt`:** สตรีม `Contents`, `DataSourceManager`, `QESession` (`QENG`) และ `SavedRecordsStream` ถูกบีบอัด/เข้ารหัสด้วยรูปแบบไบนารีเฉพาะของ SAP Crystal Reports (`fc 00 ff ff 07 ...`) จึงไม่ได้ถอดรหัสโครงสร้าง Layout/Field List ภายในไฟล์ `.rpt` โดยตรง (ไม่มีการโหลด `CrystalDecisions.*.dll` เพื่อรันโค้ดเป้าหมาย) ข้อมูลตารางและคอลัมน์ของรายงานจึงอ้างอิงจาก RecordSelectionFormula ใน `CMT_HRWelfare.exe`

---

## 7. ระบบอัปเดตอัตโนมัติ (`GetUpdate.exe`) และประวัติเวอร์ชัน

### 7.1 กลไกการทำงานของ `GetUpdate.exe` (Observed จาก CIL `GetUpdate.update.update_Load`)
1. Startup Form คือ `GetUpdate.update` (`อัพเดตรโปรแกรม`) — ส่วน `GetUpdate.Form1` เป็นโค้ดเก่าที่ค้างมาจากระบบ CRM (`\\192.168.0.35\CMT_Installer\CRM\UPDATE\CRM.exe`) และไม่ได้ถูกเรียกใช้
2. เปรียบเทียบเวลาแก้ไขล่าสุด (`File.GetLastWriteTime`) ระหว่าง:
   - ปลายทางบนเซิร์ฟเวอร์: `\\192.168.0.33\CMT_program\UPDATE\CMT_HR_Welfare\CMT_HRWelfare.exe`
   - ไฟล์ในเครื่องปัจจุบัน: `<StartupPath>\CMT_HRWelfare.exe`
3. หากไฟล์บนเซิร์ฟเวอร์ใหม่กว่า จะคัดลอกโฟลเดอร์ย่อยทั้งหมด **(ยกเว้นโฟลเดอร์ชื่อ `UMG`)** และคัดลอกไฟล์ทั้งหมดมาทับใน `<StartupPath>`
4. หากอัปเดตไม่สำเร็จ จะแสดงกล่องข้อความยืนยัน (`โปรแกรมไม่สามารถอัปเดตเวอร์ชั่นได้ คุณต้องการที่จะทำงานบนเวอร์ชั่นปัจจุบันหรือไม่`)
5. สุดท้ายสั่ง `Process.Start("<StartupPath>\CMT_HRWelfare.exe")` แล้วปิดตัวเอง
6. ไฟล์ `GET UPDATE.exe` (2024-08-28 10:20) กับ `GetUpdate.exe` (2024-08-28 10:25) มี IL ของ `update_Load` และ `Form1_Load` ตรงกัน 100% ต่างกันเฉพาะ MVID/Build Timestamp

### 7.2 วิวัฒนาการของเวอร์ชันที่พบในโฟลเดอร์
| บิลด์ | Target Framework | จำนวน Types | จำนวน Forms | สิ่งที่เปลี่ยนแปลง |
|---|---|---:|---:|---|
| `Template_Program.exe` (2019-08-13) | .NET 4.5.2 | 40 | 6 (Base Dialogs + MenuMain) | แม่แบบระบบบริษัทเดิม (`DBEngine`, `DataModule`, `PMSModule`, `Utility`) |
| `app.publish\CMT_HRWelfare.exe` (2024-07-26) | .NET 4.6.1 | 76 | 42 | ระบบเงินช่วยเหลือ (`Died`), เยี่ยมไข้ (`Visiting`), อุทกภัย (`Flood`), จัดการข้อมูล (`Manage*`), สต็อกเสื้อ (`stock`) และรายงาน 7 ตัว |
| `CMT_HRWelfare.exe` (2024-08-14, ปัจจุบัน) | .NET 4.7.2 | 95 | **61 (+19 หน้า)** | เพิ่มระบบ **เสื้อฟอร์มพนักงานครบวงจร** (`Uniform`, `WelfareRegis`, `EmpShirtres`, `Aproveshirt`, `Confirmshirt`, `frmSendEmail`, `PO`, `Deli_note`, `Regularity`, `ReguUniform`, `Welfarelist`, `ReportWL003`, `rptWL003`, `ReportWL011`, `rptWL011`) และ **4 หน้า Hub รายงาน** (`ReportMainDeid`, `ReportMainVisit`, `ReportMainFlood`, `ReportManiUniform`) |

---

## 8. จุดบกพร่อง (Bugs), ฟีเจอร์ที่ยังไม่เชื่อมต่อ และความเสี่ยงด้านความปลอดภัย

### 8.1 จุดบกพร่องร้ายแรงในโค้ด (Observed 100% จาก CIL)
| ระดับ | ตำแหน่ง | รายละเอียดจุดบกพร่องที่ยืนยันจาก CIL |
|---|---|---|
| **Critical** | `HRM007.insertHm` | (1) สั่ง `INSERT INTO CMT_HR_ReqCar` **ผิดตาราง** (ควรเป็น `CMT_HR_Requestout`), (2) สะกดชื่อคอลัมน์ผิด `HM_Positoin`, `HM_Departmant`, (3) สลับช่อง `txtname` ลง `HM_EmpID` และ `txtempid` ลง `HM_Name`, (4) ส่งข้อความ Label (`Ckinform.Text`) แทนสถานะเช็กบ็อกซ์ (`Checked`) ลง `HM_Ck_Inform` |
| **Critical** | `LG006.insertmain` & `Savetbn_Click` | (1) คำสั่ง `INSERT INTO CMT_HR_ReqCar` ระบุ **15 คอลัมน์ แต่ส่งค่าใน `VALUES` เพียง 13 ค่า** (ขาดวันที่เขียน/วันที่ขอใช้ 1 ช่อง และ `UC_Reqtime2`) ทำให้ SQL Error ทันทีเมื่อบันทึก, (2) `Savetbn_Click` **ไม่เคยเรียก `insertSCdetail()`** ทำให้บันทึก รปภ. ไม่ถูกเซฟลง `CMT_HR_ReqCarSerCheck`, (3) ใน `insertSCdetail()` อ้างอิงคอลัมน์กริดขาออกผิดชื่อ (`meterout`/`dateout`/`Nameuseout` แทน `Sermeterout`/`Serdateout`/`Sernameout`) |
| **Critical** | `Editemp.btninsert_Click` | (1) เช็กพนักงานซ้ำด้วย `txtempid.ToString()` (ได้สตริง `"System.Windows.Forms.TextBox, Text: ..."`) แทน `txtempid.Text`, (2) คำสั่ง `INSERT` **ลืมเครื่องหมายจุลภาค (`,`) คั่นระหว่างค่าใน `VALUES`** (`'val1''val2'...`) ทำให้ SQL Syntax Error, (3) ใส่ `cmbposition.ValueMember` (ได้คำว่า `"PositionID"`) แทน `SelectedValue` |
| **Critical** | `ReportHRM007.dgdetail_CellContentDoubleClick` | อ่านค่าเซลล์ `'GM_GenID'` ทั้งที่คอลัมน์ในกริดชื่อ `'HM_GenID'` ทำให้เกิด `ArgumentException` เมื่อดับเบิลคลิกแถวเพื่อออกรายงาน |
| **High** | `rptLG006.LoadReportDate` | โหลดไฟล์ `\RPT\ReportHRM007.rpt` แทน `\RPT\ReportLG006.rpt` แต่ส่ง Selection Formula ของตาราง `CMT_HR_ReqCar.UC_GenID` |
| **High** | `GA004.btnsave_Click` | เมื่อไม่ได้ติ๊ก `CbCallBack` หรือ `Cblert` โค้ดรัน `Conversions.ToDate("")` ซึ่งจะเกิด `InvalidCastException` ตอนกดบันทึก |
| **High** | `Confirmshirt.btnapprove_Click` & `Cutstock` | (1) `Cutstock()` สั่ง `Amount = Amount - 1` ตลอด (ไม่หักตาม `WR_Amount`) และอ่านจาก `dgdetail.CurrentRow` แทนแถวที่ `i` ในลูป, (2) ถ้ายอดเบิกเกินสต็อก แม้แจ้งเตือนแล้วก็ยังเปิด `frmSendEmail` ส่งเมลต่อ, (3) `frmSendEmail.SendEmail` แสดงยอดคงเหลือ `Amount` แทนจำนวนเบิก `WR_Amount` ในตารางอีเมล, (4) ปุ่ม `ไม่อนุมัติ` (`btnunapp`) ไม่มีโค้ด |
| **Medium** | `WL002.Ckrelation_CheckedChanged` | เมื่อติ๊กเปลี่ยนสถานะญาติเสียชีวิต เรียก `Sumwelfare()` เสมอโดยไม่ตรวจ `Company = 'ชค.'` (ไม่ได้เรียก `sumnon()`) |
| **Medium** | `ReportMainFlood` | ปุ่ม `REPORT-FRGA004` (`btnga004`) ไม่มี Click Handler ทำให้กดแล้วไม่มีอะไรเกิดขึ้น |
| **Medium** | `rptTR013.LoadReportDate` | เมธอดที่ยังไม่ถูกเรียกใช้กรอง `{CMT_HR_Inform.ReceiptDate}` ผิดตาราง (ควรเป็น `CMT_HR_Receipt`) |
| **Medium** | การเก็บไฟล์แนบทั้งหมด (`Deathcert`, `Iden`, `Medicalcer`, `TaxPic`, `Deli_note`, `Housepic`, `Houseregis`) | เก็บเป็น **Local/UNC File Path String** ลงฐานข้อมูลโดยตรง ไม่ได้อัปโหลดไฟล์ไปยังเซิร์ฟเวอร์กลางหรือเก็บเป็น Binary หากผู้ใช้เลือกไฟล์จากไดรฟ์เครื่องตัวเอง (`C:\...`, `D:\...`) เครื่องอื่นจะเปิดดูไม่ได้ |

### 8.2 ฟีเจอร์ที่ยังไม่ได้เปิดใช้งาน / ยังทำไม่เสร็จ (Incomplete / Unwired Features)
1. **ระบบ Login & Role Permission ใน `Main`:** มี UI ช่องกรอก Username/Password และปุ่ม `Sign in` / `ออกจากระบบ` แต่วางไว้เฉย ๆ ไม่มี Event Handler — เปิดโปรแกรมแล้วกดเข้าได้ทุกหน้าโดยไม่ต้องล็อกอิน (และไม่เรียก `Utility.UserVerify`)
2. **ระบบตรวจสุขภาพประจำปี:** มีปุ่ม `ตรวจสุขภาพประจำปี` (`SimpleButton3`) และ `รายงานตรวจสุขภาพประจำปี` (`SimpleButton4`) บนหน้า `Main` แต่ยังไม่มีฟอร์มและไม่มี Event Handler
3. **ระบบอนุมัติจ่ายเสื้อ (`Aproveshirt` -> `Confirmshirt` -> `frmSendEmail`):** เขียนโค้ดไว้ครบแล้วแต่ยังไม่มีปุ่มเชื่อมจาก `Main` หรือ `Uniform`
4. **ระบบจัดการพนักงาน/นำเข้าข้อมูล Excel (`Editemp`, `ManageEmp`, `ManageOT`, `ManageShirt`, `dlgImportEmpTraining`):** ไม่มีปุ่มเชื่อมจากหน้า `Main`

### 8.3 ความเสี่ยงด้านความปลอดภัย (Security Findings — Observed)
1. **Hardcoded Plaintext Credentials (ระดับ Critical):**
   - **SQL Server (`sa`):** ฝังรหัสผ่านแบบ Plaintext สำหรับ `Server=192.168.0.33; User Id=sa; Password=[REDACTED]` ในหลายจุด ได้แก่ `GobolVar`, `DBEngine.SQLExe`, `PMSModule.GetConnection*`, เมธอด `updateimg` ของ 6 ฟอร์ม และ `SetDatabaseLogon` ใน `rpt*` ทั้ง 9 ฟอร์ม
   - **SMTP Email Accounts:** ฝังรหัสผ่านแบบ Plaintext สำหรับ `hrsend@carpetmaker.co.th` (ใน `frmSendEmail.SendEmail`) และ `infocmt@carpetmaker.co.th` (ใน `PMSModule.SendMain`) บนเซิร์ฟเวอร์ `mail.carpetmaker.co.th`
2. **SQL Injection ทั่วทั้งระบบ (ระดับ Critical):**
   - เกือบทุกคำสั่ง `SELECT`, `INSERT`, `UPDATE`, `DELETE` ในฟอร์ม HR Welfare ใช้การต่อสตริง (`String.Concat`) กับค่าจาก `TextBox` / `DataGridView` โดยตรงโดยไม่ใช้ `SqlParameter` และไม่ Escape เครื่องหมาย `'` (แม้แต่ในเมธอด `updateimg` ที่ใช้ `@1` ก็ยังต่อสตริง `WHERE AutoID = '...'` ตรง ๆ)
3. **ไม่มีการยืนยันตัวตนและกำหนดสิทธิ์ (Missing Authentication / Authorization):**
   - แอปพลิเคชันใช้บัญชี `sa` ร่วมกันทั้งระบบและไม่มีระบบล็อกอินที่ทำงานจริง ผู้ใช้ทุกคนสามารถเข้าถึงข้อมูลพนักงาน, บัตรประชาชน, มรณบัตร, ใบรับรองแพทย์ และแก้ไขคลังสินค้าได้ทั้งหมด
4. **Auto-Updater ผ่าน SMB Share โดยไม่มีการตรวจลายเซ็นดิจิทัล:**
   - `GetUpdate.exe` คัดลอกไฟล์ `.exe`/`.dll` จาก `\\192.168.0.33\CMT_program\UPDATE\CMT_HR_Welfare` โดยเช็กเฉพาะ `LastWriteTime` และสั่งรันทันทีโดยไม่ตรวจสอบ Authenticode Signature หรือ SHA-256

---

## 9. หลักฐาน REA (Evidence Ledger), ขอบเขต และข้อจำกัด (Unknowns)

### 9.1 รายการหลักฐานจาก REA (`rea@7.1.0`)
| เป้าหมาย | SHA-256 | Operation | REA Evidence ID | Coverage |
|---|---|---|---|---|
| `CMT_HRWelfare.exe` | `66421792e2f8c0902c1319f76fda23bce4bf6ce39014464ac7f0bb7876f6b92e` | `inspect_managed_artifact` | `ev_a4d5d566df975c94229943f2e72da77f674c63c35bb6f2015eb2eb554cbe903f` | Complete |
| `CMT_HRWelfare.exe` | `66421792e2f8c0902c1319f76fda23bce4bf6ce39014464ac7f0bb7876f6b92e` | `inspect_managed_members` (รวม `#US` User Strings ครบ) | `ev_1f4b7d8a3679b7a4b92094c1d65e5bee1997b4859d04b772836a2690d0e4aef8` | Complete (`user_strings: complete`) |
| `app.publish\CMT_HRWelfare.exe` | `7c3b14481fac6ca8a05101b98ef4ecffab1b36d197d89b7cff7a67d22647387c` | `inspect_managed_members` | `ev_9e5b7c3099baf94b75a0753c524beea54d9be1890c44428dbeb0f61fe8ff3473` | Complete |
| `Template_Program.exe` | `49486be54c1bea0541cd1258109a6b92725e55b8832ade913ddeb5b6a8e77feb` | `inspect_managed_members` | `ev_bb22b04dba947581e0ca75a1d019648a3e63482277844ac71b8e512bbf2d93e1` | Complete |
| `GetUpdate.exe` | `797409c11a74b5358d7da2e928d7de60e4f7128ed94557250f80cf18151ccbc0` | `inspect_managed_members` | `ev_55c593b1b3d9048099871c947e5e82d3ec330243faf9464c91e4646befea38c4` | Complete |
| `GET UPDATE.exe` | `9bf48e43cb79ec5dc7663deab7c21606dff4dd67d7c273dc1b705dfe314cfb6e` | `inspect_managed_members` | `ev_b6ce858b49556e127cff0e4fb6f2e1d66b37163cf3380f695c6f5fea238d3389` | Complete |
| `D:\cmt\CMT_HR_Welfare` (Directory metadata) | `snapshot_sha256: 9cd2af7e2972c49a47549444338389cd0c515c1385b303ebbdd9c262962f7151` | `inspect_desktop_application` (partial metadata) | `ev_3bd935e44d7f40e49be05d9bfa5ac016ea55bc9bee50216cbc3667addcf3cdd9` | Directory inventory |

- **หลักฐานเสริมจากการอ่านแบบ Read-Only (Non-REA Local Parsers):**
  - แยกโครงสร้างสตรีม OLE2 ของไฟล์ `RPT\*.rpt` ทั้ง 9 ฉบับ (ยืนยัน Header `D0 CF 11 E0`, สตรีม `QENG` และ `SavedRecordsStream`)
  - ดึงรายการ Path ไฟล์ซอร์สโค้ด `.vb` จาก `CMT_HRWelfare.pdb`, `GetUpdate.pdb`, `Template_Program.pdb`

### 9.2 ข้อจำกัดและสิ่งที่ยังไม่ทราบ (Unknowns)
1. **Live SQL Server Schema (`192.168.0.33\SaleAccessDB`):** การวิเคราะห์นี้ทำแบบ Offline Static Analysis เท่านั้น จึงไม่ได้ตรวจสอบชนิดข้อมูลจริง (`VARCHAR(n)` vs `NVARCHAR(n)`), Constraint (`PRIMARY KEY`, `FOREIGN KEY`, `DEFAULT`, `NULLABLE`), Index, Trigger, View หรือ Stored Procedure ที่อาจอยู่บนเซิร์ฟเวอร์จริง รวมถึงคอลัมน์เพิ่มเติมที่โค้ดไม่ได้ `SELECT`/`INSERT` (เช่น `CMT_HR_Emp.Yearservice` ซึ่งเป็น Computed Column หรือคอลัมน์ปกติ)
2. **เนื้อหาภายในสตรีมบีบอัดของ Crystal Reports (`.rpt`):** สตรีม `Contents` และ `QESession` ใช้การบีบอัดเฉพาะของ SAP Crystal Reports จึงไม่สามารถตรวจสอบชื่อฟิลด์/Formula ภายในตัวไฟล์ `.rpt` ได้โดยไม่รัน Crystal Reports SDK (ซึ่งอาจมีการ Join ตารางเพิ่มในระดับรายงาน เช่น `CMT_HR_WelfareRegis` + `CMT_HR_WelfareRegisDetail` ใน `ReportWL003.rpt`)
3. **พฤติกรรม Runtime จริง:** ไม่มีการรัน `CMT_HRWelfare.exe` หรือ `GetUpdate.exe` และไม่ได้เข้าถึง Network Share `\\192.168.0.33\CMT_program\UPDATE\CMT_HR_Welfare`
