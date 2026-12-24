# โครงสร้างโปรเจกต์: ระบบสวัสดิการพนักงาน (cmt-hr-welfare)

> สถานะ: **สร้างครบตามแผนแล้ว** (22 ธ.ค. 2569) และปรับหน้าตาใหม่ทุกหน้าแล้ว (23 ธ.ค. 2569) เอกสารนี้ตรงกับโค้ดปัจจุบัน ถ้าแก้โครงสร้างให้แก้ที่นี่ด้วย
> อ้างอิงจาก: `sql/hr_welfare_db.sql` (21 ตาราง 6 view), `Design.md`, โค้ดปัจจุบันใน `client/` และ `server/`, skill ใน `server/.claude/skills`, `docs/CMT_HR_Welfare_Analysis.md`

## 1. ภาพรวม

| ส่วน | ใช้อะไร (ติดตั้งแล้ว) | หน้าที่ |
|---|---|---|
| `client/` | React 19, Vite, React Router 8, TanStack Query, React Hook Form, Tailwind 4, axios | หน้าจอทั้งหมด |
| `server/` | NestJS 12 (ESM), Prisma 7 + adapter MariaDB, class-validator | API ที่ `/api/...` และกฎธุรกิจ |
| `sql/` | MySQL 8 ฐานข้อมูล `hr_welfare_db` | `hr_welfare_db.sql` คือโครงสร้างตารางตัวจริงพร้อมข้อมูลพนักงาน แก้ที่นี่ก่อนแล้วจึง `prisma db pull` ส่วน `update_*.sql` ใช้ปรับฐานข้อมูลที่สร้างไว้แล้วให้ตรง |
| `docker-compose.yml` | Docker: client (nginx) และ server (Bun 1.4.5) | deploy ด้วย Dokploy ส่วน MySQL อยู่นอก compose ดูหัวข้อ 9 |
| `.claude/` | skill `impeccable` 4.13.20 (ติดตั้งด้วย `npx impeccable install`) | ช่วย Claude ออกแบบและตรวจ UI ของ `client/` เรียกด้วย `/impeccable` |

มีทั้งหมด **21 หน้าหลัก + 6 หน้าพิมพ์ + 3 หน้าข้อผิดพลาด** และ **28 popup**

วิธีติดตั้งและเริ่มใช้งานอยู่ในหัวข้อ 9

## 2. กติกา: เมื่อไรใช้ page เมื่อไรใช้ popup

| ใช้ | เมื่อ |
|---|---|
| **Page to page** (มี URL ของตัวเอง) | เป็นรายการหลักของเมนู / ฟอร์มยาวหรือมีรายการย่อยหลายแถว / เป็นเอกสารที่ต้องเปิดซ้ำ ส่งลิงก์ หรือกด Back ได้ |
| **Popup** (อยู่หน้าเดิม ไม่เปลี่ยน URL) | ฟอร์มสั้นกรอกจบในครั้งเดียว / ลงชื่อรับของ / อนุมัติ / ยืนยันก่อนลบ |
| **แท็บใหม่** | หน้าพิมพ์แบบฟอร์ม เพื่อไม่ให้หลุดจากงานที่ทำค้างอยู่ |

- ไม่เปิด popup ซ้อน popup การเลือกพนักงานในฟอร์มใช้ช่องค้นหา (`EmployeeSelect`) ไม่ใช่ popup
- ใส่ `placeholder` เฉพาะช่องที่ต้องมีตัวอย่างหรือวิธีกรอก เช่น "เช่น 6800001" ไม่ใส่ข้อความที่ซ้ำกับ label
- ถ้าปิด popup หรือออกจากหน้าฟอร์มทั้งที่กรอกค้างไว้ ต้องเตือนก่อน

## 3. หน้าทั้งหมด

### 3.1 เข้าสู่ระบบและหน้าแรก

| หน้า | URL | ไฟล์ใน `pages/` | ไปต่อแบบ page | popup ในหน้านี้ |
|---|---|---|---|---|
| เข้าสู่ระบบ | `/login` | `auth/Login.tsx` | สำเร็จแล้วไป `/` | ไม่มี |
| Dashboard | `/` | `dashboard/Dashboard.tsx` | กดรายการค้างแล้วไปหน้าของงานนั้น | ไม่มี |

ถ้าเปิดหน้าอื่นโดยยังไม่ login จะไป `/login` ก่อน แล้วกลับมาหน้าที่ตั้งใจเปิด เปลี่ยนรหัสผ่านของตัวเองเป็น popup จากท้ายเมนู เปิดได้ทุกหน้า

Dashboard มีปุ่มทางลัดไปสร้างรายการ (เห็นเฉพาะผู้ที่จัดการสวัสดิการได้) และเมนูแสดงจำนวนงานค้างของแต่ละงาน


### 3.2 พนักงาน

| หน้า | URL | ไฟล์ใน `pages/` | ไปต่อแบบ page | popup ในหน้านี้ |
|---|---|---|---|---|
| รายชื่อพนักงาน | `/employees` | `employees/EmployeeList.tsx` | กดแถวไปหน้ารายละเอียด | เพิ่ม/แก้ไขพนักงาน |
| รายละเอียดพนักงาน + ประวัติสวัสดิการที่เคยได้ | `/employees/:id` | `employees/EmployeeDetail.tsx` | กดประวัติไปเอกสารนั้น | แก้ไขพนักงาน, บันทึกพ้นสภาพ |

ไม่มีปุ่มลบพนักงาน เพราะเอกสารเก่าอ้างถึงอยู่ ใช้ "วันพ้นสภาพ" แทน หน้าอื่นลิงก์มาเปิด popup เพิ่มพนักงานได้ด้วย `/employees?new=1`

### 3.3 ฌาปนกิจและเงินช่วยเหลือ (FR-WL-002)

| หน้า | URL | ไฟล์ใน `pages/` | ไปต่อแบบ page | popup ในหน้านี้ |
|---|---|---|---|---|
| ทะเบียนรายปี | `/funeral-claims` | `funeral-claims/FuneralClaimList.tsx` | สร้าง, รายละเอียด, พิมพ์ (แท็บใหม่) | ยืนยันลบ |
| สร้าง / แก้ไข | `/funeral-claims/new`, `/funeral-claims/:id/edit` | `funeral-claims/FuneralClaimForm.tsx` | บันทึกแล้วไปรายละเอียด | ไม่มี |
| รายละเอียด | `/funeral-claims/:id` | `funeral-claims/FuneralClaimDetail.tsx` | แก้ไข | สรุปเงินสวัสดิการ, ยกเลิกการสรุปเงิน, ยืนยันลบ |

ฟอร์มเป็น page เพราะช่องเปลี่ยนตามความสัมพันธ์ (พนักงานเสียชีวิตเองต้องกรอกชื่อผู้แจ้ง) และต้องแสดงอายุงานกับอัตราเงินขณะกรอก จอกว้างวางช่องกรอกทั้งหมดไว้ซ้าย และยอดเงินที่ระบบคำนวณไว้ขวา ถ้าพนักงานเสียชีวิตเอง ระบบใช้ชื่อพนักงานเป็นชื่อผู้เสียชีวิต

### 3.4 เยี่ยมไข้ (FR-WL-007)

| หน้า | URL | ไฟล์ใน `pages/` | ไปต่อแบบ page | popup ในหน้านี้ |
|---|---|---|---|---|
| รายการเยี่ยมไข้ | `/sick-visits` | `sick-visits/SickVisitList.tsx` | สร้าง Memo รายงาน (`/memos/new?sickVisitId=`), พิมพ์ (แท็บใหม่) | เพิ่ม/แก้ไข, ดูรายละเอียด, อนุมัติ, ลงชื่อรับของ, ผูกกับ Memo ที่มีอยู่, ยืนยันลบ |

ใช้หน้าเดียว เพราะกรอกจริงเพียง 4 ช่อง คือ พนักงาน วันที่ ค่าใช้จ่าย สาเหตุ (แผนกดึงให้อัตโนมัติ) หน้าอื่นลิงก์มาเปิดรายละเอียดได้ด้วย `/sick-visits?view=:id` และเปิด popup เพิ่มรายการได้ด้วย `/sick-visits?new=1`

### 3.5 สวัสดิการพนักงานเริ่มงานใหม่ (FR-WL-003)

| หน้า | URL | ไฟล์ใน `pages/` | ไปต่อแบบ page | popup ในหน้านี้ |
|---|---|---|---|---|
| รายการเบิก | `/new-hire-issues` | `new-hire-issues/NewHireIssueList.tsx` | สร้าง, รายละเอียด, พิมพ์ (แท็บใหม่) | ลงชื่อรับของ, ยืนยันลบ |
| สร้าง / แก้ไข | `/new-hire-issues/new`, `/new-hire-issues/:id/edit` | `new-hire-issues/NewHireIssueForm.tsx` | บันทึกแล้วไปรายละเอียด | ไม่มี |
| รายละเอียด | `/new-hire-issues/:id` | `new-hire-issues/NewHireIssueDetail.tsx` | แก้ไข | ลงชื่อรับของ, ยืนยันลบ |

ฟอร์มเป็น page เพราะมีหลายรายการ (เสื้อหลายแบบ + กระบอกน้ำ) เพิ่มแถวในหน้าได้เลย พนักงาน 1 คนเบิกได้ครั้งเดียวตามฐานข้อมูล

### 3.6 เสื้อฟอร์มประจำปี (FR-WL-011)

| หน้า | URL | ไฟล์ใน `pages/` | ไปต่อแบบ page | popup ในหน้านี้ |
|---|---|---|---|---|
| รอบสำรวจ | `/uniform-surveys` | `uniform-surveys/UniformSurveyList.tsx` | กดปีไปหน้าของรอบนั้น | สร้าง/แก้ไขรอบ |
| ผู้มีสิทธิและคำตอบ | `/uniform-surveys/:id` | `uniform-surveys/UniformSurveyDetail.tsx` | พิมพ์ (แท็บใหม่) | เลือกแบบ+ไซซ์เสื้อ, ลงชื่อรับเสื้อ, ยืนยันลบคำตอบ |

- หน้าผู้มีสิทธิมี 2 แท็บในหน้าเดียว: **รายชื่อ** และ **สรุปยอดสั่งตามแบบ × ไซซ์**
- HR กรอกแทนพนักงาน เพราะระบบมีเฉพาะผู้ใช้ admin, hr, ceo
- popup เลือกเสื้อแสดง 4 แบบตามฟอร์ม: โปโล กีฬา เชิ้ตชาย เชิ้ตหญิง พร้อมตัวนับ "เลือกแล้ว 1/2 ตัว"

### 3.7 บันทึกข้อความ (FR-GA-004)

| หน้า | URL | ไฟล์ใน `pages/` | ไปต่อแบบ page | popup ในหน้านี้ |
|---|---|---|---|---|
| รายการ Memo | `/memos` | `memos/MemoList.tsx` | สร้าง, รายละเอียด | ยืนยันลบ |
| สร้าง / แก้ไข | `/memos/new`, `/memos/:id/edit` | `memos/MemoForm.tsx` | บันทึกแล้วไปรายละเอียด | ไม่มี |
| รายละเอียด (ส่วนที่ 1 + คำตอบส่วนที่ 2) | `/memos/:id` | `memos/MemoDetail.tsx` | แก้ไข, พิมพ์ (แท็บใหม่) | ทบทวน/อนุมัติ, บันทึกการตอบกลับ, ปิดเรื่อง, ยืนยันลบ |

### 3.8 ผู้ใช้งานและตั้งค่า

| หน้า | URL | ไฟล์ใน `pages/` | popup ในหน้านี้ |
|---|---|---|---|
| ผู้ใช้งาน | `/users` | `users/UserList.tsx` | เพิ่ม/แก้ไขผู้ใช้, ตั้งรหัสผ่านใหม่, ยืนยันลบ |
| องค์กร (แท็บ: บริษัท แผนก ตำแหน่ง) | `/settings/organization` | `settings/OrganizationSettings.tsx` | ฟอร์มบริษัท, แผนก, ตำแหน่ง |
| แบบเสื้อ ไซซ์ และราคา | `/settings/welfare-items` | `settings/WelfareItemSettings.tsx` | ฟอร์มสิ่งของ, กำหนดราคาต่อไซซ์ |
| ความสัมพันธ์และอัตราเงินฌาปนกิจ | `/settings/funeral-rates` | `settings/FuneralRateSettings.tsx` | ฟอร์มความสัมพันธ์, ฟอร์มอัตราเงิน |
| ทะเบียนแบบฟอร์ม (ข้อความท้ายกระดาษ) | `/settings/form-revisions` | `settings/FormRevisionSettings.tsx` | เพิ่มครั้งที่แก้ไข |

ข้อมูลหลักไม่ลบ ใช้เปิด/ปิด `is_active` แทน

บริษัทและแผนกมีรหัส (`code`) ส่วนตำแหน่งไม่มีรหัส มีชื่อไทย (`positions.name_th` ห้ามซ้ำ) และชื่ออังกฤษ (`positions.name_en` เว้นว่างหรือซ้ำได้) `PositionFormModal` จึงเป็นฟอร์มแยก ไม่ใช้ `UnitFormModal` ร่วมกับบริษัทและแผนก

popup เพิ่ม/แก้ไขผู้ใช้มีช่องชื่อ-สกุล (`users.full_name`) ใช้แสดงเป็นผู้ลงชื่อในเอกสาร ผู้ใช้ที่เคยลงชื่อในเอกสารแล้วลบไม่ได้

### 3.9 หน้าพิมพ์และหน้าข้อผิดพลาด

| หน้า | URL | ไฟล์ใน `pages/` | ข้อมูลจาก view |
|---|---|---|---|
| FR-WL-002 รายปี | `/print/funeral-claims?year=` | `print/PrintFuneralClaims.tsx` | `v_fr_wl_002` |
| FR-WL-003 ตามวันที่ | `/print/new-hire-issues?date=` | `print/PrintNewHireIssues.tsx` | `v_fr_wl_003` |
| FR-WL-007 ตามช่วงวันที่ | `/print/sick-visits?from=&to=` | `print/PrintSickVisits.tsx` | `v_fr_wl_007` |
| FR-WL-011 ตามปีและแผนก | `/print/uniform-surveys/:id?departmentId=` | `print/PrintUniformSurvey.tsx` | `v_fr_wl_011` |
| FR-GA-004 รายใบ | `/print/memos/:id` | `print/PrintMemo.tsx` | `memos`, `memo_responses` (view มีเฉพาะส่วนที่ 1) |
| FR-GA-004 ฟอร์มเปล่า | `/print/memos/blank` | `print/PrintBlankMemo.tsx` | ไม่มี (เปิดจากหน้ารายการ Memo) |
| ไม่มีสิทธิ์ / ไม่พบหน้า | `/forbidden`, `*` | `error/Forbidden.tsx`, `error/NotFound.tsx` | ไม่มี |
| หน้าจอทำงานผิดพลาด | ทุก URL | `error/UnexpectedError.tsx` | ไม่มี |

หน้าพิมพ์จัดตามแบบฟอร์มจริงใน `docs/` ข้อมูลเรียงจากแถวแรก แถวที่เหลือว่างไว้จนเต็มแผ่น ถ้าไม่มีข้อมูลจะได้ฟอร์มเปล่า ถ้าเกินหนึ่งแผ่นขึ้นแผ่นใหม่พร้อมหัวและท้ายฟอร์ม แถวต่อแผ่น: FR-WL-002 และ 003 = 19, FR-WL-007 = 20, FR-WL-011 = 17 แถวที่ข้อความยาวจะสูงขึ้นและแผ่นนั้นมีแถวน้อยลง

## 4. สิทธิ์การใช้งาน

แถวที่มี * ไม่มีใน `Design.md` จึงเป็นข้อเสนอที่ใช้อยู่ตอนนี้ แก้ได้ที่ `*.policy.ts` ฝั่ง server และ `utils/permissions.ts` ฝั่ง client (ต้องแก้ทั้งสองที่)

| เมนู | admin | hr | ceo |
|---|---|---|---|
| Dashboard | ดู | ดู | ดู |
| พนักงาน | จัดการ | จัดการ | ดู |
| ฌาปนกิจ | จัดการ | จัดการ | ดู |
| เยี่ยมไข้ * | จัดการ | จัดการ | ดู ยกเว้นสาเหตุการเจ็บป่วย |
| พนักงานเริ่มงานใหม่ * | จัดการ | จัดการ | ดู |
| เสื้อฟอร์มประจำปี | จัดการ | จัดการ | ดู |
| บันทึกข้อความ | จัดการ | สร้าง/แก้ไข | ดู/อนุมัติ |
| ผู้ใช้งาน | จัดการ | ไม่เห็น | ไม่เห็น |
| ตั้งค่า * | จัดการ | ดู | ไม่เห็น |

- ทบทวน Memo ทำได้ทุกสิทธิ์ อนุมัติ Memo และปิดเรื่องทำได้เฉพาะ admin กับ ceo
- อนุมัติเยี่ยมไข้และสรุปเงินฌาปนกิจทำได้เฉพาะ admin กับ hr

ต้องตรวจสิทธิ์ที่ server เสมอ การซ่อนเมนูฝั่ง client เป็นเพียงความสะดวก ช่องสาเหตุการเจ็บป่วยต้องไม่ส่งออกจาก API เลยเมื่อผู้เรียกเป็น ceo

## 5. สถานะของเอกสาร

ฐานข้อมูลไม่มีคอลัมน์สถานะ จึงคำนวณจากช่องที่มีอยู่ ที่ฝั่ง server ที่เดียว

| เอกสาร | ลำดับสถานะ |
|---|---|
| ฌาปนกิจ | รอสรุปเงิน (`benefit_amount` ว่าง) → สรุปแล้ว |
| เยี่ยมไข้ | รออนุมัติ (`approved_date` ว่าง) → รอรับของ (`received_at` ว่าง) → รับแล้ว |
| พนักงานเริ่มงานใหม่ | รอรับของ (`received_at` ว่าง) → รับแล้ว |
| คำตอบเสื้อฟอร์ม | ยังไม่ตอบ → ตอบแล้ว (`responded_date`) → รับเสื้อแล้ว (`received_at`) |
| Memo | รอทบทวน (`reviewed_at` ว่าง) → รออนุมัติ (`approved_at` ว่าง) → อนุมัติแล้ว |
| คำตอบ Memo | รอปิดเรื่อง (`closed_date` ว่าง) → ปิดแล้ว |

กติกาการแก้ไข

- เอกสารที่อนุมัติหรือลงชื่อรับแล้ว แก้ไขและลบไม่ได้
- Memo ที่ทบทวนแล้วยังแก้ได้ แต่ต้องทบทวนใหม่ และต้องทบทวนก่อนจึงอนุมัติได้
- บันทึกการตอบกลับ Memo ได้เมื่ออนุมัติแล้ว
- ฌาปนกิจที่สรุปเงินแล้วต้องยกเลิกการสรุปก่อนจึงแก้ไขหรือลบได้

## 6. โครงสร้าง client

หลัก: ชื่อโฟลเดอร์ใน `pages/` กับ `components/` **ตรงกันทุกหน้า** ของหน้าไหนเก็บในโฟลเดอร์หน้านั้น

```text
client/src/
├── main.tsx
├── routes/
│   ├── routes.tsx                  รวมทุกเส้นทางและชื่อหน้า
│   └── RequireRole.tsx             ยังไม่ login ไป /login, ไม่มีสิทธิ์ไป /forbidden
│
├── pages/                          1 ไฟล์ = 1 หน้า มีหน้าที่ประกอบ components เท่านั้น
│   ├── auth/Login.tsx
│   ├── dashboard/Dashboard.tsx
│   ├── employees/                  EmployeeList, EmployeeDetail
│   ├── funeral-claims/             FuneralClaimList, FuneralClaimForm, FuneralClaimDetail
│   ├── sick-visits/                SickVisitList
│   ├── new-hire-issues/            NewHireIssueList, NewHireIssueForm, NewHireIssueDetail
│   ├── uniform-surveys/            UniformSurveyList, UniformSurveyDetail
│   ├── memos/                      MemoList, MemoForm, MemoDetail
│   ├── users/                      UserList
│   ├── settings/                   OrganizationSettings, WelfareItemSettings,
│   │                               FuneralRateSettings, FormRevisionSettings
│   ├── print/                      PrintFuneralClaims, PrintNewHireIssues, PrintSickVisits,
│   │                               PrintUniformSurvey, PrintMemo, PrintBlankMemo
│   └── error/                      Forbidden, NotFound, UnexpectedError
│
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── BrandPanel.tsx                ลายพรมและชื่อบริษัท
│   ├── dashboard/
│   │   ├── QuickActions.tsx              ทางลัดไปสร้างรายการ
│   │   ├── PendingList.tsx
│   │   └── SummaryCards.tsx
│   ├── employees/
│   │   ├── EmployeeTable.tsx
│   │   ├── EmployeeFilters.tsx           สถานะ คำค้น บริษัท แผนก ตำแหน่ง ประเภท
│   │   ├── EmployeeProfile.tsx
│   │   ├── WelfareHistory.tsx
│   │   ├── EmployeeFormModal.tsx         popup
│   │   └── EndEmploymentModal.tsx        popup
│   ├── funeral-claims/
│   │   ├── FuneralClaimTable.tsx
│   │   ├── FuneralClaimFilters.tsx
│   │   ├── FuneralClaimFormFields.tsx    ฟอร์มทั้งหน้า ประกอบจาก 3 ไฟล์ถัดไป
│   │   ├── DeceasedFields.tsx            ซ้ายบน: พนักงาน ความสัมพันธ์ ผู้เสียชีวิต
│   │   ├── ClaimDateFields.tsx           ซ้ายล่าง: วันที่ทั้ง 4 ช่อง
│   │   ├── BenefitPreview.tsx            ขวา: ยอดเงินและอายุงาน ดูอย่างเดียว
│   │   ├── claim-form.ts                 แปลงค่าระหว่างฟอร์มกับ API
│   │   ├── FuneralClaimInfo.tsx
│   │   └── BenefitSummaryModal.tsx       popup
│   ├── sick-visits/
│   │   ├── SickVisitTable.tsx
│   │   ├── SickVisitFilters.tsx
│   │   ├── SickVisitFormModal.tsx        popup
│   │   ├── SickVisitDetailModal.tsx      popup
│   │   ├── ApproveSickVisitModal.tsx     popup
│   │   ├── ReceiveSickVisitModal.tsx     popup ใช้ SignatureModal
│   │   └── LinkMemoModal.tsx             popup
│   ├── new-hire-issues/
│   │   ├── NewHireIssueTable.tsx
│   │   ├── NewHireIssueFilters.tsx
│   │   ├── NewHireIssueFormFields.tsx    ฟอร์มทั้งหน้า
│   │   ├── IssueItemRows.tsx             แถวเลือกแบบ ไซซ์ จำนวน ราคา
│   │   ├── issue-form.ts
│   │   ├── NewHireIssueInfo.tsx
│   │   └── ReceiveIssueModal.tsx         popup ใช้ SignatureModal
│   ├── uniform-surveys/
│   │   ├── SurveyTable.tsx
│   │   ├── SurveyProgress.tsx            แถบจำนวนคนที่ตอบและรับเสื้อ
│   │   ├── EligibleEmployeeTable.tsx
│   │   ├── EligibleEmployeeFilters.tsx
│   │   ├── OrderSummaryTable.tsx
│   │   ├── ShirtSizePicker.tsx
│   │   ├── SurveyFormModal.tsx           popup
│   │   ├── UniformResponseModal.tsx      popup
│   │   └── ReceiveUniformModal.tsx       popup ใช้ SignatureModal
│   ├── memos/
│   │   ├── MemoTable.tsx
│   │   ├── MemoFilters.tsx
│   │   ├── MemoFormFields.tsx            ฟอร์มทั้งหน้า จอกว้าง: ซ้ายเขียน ขวาเลือก
│   │   ├── memo-form.ts
│   │   ├── UrgencyField.tsx              ขวาบน
│   │   ├── RequestOptionsField.tsx       ขวาล่าง "จึงเรียนมาเพื่อทราบ และ..." ช่องที่ต้องระบุเพิ่มเปิดใต้ข้อนั้น
│   │   ├── MemoInfo.tsx
│   │   ├── MemoResponseList.tsx
│   │   ├── MemoSignModal.tsx             popup ใช้ทั้งทบทวนและอนุมัติ
│   │   ├── MemoResponseModal.tsx         popup
│   │   └── CloseResponseModal.tsx        popup
│   ├── users/
│   │   ├── UserTable.tsx
│   │   ├── UserFormModal.tsx             popup
│   │   └── ResetPasswordModal.tsx        popup
│   ├── settings/
│   │   ├── organization/                 CompanyFormModal, DepartmentFormModal,
│   │   │                                 PositionFormModal (ใช้ UnitFormModal ร่วมกัน), UnitTable
│   │   ├── welfare-items/                ItemTable, ItemFormModal, VariantPriceModal
│   │   ├── funeral-rates/                RelationshipFormModal, RateFormModal, RelationshipTable, RateTable
│   │   └── form-revisions/               FormRevisionTable, FormRevisionModal
│   ├── print/
│   │   ├── PrintLayout.tsx               ขนาดกระดาษและปุ่มพิมพ์
│   │   ├── PrintSheet.tsx                กระดาษ 1 แผ่น หัวและท้ายแบบฟอร์ม
│   │   ├── PrintTable.tsx                ตารางของแบบฟอร์ม แบ่งแผ่นและเติมแถวว่าง
│   │   ├── FormFooter.tsx                รหัสฟอร์มและครั้งที่แก้ไขท้ายกระดาษ
│   │   ├── MemoSheet.tsx                 FR-GA-004 ทั้งแบบมีข้อมูลและแบบเปล่า
│   │   └── PrintSignature.tsx
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   ├── Sidebar.tsx                   เมนู จำนวนงานค้าง และปุ่มบัญชี (รูปแบบตามขนาดจอ ดูตารางท้ายหัวข้อนี้)
│   │   ├── Toaster.tsx                   ข้อความเมื่อบันทึกสำเร็จ
│   │   └── ChangePasswordModal.tsx       popup เปลี่ยนรหัสผ่านของตัวเอง
│   └── common/                           เฉพาะชิ้นที่ใช้ตั้งแต่ 2 หน้าขึ้นไป
│       ├── Logo, PageHeader              ชื่อหน้า สถานะ คำอธิบาย และปุ่มหลักของทุกหน้า
│       ├── Button, IconButton, BackLink, Card, Tabs, Checkbox, Select, PasswordInput
│       ├── StatusFilter.tsx              กรองสถานะด้วยการกดครั้งเดียว
│       ├── StatusSteps.tsx               ขั้นตอนของเอกสาร ทำแล้ว/รอทำ
│       ├── RowLink, RowAction            กดได้ทั้งแถว และปุ่มงานถัดไปของแถว
│       │                                 IconButton เป็นปุ่มไอคอน ส่ง to แทน onClick เมื่อต้องการเปลี่ยนหน้า
│       ├── FormField, ErrorMessage, DescriptionList, EmptyState, StatusBadge
│       ├── DataTable, Pagination, FilterBar, FilterSelect, SearchInput,
│       │   DateRangeFilter, YearFilter
│       ├── EmployeeSelect.tsx            ค้นหาพนักงาน
│       ├── DateInput.tsx                 ปฏิทินของ browser พร้อมวันที่แบบ พ.ศ. กำกับ
│       ├── QueryBoundary.tsx             แสดงกำลังโหลดและโหลดไม่สำเร็จ
│       ├── PageForm.tsx                  กรอบฟอร์มเต็มหน้า ใส่ twoColumns ให้จอกว้างวางเป็นซ้าย-ขวา
│       ├── UnsavedGuard.tsx              เตือนก่อนออกจากฟอร์มที่กรอกค้าง
│       ├── Modal.tsx                     กรอบ popup กลาง ทุก *Modal ใช้ตัวนี้
│       ├── FormModal.tsx                 กรอบ popup ที่เป็นฟอร์ม
│       ├── ConfirmModal.tsx              popup
│       ├── SignatureModal.tsx            popup ลงลายเซ็น ใช้ร่วม 3 งาน
│       └── SignatureImage.tsx
│
├── services/                       ต่อ API ของ server 1 ไฟล์ต่อ 1 ระบบ
│   ├── auth.service.ts             login, logout, ผู้ใช้ปัจจุบัน, เปลี่ยนรหัสผ่าน
│   ├── dashboard.service.ts
│   ├── employees.service.ts
│   ├── funeral-claims.service.ts   รวมความสัมพันธ์และอัตราเงิน
│   ├── sick-visits.service.ts
│   ├── new-hire-issues.service.ts
│   ├── uniform-surveys.service.ts  รวมคำตอบและการรับเสื้อ
│   ├── memos.service.ts            รวมการตอบกลับ
│   ├── users.service.ts
│   ├── organization.service.ts     บริษัท แผนก ตำแหน่ง
│   ├── welfare-items.service.ts    แบบเสื้อ ไซซ์ ราคา
│   ├── form-revisions.service.ts
│   └── files.service.ts            เปิดไฟล์ลายเซ็น
├── hooks/                          useQuery / useMutation 1 ไฟล์ต่อ 1 ระบบ เช่น useMemos.ts
│                                   เรียก memos.service.ts และ useUrlFilters, usePageTitle
├── types/                          ชนิดข้อมูลที่ API ส่งกลับ
├── lib/                            ตั้งค่า library ภายนอก
│   ├── api.ts                      axios instance: baseURL, withCredentials, จัดการ 401, ข้อความผิดพลาด
│   └── query-client.ts             TanStack Query: ลองใหม่เมื่อพลาด, ดึงข้อมูลใหม่หลังบันทึก
├── utils/                          date.ts (พ.ศ./ค.ศ.), money.ts, status.ts (ป้ายสถานะ),
│                                   permissions.ts, menu.ts, form.ts, button-class.ts, toast.ts
└── styles/                         globals.css (Tailwind + token สีและฟอนต์จาก Design.md), kilim.svg
```

กติกาการวางไฟล์

1. ใช้หน้าเดียว → `components/<ชื่อหน้า>/` ใช้ตั้งแต่ 2 หน้า → `components/common/`
2. โฟลเดอร์หนึ่งห้าม import จากโฟลเดอร์ของอีกหน้า ถ้าต้องใช้ให้ย้ายไป `common/`
3. ชื่อโฟลเดอร์ kebab-case, ไฟล์ component PascalCase, popup ลงท้ายด้วย `Modal`
4. การเรียก server ไปทางเดียวเสมอ: `pages/` และ `components/` → `hooks/` → `services/` → server มีเฉพาะไฟล์ใน `services/` ที่เรียก axios (`lib/api.ts`) ได้ เขียนเส้นทางเต็มตั้งแต่ `/api` เช่น `/api/memos` (`VITE_API_URL` มีแค่ที่อยู่ server) และชื่อไฟล์ตรงกับโฟลเดอร์งานฝั่ง server เช่น `memos.service.ts` คู่กับ `server/src/memos/`
5. ข้อมูลจาก server เก็บใน TanStack Query ส่วนตัวกรองและเลขหน้าเก็บใน URL เพื่อให้กด Back แล้วอยู่ที่เดิม
6. component ที่รับ `form` ของ React Hook Form เป็น prop ต้องอ่านข้อผิดพลาดผ่าน `useFormState` ไม่ใช่ `form.formState` เพราะ React Compiler จะไม่ render ใหม่ให้
7. บันทึกสำเร็จแล้วทุกหน้าที่เปิดอยู่จะดึงข้อมูลใหม่เอง (`lib/query-client.ts`) ไม่ต้องสั่งแยก และแสดงข้อความสำเร็จให้เอง เปลี่ยนข้อความได้ที่ `meta.success` ของ mutation
8. ทุกหน้าเริ่มด้วย `PageHeader` ตารางใช้ `DataTable` ซึ่งเปลี่ยนเป็นการ์ดเองเมื่อที่แคบ ให้กำหนด `role: "title"` กับช่องหลัก และ `role: "actions"` กับช่องปุ่ม
9. ทุกหน้าต้องใช้ได้ตั้งแต่จอกว้าง 320px และจอมือถือแนวนอน ตามตารางขนาดหน้าจอด้านล่าง
10. คอมเมนต์ในโค้ดทั้ง client และ server เขียนเป็นภาษาอังกฤษ สั้น และเขียนเฉพาะเหตุผลหรือข้อควรระวังที่อ่านจากโค้ดไม่ออก ข้อความที่ผู้ใช้เห็นยังเป็นภาษาไทย

ขนาดหน้าจอ (ตัวแปรอยู่ใน `styles/globals.css`)

| จอ | เมนู | เนื้อหา |
|---|---|---|
| กว้างไม่ถึง 768px หรือสูงไม่ถึง 480px (`drawer:`) | เปิดจากปุ่ม "เมนู" ด้านบน | ตารางเป็นการ์ด |
| 768 ถึง 1279px | แถบไอคอน กดปุ่มบนสุดเพื่อดูชื่อเมนู | ตารางเป็นการ์ดเมื่อที่แคบกว่า 896px |
| 1280px ขึ้นไป | เมนูพร้อมข้อความ | ตารางเต็ม |
| 1920px ขึ้นไป (`3xl:`) | เมนูพร้อมข้อความ | เนื้อหากว้างได้ถึง 1600px และงานค้างใน Dashboard แยก 3 คอลัมน์ |

- จอสัมผัสทุกขนาด: ปุ่มสูงอย่างน้อย 44px ใช้ `pointer-coarse:` ไม่ดูจากความกว้างจอ
- จอเตี้ย (`short:`): หัวและท้ายของ popup กับแถบปุ่มของฟอร์มเตี้ยลง ช่องลายเซ็นย่อให้เห็นทั้งกรอบ
- แถบที่ชิดขอบจอใช้ `safe-x` และ `safe-bottom` เพื่อไม่ให้ปุ่มอยู่ใต้รอยบากหรือแถบ home ของมือถือ
- `FilterBar`: ถ้ามีตัวกรองอื่นนอกจากช่องค้นหาตั้งแต่ 2 ช่อง ให้ส่ง `activeCount` แล้วจอกว้างไม่ถึง 640px จะพับไว้หลังปุ่ม "ตัวกรอง"
- หน้าพิมพ์เป็นกระดาษ A4 เท่าจริง บนจอเล็กเลื่อนซ้ายขวาดูได้ ขนาดที่พิมพ์ไม่เปลี่ยน

## 7. โครงสร้าง server

หลักจาก skill `nestjs-feature`: **1 งาน = 1 โฟลเดอร์** ไม่แยกเป็น `controllers/` `services/` รวม

```text
server/
├── prisma/schema.prisma            ได้จาก prisma db pull
├── src/
│   ├── main.ts
│   ├── app.setup.ts                prefix /api, ValidationPipe, CORS, กันคำสั่งจากเว็บอื่น (CSRF)
│   │                               ใช้ร่วมกับ e2e test
│   ├── app.module.ts               รวม module เท่านั้น
│   ├── observe.ts                  NestJS Observe (ปิดอยู่จนกว่าจะตั้ง key)
│   ├── config/env.ts               ตรวจค่าใน .env ตอนเริ่มระบบ
│   ├── health/                     GET /health (ไม่มี /api) ให้ Docker ตรวจ server และฐานข้อมูล
│   ├── generated/prisma/           Prisma Client (สร้างอัตโนมัติ ไม่ commit)
│   ├── prisma/                     prisma.module.ts, prisma.service.ts
│   ├── scripts/create-admin.ts     สร้าง admin คนแรก
│   ├── common/                     dates.ts, document-no.ts, money.ts, names.ts, validators.ts,
│   │                               list-query.dto.ts, prisma-error.filter.ts
│   │
│   ├── auth/                       login, logout, ผู้ใช้ปัจจุบัน, เปลี่ยนรหัสผ่าน
│   │                               session-auth.provider.ts อ่าน cookie แล้วหาผู้ใช้
│   │                               session.store.ts อ่าน/เขียนตาราง sessions
│   ├── users/
│   ├── employees/
│   ├── organization/               companies, departments, positions
│   ├── funeral-claims/             รวม relationships และ funeral_benefit_rates
│   ├── sick-visits/
│   ├── welfare-items/              sizes, welfare_items, item_variants
│   ├── new-hire-issues/            รวม new_hire_issue_items
│   ├── uniform-surveys/            รวม uniform_responses และ uniform_response_items
│   ├── memos/                      รวม memo_responses
│   ├── form-revisions/
│   ├── dashboard/
│   └── files/                      เก็บและเปิดไฟล์ลายเซ็น (ต้อง login)
├── test/                           setup.ts, welfare.e2e-spec.ts
└── uploads/                        ไฟล์ลายเซ็นตอนพัฒนา (ไม่ commit)
```

ไฟล์ในแต่ละโฟลเดอร์งาน ตัวอย่าง `memos/`

```text
memos/
├── memos.module.ts
├── memos.controller.ts             รับ HTTP อย่างเดียว
├── memos.service.ts                กฎธุรกิจ เลขที่เอกสาร สถานะ
├── memos.repository.ts             คำสั่ง Prisma ทั้งหมด
├── memos.policy.ts                 สิทธิ์ admin / hr / ceo
├── memos.mapper.ts                 แปลงแถวในฐานข้อมูลเป็นข้อมูลที่ส่งออก
└── dto/                            create-memo.dto.ts, update-memo.dto.ts,
                                    list-memos.dto.ts, memo-response.dto.ts
```

งานเล็กไม่จำเป็นต้องมีครบทุกไฟล์ เช่น `welfare-items/` กับ `form-revisions/` เรียก Prisma จาก service โดยตรง และ `dashboard/` ไม่มี `dto/`

### API หลัก (ทุกตัวขึ้นต้นด้วย `/api`)

| งาน | เส้นทาง |
|---|---|
| auth | `POST /auth/sign-in`, `POST /auth/sign-out`, `GET /auth/me`, `PATCH /auth/password` |
| users | `GET POST /users`, `PATCH DELETE /users/:id`, `POST /users/:id/reset-password` |
| employees | `GET POST /employees`, `GET PATCH /employees/:id`, `GET /employees/:id/welfare-history` |
| organization | `GET POST /companies`, `/departments`, `/positions` และ `PATCH .../:id` |
| funeral-claims | `GET POST /funeral-claims`, `GET PATCH DELETE /funeral-claims/:id`, `POST DELETE /funeral-claims/:id/settle` (สรุป/ยกเลิกการสรุป), `GET /funeral-claims/estimate`, `GET /funeral-claims/print`, `GET POST /relationships`, `/funeral-rates` และ `PATCH .../:id` |
| sick-visits | `GET POST /sick-visits`, `GET PATCH DELETE /sick-visits/:id`, `POST /:id/approve`, `POST /:id/receive`, `PATCH /:id/memo`, `GET /sick-visits/print` |
| welfare-items | `GET POST /welfare-items`, `PATCH /welfare-items/:id`, `PATCH /item-variants/:id`, `GET /sizes` |
| new-hire-issues | `GET POST /new-hire-issues`, `GET PATCH DELETE /new-hire-issues/:id`, `POST /:id/receive`, `GET /new-hire-issues/print` |
| uniform-surveys | `GET POST /uniform-surveys`, `GET PATCH /uniform-surveys/:id`, `GET /:id/employees`, `GET /:id/summary`, `PUT DELETE /:id/responses/:employeeId`, `POST /:id/responses/:employeeId/receive`, `GET /:id/print` |
| memos | `GET POST /memos`, `GET PATCH DELETE /memos/:id`, `POST /:id/review`, `POST /:id/approve`, `POST /:id/responses`, `PATCH /:id/responses/:responseId`, `POST /:id/responses/:responseId/close`, `GET /:id/print` |
| อื่น ๆ | `GET POST /form-revisions`, `GET /dashboard`, `GET /files/signatures/:name` |

ใน controller ให้ประกาศเส้นทางคงที่ เช่น `print` ก่อน `:id` เสมอ

### กฎที่ server ต้องคุม

- **เลขที่เอกสาร:** ฌาปนกิจนับต่อปี Memo นับต่อแผนกต่อปี (`แผนก-ปี-001`) ออกเลขใน transaction และลองใหม่เมื่อชนค่า UNIQUE
- **ค่าคัดลอก ณ วันทำรายการ:** แผนก ตำแหน่ง วันเริ่มงาน และราคา server เป็นผู้ใส่ ไม่รับจาก client
- **การ login:** ใช้ cookie session ของ `@nestjs/authentication` เก็บในตาราง `sessions` ลบผู้ใช้หรือตั้งรหัสผ่านใหม่แล้ว session เดิมต้องใช้ไม่ได้ทันที และใส่ `FRONTEND_URL` ใน `session.trustedOrigins`
- **HTTPS:** ถ้า `FRONTEND_URL` ขึ้นต้นด้วย `https://` cookie ของ session จะส่งผ่าน HTTPS เท่านั้น ถ้าเป็น `http://` จะเข้าสู่ระบบผ่าน http ได้ แต่รหัสผ่านและข้อมูลส่งแบบไม่เข้ารหัส ใช้ได้เฉพาะในเครือข่ายบริษัท
- **รหัสผ่าน:** ใช้ `PasswordHasher` (scrypt) ของ package เดียวกัน login ผิดได้ไม่เกิน 10 ครั้งต่อนาทีต่อเครื่อง
- **ผู้ลงชื่อในเอกสาร:** ผู้จัดเตรียม ผู้ทบทวน ผู้อนุมัติ และผู้ปิดเรื่อง server ใส่ `users.id` ของคนที่ login ไม่รับจาก client และแสดงชื่อจาก `users.full_name` ยกเว้นผู้ดำเนินการในคำตอบ Memo (`handled_by`) ให้เลือกจากพนักงาน เพราะ HR บันทึกแทนหน่วยงานอื่นที่ไม่มีบัญชี ส่วนตำแหน่งของผู้ปิดเรื่องเลือกใน popup
- **เงินฌาปนกิจ:** เสนอยอดจาก `funeral_benefit_rates` ทั้งกรณีญาติและพนักงานเสียชีวิตเอง (`SELF`) ตามความสัมพันธ์ บริษัท ระดับ (`employees.level`) และอายุงาน บริษัทที่มีอัตราของตัวเอง (ชค.) ไม่ใช้อัตราทั่วไป (`company_id` ว่าง) กฎเลือกอัตราอยู่ที่ `funeral-claims/pick-rate.ts` ที่เดียว ถ้าไม่มีอัตราที่ตรง HR กรอกยอดเอง และ HR แก้ยอดที่เสนอได้ตอนสรุปเงินเสมอ
- **คอลัมน์คำนวณ:** ห้ามเขียน `service_months` และ `line_total` เพราะ MySQL คำนวณเอง
- **ราคา:** `item_variants.current_price` เริ่มต้นเป็นค่าว่างทุกไซซ์ ต้องกำหนดราคาก่อนจึงเบิกได้
- **ประเภทพนักงาน:** `employees.employee_type` เป็น `PERMANENT` (ประจำ) หรือ `TEMPORARY` (ชั่วคราว) พนักงานประจำต้องมี `hire_date` ตรวจทั้งที่ server และ CHECK `ck_employees_hire_date` ส่วนชั่วคราวเว้นว่างได้ สิทธิสวัสดิการของสองประเภทใช้กฎเดียวกันคือดูตามอายุงาน ถ้าไม่มีวันเริ่มงานจะไม่มีสิทธิเสื้อฟอร์มประจำปี และบันทึกฌาปนกิจไม่ได้จนกว่าจะเพิ่มวันที่
- **เสื้อฟอร์มประจำปี:** ตรวจอายุงานจาก `v_uniform_eligible_employees` และจำนวนไม่เกิน `max_shirts`
- **view:** อ่านด้วย `$queryRaw` แบบมีพารามิเตอร์ใน repository ใช้ 5 จาก 6 ตัว (`v_fr_ga_004` ไม่ได้ใช้)
- **อัตราเงินฌาปนกิจ:** ช่วงระดับ อายุงาน และวันที่ใช้ ของความสัมพันธ์และบริษัทเดียวกันห้ามทับกัน ระดับต้องกรอกทั้งสองช่อง หรือเว้นว่างทั้งคู่ (ทุกระดับ)
- **ผู้ใช้:** ต้องเหลือ admin อย่างน้อย 1 คน และลบบัญชีที่ใช้งานอยู่ไม่ได้

### Package ที่เพิ่ม

server: `@nestjs/authentication`, `@nestjs/authorization`, `@nestjs/storage` (ไฟล์ลายเซ็น), `@nestjs/throttler` (จำกัดการ login), `@nestjs/mapped-types`, `dotenv` ฝั่ง client ไม่มี

## 8. เรื่องที่ต้องให้ตัดสินใจ

| # | เรื่อง | ตอนนี้ทำแบบนี้ |
|---|---|---|
| 1 | **ไม่อนุมัติ Memo** ไม่มีช่องเก็บผลไม่อนุมัติหรือเหตุผล | มีเฉพาะปุ่มอนุมัติ ถ้าไม่กดก็ค้างสถานะรออนุมัติ |
| 2 | **ระดับ 1, 2, 3 ในตารางเงินฌาปนกิจ** ตรงกับ `employees.level` (4-12 จาก Excel เลขน้อย = ตำแหน่งสูง) ช่วงไหน | ระดับ 1 = level 10-12, ระดับ 2 = level 8-9, ระดับ 3 ขึ้นไป = level 4-7 ส่วน level 99 HR กรอกยอดเอง รอ HR ยืนยัน |

**ยังไม่รวม** เพราะไม่มีตารางใน SQL แม้โปรแกรมเดิมจะมี: แนบมรณบัตร บัตรประชาชน และใบรับรองแพทย์, อุทกภัย/อัคคีภัย, สต็อกเสื้อและ PO, ใบรับเงิน, เคลียร์ Advance, ขอใช้รถ, ขอออกนอกสถานที่ ส่วนการนำเข้าพนักงานจาก Excel ทำได้กับตารางเดิม แต่ยังไม่ได้วางไว้

## 9. วิธีติดตั้งและใช้งาน

### ครั้งแรก

1. สร้างฐานข้อมูลเปล่าชื่อ `hr_welfare_db` ใน MySQL 8 แล้ว import `sql/hr_welfare_db.sql` เข้าไป (ไฟล์ export จาก phpMyAdmin ไม่ได้สร้างฐานข้อมูลให้)
2. ใน `server/.env` ตั้ง `DATABASE_URL` ให้ชี้ฐานข้อมูล `hr_welfare_db` ค่าอื่นดูจาก `server/.env.example`
3. ใน `server/` รันตามลำดับ

   ```powershell
   bun install
   bun prisma generate
   bun run create-admin admin "ชื่อ สกุล"
   ```

   คำสั่งสุดท้ายแสดงรหัสผ่านชั่วคราวครั้งเดียว ให้ login แล้วเปลี่ยนทันที ถ้าต้องการกำหนดเองให้ต่อท้ายด้วย `--password <รหัสผ่าน>` รหัสที่สั้นกว่า 8 ตัวใช้ได้เฉพาะตอนพัฒนา (`NODE_ENV` ไม่ใช่ `production`)
4. ใน `client/` คัดลอก `.env.example` เป็น `.env` แล้วรัน `bun install`

ไฟล์ `.env` ของทั้งสองฝั่งไม่ commit ส่วน `.env.example` ต้อง commit และห้ามใส่รหัสผ่านจริง ค่าใน `client/.env` (`VITE_...`) ติดไปกับเว็บ ทุกคนเปิดดูได้

### ใช้งานตอนพัฒนา

| ที่ | คำสั่ง | เปิดที่ |
|---|---|---|
| `server/` | `bun run start:dev` | `http://localhost:3000/api` |
| `client/` | `bun run dev` | `http://localhost:5173` เรียก API ตาม `VITE_API_URL` ใน `client/.env` |

### ตั้งค่าข้อมูลก่อนใช้จริง

1. ตั้งค่า → องค์กร: ตรวจบริษัท แผนก และตำแหน่ง (SQL มีข้อมูลจาก Excel แล้ว ตำแหน่ง 154 รายการ ในนั้น 9 รายการยังไม่มีชื่ออังกฤษ)
2. ตั้งค่า → แบบเสื้อและราคา: กำหนดราคา ถ้าไม่มีราคาจะเบิกให้พนักงานใหม่ไม่ได้
3. ตั้งค่า → อัตราเงินฌาปนกิจ: ตรวจอัตราที่ใส่มาให้ โดยเฉพาะช่วงระดับ (ดูหัวข้อ 8)
4. ผู้ใช้งาน: เพิ่มบัญชี hr และ ceo แล้วจึงเพิ่มพนักงาน

### เมื่อแก้ตารางใน SQL

แก้ `sql/hr_welfare_db.sql` ปรับฐานข้อมูลจริงให้ตรงด้วยไฟล์ `sql/update_*.sql` แล้วรัน `bun prisma db pull` และ `bun prisma generate` ใน `server/`

`sql/update_level_funeral_rates.sql` (24 ธ.ค. 2569): เพิ่ม `employees.level`, เพิ่ม `company_id`, `min_level`, `max_level` ใน `funeral_benefit_rates` และใส่อัตราเงิน 34 รายการ รันครั้งเดียว

ไฟล์ export จาก phpMyAdmin ไม่มี CHECK constraint ติดมาด้วย ถ้า export ทับ `sql/hr_welfare_db.sql` ต้องเพิ่ม CHECK กลับเอง

### ทดสอบ

ใน `server/`: `bun run test` ทดสอบการคำนวณวันที่และการเลือกอัตราเงินฌาปนกิจ และ `bun run test:e2e` ทดสอบ API ทั้งระบบ โดยสร้างฐานข้อมูลแยกชื่อ `hr_welfare_db_test` จากไฟล์ SQL บน MySQL เดียวกับ `DATABASE_URL` และลบสร้างใหม่ทุกครั้ง ไม่แตะ `hr_welfare_db` ตัวไฟล์ SQL จึงต้องไม่มีคำสั่ง `USE` หรือ `CREATE DATABASE`

### ขึ้นเครื่อง server จริง (Dokploy)

ผู้ใช้ → `http://IP:PORT` → `hr-client` (nginx ส่งหน้าเว็บ และส่งต่อ `/api`) → `hr-server` ซึ่งไม่เปิด port ออกนอก Docker

| ไฟล์ | หน้าที่ |
|---|---|
| `docker-compose.yml` | `hr-client`, `hr-server` และ volume `uploads` ที่เก็บลายเซ็น |
| `.env.example` | ค่าที่ต้องตั้ง: `DATABASE_URL`, `FRONTEND_URL` และ `PORT` ที่เปิดบนเครื่อง (ไม่ใส่ = 8080) |
| `client/Dockerfile`, `client/nginx/default.conf` | build ด้วย Bun 1.4.5 แล้วส่งไฟล์ด้วย nginx |
| `server/Dockerfile` | build และรันด้วย Bun 1.4.5 ไม่ใช้ root |

1. สร้างผู้ใช้ MySQL ของระบบนี้ และ import `sql/hr_welfare_db.sql`

   ```sql
   CREATE USER 'cmt_hr_app'@'%' IDENTIFIED BY 'รหัสผ่าน';
   GRANT SELECT, INSERT, UPDATE, DELETE ON hr_welfare_db.* TO 'cmt_hr_app'@'%';
   ```

2. Dokploy → General: เลือก branch ที่มีไฟล์ชุดนี้ และ Compose Path เป็น `./docker-compose.yml`
3. Dokploy → Environment: ใส่ค่าตาม `.env.example` เช่น `PORT=8080` และ `FRONTEND_URL=http://IP:8080` ซึ่งต้องตรงกับที่อยู่ในเบราว์เซอร์ทุกตัวอักษร (ห้ามใช้ port 80, 443, 3000 เพราะ Dokploy ใช้อยู่)
4. กด Deploy แล้วสร้าง admin คนแรก (ถ้ายังไม่มี) ใน terminal ของ `hr-server`: `bun dist/scripts/create-admin.js admin "ชื่อ สกุล"`

เมื่อมีโดเมน: เพิ่มใน Dokploy → Domains เลือก service `hr-client` port `80` เปิด HTTPS เปลี่ยน `FRONTEND_URL` เป็น `https://โดเมน` แล้ว Deploy ใหม่

รันในเครื่องตัวเอง: คัดลอก `.env.example` เป็น `.env` แล้วรัน `docker compose up -d --build` เปิดที่ `http://localhost:8080`

- การเปิดผ่าน `http://` ไม่เข้ารหัส ใช้เฉพาะในเครือข่ายบริษัท ห้ามเปิด port นี้ออกอินเทอร์เน็ต
- ผู้ใช้ MySQL ที่มีรหัสผ่านและไม่ได้ต่อแบบ TLS ต้องต่อท้าย `DATABASE_URL` ด้วย `?allowPublicKeyRetrieval=true` ไม่อย่างนั้น server จะต่อไม่ได้หลัง MySQL restart
- สำรองทั้งฐานข้อมูลและ volume `uploads` ห้ามลบ volume นี้ หรือใช้ `docker compose down -v` เพราะลายเซ็นจะหายทั้งหมด
