-- =====================================================================
--  ฐานข้อมูลสวัสดิการพนักงาน (hr_welfare_db_new)
--  MySQL 8.0 ขึ้นไป | InnoDB | utf8mb4 / utf8mb4_0900_ai_ci
--
--  ที่มา: FR-WL-002, FR-WL-003, FR-WL-007, FR-WL-011, FR-GA-004
--
--  หลักการ
--   1) วันที่เก็บเป็น ค.ศ. (DATE) ส่วน "ปี พ.ศ." เก็บแยกในคอลัมน์ *_year_be
--   2) แผนก/ตำแหน่ง/ราคา/วันเริ่มงาน ถูกคัดลอกไว้ในเอกสาร ณ วันที่ทำรายการ
--      เพื่อให้พิมพ์เอกสารย้อนหลังได้ตรงเดิม แม้พนักงานย้ายแผนกหรือราคาเปลี่ยน
--   3) UNIQUE ใช้กับ "รหัส" เท่านั้น ไม่ใช้กับชื่อภาษาไทย เพราะ
--      utf8mb4_0900_ai_ci ไม่สนใจวรรณยุกต์ (ขาว = ข่าว = ข้าว)
-- =====================================================================

SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE DATABASE IF NOT EXISTS hr_welfare_db_new
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE hr_welfare_db_new;

-- =====================================================================
--  1. ข้อมูลหลัก
-- =====================================================================

CREATE TABLE form_revisions (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  form_code       VARCHAR(20)  NOT NULL COMMENT 'รหัสแบบฟอร์ม เช่น FR-WL-002',
  revision_no     SMALLINT UNSIGNED NOT NULL COMMENT 'แก้ไขครั้งที่',
  title_th        VARCHAR(200) NOT NULL COMMENT 'ชื่อแบบฟอร์ม',
  effective_date  DATE         NOT NULL COMMENT 'วันที่เริ่มใช้',
  PRIMARY KEY (id),
  UNIQUE KEY uk_form_revisions (form_code, revision_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='ทะเบียนแบบฟอร์มและครั้งที่แก้ไข (ข้อความท้ายกระดาษ)';

CREATE TABLE companies (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code       VARCHAR(10)  NOT NULL COMMENT 'รหัสบริษัท',
  name_th    VARCHAR(200) NOT NULL COMMENT 'ชื่อบริษัท',
  is_active  BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_companies_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='บริษัท';

CREATE TABLE departments (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code       VARCHAR(20)  NOT NULL COMMENT 'รหัสแผนก ใช้เป็นส่วนหน้าของเลขที่ Memo ด้วย',
  name_th    VARCHAR(150) NOT NULL COMMENT 'ชื่อแผนก/หน่วยงาน',
  is_active  BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_departments_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='แผนก/หน่วยงาน';

CREATE TABLE positions (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code       VARCHAR(20)  NOT NULL COMMENT 'รหัสตำแหน่ง',
  name_th    VARCHAR(150) NOT NULL COMMENT 'ชื่อตำแหน่ง',
  is_active  BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_positions_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='ตำแหน่งงาน';

CREATE TABLE employees (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id     INT UNSIGNED NOT NULL,
  employee_code  VARCHAR(20)  NOT NULL COMMENT 'รหัสพนักงาน',
  title_th       VARCHAR(30)  NULL COMMENT 'คำนำหน้า',
  first_name     VARCHAR(100) NOT NULL COMMENT 'ชื่อ',
  last_name      VARCHAR(100) NOT NULL COMMENT 'สกุล',
  department_id  INT UNSIGNED NOT NULL COMMENT 'แผนกปัจจุบัน',
  position_id    INT UNSIGNED NULL COMMENT 'ตำแหน่งปัจจุบัน',
  hire_date      DATE         NOT NULL COMMENT 'วันเริ่มงาน',
  end_date       DATE         NULL COMMENT 'วันพ้นสภาพพนักงาน (NULL = ยังทำงานอยู่)',
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_employees_code (company_id, employee_code),
  KEY ix_employees_name (first_name, last_name),
  KEY ix_employees_department (department_id),
  KEY ix_employees_position (position_id),
  CONSTRAINT fk_employees_company    FOREIGN KEY (company_id)    REFERENCES companies (id),
  CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments (id),
  CONSTRAINT fk_employees_position   FOREIGN KEY (position_id)   REFERENCES positions (id),
  CONSTRAINT ck_employees_dates CHECK (end_date IS NULL OR end_date >= hire_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='พนักงาน';

CREATE TABLE users (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username       VARCHAR(50)  NOT NULL COMMENT 'ชื่อผู้ใช้ (ไม่แยกตัวพิมพ์เล็ก/ใหญ่)',
  password_hash  VARCHAR(255) NOT NULL COMMENT 'ค่า hash (scrypt) เท่านั้น ห้ามเก็บรหัสผ่านจริง',
  full_name      VARCHAR(200) NOT NULL COMMENT 'ชื่อ-สกุล ใช้แสดงเป็นผู้ลงชื่อในเอกสาร',
  role           ENUM('admin','hr','ceo') NOT NULL COMMENT 'สิทธิการใช้งาน',
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='ผู้ใช้งานระบบ';

CREATE TABLE sessions (
  id              VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL COMMENT 'ค่า SHA-256 ของรหัสใน cookie ไม่เก็บรหัสจริง (แยกตัวพิมพ์เล็ก/ใหญ่)',
  user_id         INT UNSIGNED NOT NULL COMMENT 'ผู้ใช้ที่ login',
  created_at      DATETIME(3)  NOT NULL COMMENT 'เวลาที่ login (UTC)',
  expires_at      DATETIME(3)  NOT NULL COMMENT 'เวลาหมดอายุ (UTC)',
  last_active_at  DATETIME(3)  NOT NULL COMMENT 'เวลาที่ใช้งานล่าสุด (UTC)',
  mfa             ENUM('pending','verified') NULL COMMENT 'สถานะการยืนยันตัวตนขั้นที่ 2 (NULL = ไม่ใช้)',
  metadata        JSON         NULL COMMENT 'ข้อมูลประกอบ เช่น อุปกรณ์ที่ใช้ login',
  PRIMARY KEY (id),
  KEY ix_sessions_user (user_id),
  KEY ix_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='การ login ที่ยังใช้งานอยู่ (cookie session)';

-- =====================================================================
--  2. FR-GA-004  General Memorandum
-- =====================================================================

CREATE TABLE memos (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  department_id     INT UNSIGNED NOT NULL COMMENT 'หน่วยงานผู้แจ้ง (ส่วนที่ 1 ของเลขที่)',
  memo_year_be      SMALLINT UNSIGNED NOT NULL COMMENT 'ปี พ.ศ. (ส่วนที่ 2 ของเลขที่)',
  seq_no            INT UNSIGNED NOT NULL COMMENT 'ลำดับที่ (ส่วนที่ 3 ของเลขที่)',
  to_text           VARCHAR(500) NOT NULL COMMENT 'เรียน',
  cc_text           VARCHAR(500) NULL COMMENT 'สำเนาเรียน',
  subject           VARCHAR(300) NOT NULL COMMENT 'เรื่อง',
  urgency           ENUM('WITHIN_6_DAYS','WITHIN_3_DAYS','WITHIN_1_DAY','WITHIN_HALF_DAY','IMMEDIATE','OTHER')
                    NOT NULL COMMENT 'ความสำคัญเร่งด่วน (วันทำการ)',
  urgency_other     VARCHAR(200) NULL COMMENT 'ความเร่งด่วนอื่นๆ (ระบุ)',
  body              TEXT         NOT NULL COMMENT 'ข้อความ',
  -- "จึงเรียนมาเพื่อทราบ และ ..." เลือกได้หลายช่อง
  req_handle        BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'โปรดจัดการ',
  req_file          BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'โปรดเก็บเข้าแฟ้ม',
  req_approval      BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'เพื่อการอนุมัติของท่าน',
  req_comment       BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'ขอความคิดเห็นจากท่าน',
  req_contact       BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'โปรดติดต่อข้าพเจ้าภายในเวลา',
  contact_by_time   TIME         NULL COMMENT 'เวลาที่ให้ติดต่อกลับ',
  req_return        BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'ส่ง...คืนด้วย',
  return_item       VARCHAR(200) NULL COMMENT 'สิ่งที่ให้ส่งคืน',
  req_inform        BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'แจ้งให้ผู้ที่เกี่ยวข้องทราบ',
  inform_by_at      DATETIME     NULL COMMENT 'ให้แจ้งภายในวันที่/เวลา',
  prepared_by       INT UNSIGNED NOT NULL COMMENT 'ผู้จัดเตรียมเอกสาร (users.id)',
  reviewed_by       INT UNSIGNED NULL COMMENT 'ผู้ทบทวนเอกสาร (users.id)',
  reviewed_at       DATETIME     NULL,
  approved_by       INT UNSIGNED NULL COMMENT 'ผู้อนุมัติเอกสาร (users.id)',
  approved_at       DATETIME     NULL,
  created_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_memos_no (department_id, memo_year_be, seq_no),
  KEY ix_memos_prepared (prepared_by),
  KEY ix_memos_reviewed (reviewed_by),
  KEY ix_memos_approved (approved_by),
  CONSTRAINT fk_memos_department FOREIGN KEY (department_id) REFERENCES departments (id),
  CONSTRAINT fk_memos_prepared   FOREIGN KEY (prepared_by)   REFERENCES users (id),
  CONSTRAINT fk_memos_reviewed   FOREIGN KEY (reviewed_by)   REFERENCES users (id),
  CONSTRAINT fk_memos_approved   FOREIGN KEY (approved_by)   REFERENCES users (id),
  CONSTRAINT ck_memos_year    CHECK (memo_year_be BETWEEN 2500 AND 2700),
  CONSTRAINT ck_memos_urgency CHECK (urgency <> 'OTHER' OR urgency_other IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-GA-004 ส่วนที่ 1 ผู้แจ้งข่าวสาร';

CREATE TABLE memo_responses (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  memo_id            INT UNSIGNED NOT NULL,
  related_persons    VARCHAR(1000) NULL COMMENT 'ผู้ที่เกี่ยวข้องมี',
  via_direct         BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'บอกกล่าวโดยตรง',
  via_phone          BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'ทางโทรศัพท์',
  via_meeting        BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'การประชุมชี้แจง',
  via_morning_talk   BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Morning Talk',
  via_other          VARCHAR(200) NULL COMMENT 'ช่องทางอื่นๆ (ระบุ)',
  informed_at        DATETIME     NULL COMMENT 'แจ้งเมื่อวันที่/เวลา',
  other_note         VARCHAR(1000) NULL COMMENT 'อื่นๆ (ระบุ)',
  handled_by         INT UNSIGNED NOT NULL COMMENT 'ผู้แจ้ง/ผู้ดำเนินการ (employees.id เพราะอาจไม่มีบัญชีผู้ใช้)',
  handled_position_id INT UNSIGNED NULL COMMENT 'ตำแหน่งผู้ดำเนินการ ณ วันที่ลงชื่อ',
  handled_date       DATE         NOT NULL,
  closed_by          INT UNSIGNED NULL COMMENT 'ผู้ตรวจสอบและอนุมัติปิด (users.id)',
  closed_position_id INT UNSIGNED NULL COMMENT 'ตำแหน่งผู้อนุมัติปิด ณ วันที่ลงชื่อ',
  closed_date        DATE         NULL,
  PRIMARY KEY (id),
  KEY ix_memo_responses_memo (memo_id),
  KEY ix_memo_responses_handled (handled_by),
  KEY ix_memo_responses_closed (closed_by),
  KEY ix_memo_responses_hpos (handled_position_id),
  KEY ix_memo_responses_cpos (closed_position_id),
  CONSTRAINT fk_memo_responses_memo    FOREIGN KEY (memo_id)    REFERENCES memos (id) ON DELETE CASCADE,
  CONSTRAINT fk_memo_responses_handled FOREIGN KEY (handled_by) REFERENCES employees (id),
  CONSTRAINT fk_memo_responses_closed  FOREIGN KEY (closed_by)  REFERENCES users (id),
  CONSTRAINT fk_memo_responses_hpos    FOREIGN KEY (handled_position_id) REFERENCES positions (id),
  CONSTRAINT fk_memo_responses_cpos    FOREIGN KEY (closed_position_id)  REFERENCES positions (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-GA-004 ส่วนที่ 2 ผู้รับข่าวสาร (1 Memo ตอบได้หลายหน่วยงาน)';

-- =====================================================================
--  3. FR-WL-007  เยี่ยมไข้
-- =====================================================================

CREATE TABLE sick_visits (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  employee_id        INT UNSIGNED NOT NULL COMMENT 'พนักงานที่เจ็บป่วย',
  department_id      INT UNSIGNED NOT NULL COMMENT 'แผนก ณ วันที่เยี่ยม',
  visit_date         DATE         NOT NULL COMMENT 'วันที่เยี่ยมไข้',
  visit_cost         DECIMAL(10,2) NOT NULL COMMENT 'ค่าใช้จ่ายในการเยี่ยมไข้ (บาท)',
  illness_cause      VARCHAR(500) NOT NULL COMMENT 'สาเหตุการเจ็บป่วย (ข้อมูลสุขภาพ ควรจำกัดสิทธิ์)',
  approved_date      DATE         NULL COMMENT 'วันที่อนุมัติ (หัวแบบฟอร์ม)',
  approved_by        INT UNSIGNED NULL COMMENT 'ผู้อนุมัติ (users.id)',
  received_by_name   VARCHAR(200) NULL COMMENT 'ผู้ลงชื่อรับของเยี่ยมไข้ (อาจเป็นญาติ)',
  received_at        DATETIME     NULL,
  signature_path     VARCHAR(255) NULL COMMENT 'ที่เก็บไฟล์ลายเซ็น',
  memo_id            INT UNSIGNED NULL COMMENT 'Memo รายงานการเยี่ยมไข้ FR-GA-004',
  created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_sick_visits_employee (employee_id, visit_date),
  KEY ix_sick_visits_date (visit_date),
  KEY ix_sick_visits_department (department_id),
  KEY ix_sick_visits_approved (approved_by),
  KEY ix_sick_visits_memo (memo_id),
  CONSTRAINT fk_sick_visits_employee   FOREIGN KEY (employee_id)   REFERENCES employees (id),
  CONSTRAINT fk_sick_visits_department FOREIGN KEY (department_id) REFERENCES departments (id),
  CONSTRAINT fk_sick_visits_approved   FOREIGN KEY (approved_by)   REFERENCES users (id),
  CONSTRAINT fk_sick_visits_memo       FOREIGN KEY (memo_id)       REFERENCES memos (id),
  CONSTRAINT ck_sick_visits_cost CHECK (visit_cost >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-WL-007 บันทึกสวัสดิการเยี่ยมไข้';

-- =====================================================================
--  4. FR-WL-002  ฌาปนกิจศพและเงินช่วยเหลือ
-- =====================================================================

CREATE TABLE relationships (
  code        VARCHAR(20)  NOT NULL COMMENT 'SELF = พนักงานเสียชีวิตเอง',
  name_th     VARCHAR(100) NOT NULL COMMENT 'ความสัมพันธ์กับพนักงาน',
  sort_order  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='ความสัมพันธ์ของผู้เสียชีวิตกับพนักงาน';

CREATE TABLE funeral_benefit_rates (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  relationship_code   VARCHAR(20)   NOT NULL,
  min_service_months  SMALLINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'อายุงานตั้งแต่ (เดือน)',
  max_service_months  SMALLINT UNSIGNED NULL COMMENT 'อายุงานน้อยกว่า (เดือน) NULL = ไม่จำกัด',
  amount              DECIMAL(10,2) NOT NULL COMMENT 'เงินสวัสดิการ (บาท)',
  effective_from      DATE          NOT NULL,
  effective_to        DATE          NULL COMMENT 'NULL = ยังใช้อยู่',
  PRIMARY KEY (id),
  UNIQUE KEY uk_funeral_rates (relationship_code, min_service_months, effective_from),
  CONSTRAINT fk_funeral_rates_relationship FOREIGN KEY (relationship_code) REFERENCES relationships (code),
  CONSTRAINT ck_funeral_rates_amount  CHECK (amount >= 0),
  CONSTRAINT ck_funeral_rates_service CHECK (max_service_months IS NULL OR max_service_months > min_service_months),
  CONSTRAINT ck_funeral_rates_dates   CHECK (effective_to IS NULL OR effective_to >= effective_from)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='อัตราเงินสวัสดิการตามความสัมพันธ์และอายุงาน (รอตัวเลขจากระเบียบบริษัท)';

CREATE TABLE funeral_claims (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  claim_year_be      SMALLINT UNSIGNED NOT NULL COMMENT 'ปี พ.ศ. (หัวแบบฟอร์ม)',
  seq_no             INT UNSIGNED NOT NULL COMMENT 'ลำดับที่ในปีนั้น',
  notified_date      DATE         NOT NULL COMMENT 'วันที่ได้รับแจ้ง',
  employee_id        INT UNSIGNED NOT NULL COMMENT 'พนักงานเจ้าของสิทธิ (กรณี SELF คือพนักงานที่เสียชีวิต)',
  informant_name     VARCHAR(200) NULL COMMENT 'ชื่อผู้แจ้ง บังคับกรอกเมื่อพนักงานเสียชีวิตเอง',
  deceased_name      VARCHAR(200) NOT NULL COMMENT 'ผู้เสียชีวิต',
  relationship_code  VARCHAR(20)  NOT NULL COMMENT 'ความสัมพันธ์',
  death_date         DATE         NOT NULL COMMENT 'วันที่เสียชีวิต',
  cremation_date     DATE         NULL COMMENT 'กำหนดฌาปนกิจศพ',
  hire_date          DATE         NOT NULL COMMENT 'วันเริ่มงาน (คัดลอกจากพนักงาน)',
  service_until_date DATE         NOT NULL COMMENT 'นับอายุงานถึงวันที่',
  service_months     SMALLINT UNSIGNED
                     GENERATED ALWAYS AS (TIMESTAMPDIFF(MONTH, hire_date, service_until_date)) STORED
                     COMMENT 'อายุงานรวม (เดือน) คำนวณอัตโนมัติ',
  benefit_amount     DECIMAL(10,2) NULL COMMENT 'เงินสวัสดิการที่ได้ (บาท) NULL = ยังไม่สรุป',
  created_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_funeral_claims_no (claim_year_be, seq_no),
  KEY ix_funeral_claims_employee (employee_id),
  KEY ix_funeral_claims_relationship (relationship_code),
  CONSTRAINT fk_funeral_claims_employee     FOREIGN KEY (employee_id)       REFERENCES employees (id),
  CONSTRAINT fk_funeral_claims_relationship FOREIGN KEY (relationship_code) REFERENCES relationships (code),
  CONSTRAINT ck_funeral_claims_year      CHECK (claim_year_be BETWEEN 2500 AND 2700),
  CONSTRAINT ck_funeral_claims_informant CHECK (relationship_code <> 'SELF' OR informant_name IS NOT NULL),
  CONSTRAINT ck_funeral_claims_death     CHECK (death_date <= notified_date),
  CONSTRAINT ck_funeral_claims_cremation CHECK (cremation_date IS NULL OR cremation_date >= death_date),
  CONSTRAINT ck_funeral_claims_service   CHECK (service_until_date >= hire_date),
  CONSTRAINT ck_funeral_claims_amount    CHECK (benefit_amount IS NULL OR benefit_amount >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-WL-002 บันทึกการแจ้งขอสวัสดิการฌาปนกิจศพและเงินช่วยเหลือ';

-- =====================================================================
--  5. สิ่งของสวัสดิการ (ใช้ร่วมกันระหว่าง FR-WL-003 และ FR-WL-011)
-- =====================================================================

CREATE TABLE sizes (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code        VARCHAR(10)  NOT NULL COMMENT 'S, M, L, XL, 2XL, 3XL, FREE = ไม่มีขนาด',
  sort_order  SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_sizes_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='ขนาด';

CREATE TABLE welfare_items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code        VARCHAR(20)  NOT NULL,
  name_th     VARCHAR(100) NOT NULL,
  category    ENUM('SHIRT','BOTTLE') NOT NULL COMMENT 'เสื้อ / กระบอกน้ำ',
  sort_order  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_welfare_items_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='แบบเสื้อและของสวัสดิการ';

CREATE TABLE item_variants (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  item_id        INT UNSIGNED NOT NULL,
  size_id        INT UNSIGNED NOT NULL,
  current_price  DECIMAL(10,2) NULL COMMENT 'ราคาปัจจุบันต่อหน่วย (บาท) NULL = ยังไม่กำหนด',
  is_active      BOOLEAN      NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uk_item_variants (item_id, size_id),
  KEY ix_item_variants_size (size_id),
  CONSTRAINT fk_item_variants_item FOREIGN KEY (item_id) REFERENCES welfare_items (id),
  CONSTRAINT fk_item_variants_size FOREIGN KEY (size_id) REFERENCES sizes (id),
  CONSTRAINT ck_item_variants_price CHECK (current_price IS NULL OR current_price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='แบบ + ขนาดที่เลือกได้จริง';

-- =====================================================================
--  6. FR-WL-003  สวัสดิการพนักงานเริ่มงานใหม่
-- =====================================================================

CREATE TABLE new_hire_issues (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  issue_date        DATE         NOT NULL COMMENT 'วันที่ (หัวแบบฟอร์ม)',
  employee_id       INT UNSIGNED NOT NULL,
  department_id     INT UNSIGNED NOT NULL COMMENT 'แผนก ณ วันที่รับ',
  position_id       INT UNSIGNED NULL COMMENT 'ตำแหน่ง ณ วันที่รับ',
  received_at       DATETIME     NULL COMMENT 'วันเวลาที่ลงชื่อรับ',
  signature_path    VARCHAR(255) NULL COMMENT 'ที่เก็บไฟล์ลายเซ็น',
  created_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_new_hire_issues_employee (employee_id) COMMENT 'รับสิทธิพนักงานใหม่ได้ครั้งเดียว',
  KEY ix_new_hire_issues_date (issue_date),
  KEY ix_new_hire_issues_department (department_id),
  KEY ix_new_hire_issues_position (position_id),
  CONSTRAINT fk_new_hire_issues_employee   FOREIGN KEY (employee_id)   REFERENCES employees (id),
  CONSTRAINT fk_new_hire_issues_department FOREIGN KEY (department_id) REFERENCES departments (id),
  CONSTRAINT fk_new_hire_issues_position   FOREIGN KEY (position_id)   REFERENCES positions (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-WL-003 ใบลงทะเบียนรับสวัสดิการพนักงานเริ่มงานใหม่';

CREATE TABLE new_hire_issue_items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  issue_id    INT UNSIGNED NOT NULL,
  variant_id  INT UNSIGNED NOT NULL,
  quantity    SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  unit_price  DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT 'ราคาต่อหน่วย ณ วันที่รับ',
  line_total  DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED COMMENT 'ราคารวมต่อรายการ',
  PRIMARY KEY (id),
  UNIQUE KEY uk_new_hire_issue_items (issue_id, variant_id),
  KEY ix_new_hire_issue_items_variant (variant_id),
  CONSTRAINT fk_new_hire_items_issue   FOREIGN KEY (issue_id)   REFERENCES new_hire_issues (id) ON DELETE CASCADE,
  CONSTRAINT fk_new_hire_items_variant FOREIGN KEY (variant_id) REFERENCES item_variants (id),
  CONSTRAINT ck_new_hire_items_qty   CHECK (quantity > 0),
  CONSTRAINT ck_new_hire_items_price CHECK (unit_price >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-WL-003 รายการเสื้อ/กระบอกน้ำที่รับ';

-- =====================================================================
--  7. FR-WL-011  สำรวจและรับเสื้อฟอร์มประจำปี
-- =====================================================================

CREATE TABLE uniform_surveys (
  id                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  survey_year_be       SMALLINT UNSIGNED NOT NULL COMMENT 'ประจำปี (พ.ศ.)',
  return_due_date      DATE NOT NULL COMMENT 'ส่งแบบตอบกลับคืนภายในวันที่',
  service_cutoff_date  DATE NOT NULL COMMENT 'นับอายุงานถึงวันที่',
  min_service_months   SMALLINT UNSIGNED NOT NULL DEFAULT 12 COMMENT 'อายุงานขั้นต่ำ (ครบ 1 ปี)',
  max_shirts           SMALLINT UNSIGNED NOT NULL DEFAULT 2 COMMENT 'จำนวนเสื้อต่อคน (ท่านละ 2 ตัว)',
  PRIMARY KEY (id),
  UNIQUE KEY uk_uniform_surveys_year (survey_year_be),
  CONSTRAINT ck_uniform_surveys_year CHECK (survey_year_be BETWEEN 2500 AND 2700)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-WL-011 รอบสำรวจเสื้อฟอร์มประจำปี';

CREATE TABLE uniform_responses (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  survey_id         INT UNSIGNED NOT NULL,
  employee_id       INT UNSIGNED NOT NULL,
  department_id     INT UNSIGNED NOT NULL COMMENT 'แผนก ณ วันที่สำรวจ',
  position_id       INT UNSIGNED NULL COMMENT 'ตำแหน่ง ณ วันที่สำรวจ',
  polo_size_id      INT UNSIGNED NULL COMMENT 'ช่อง "เสื้อ Polo / Size" ช่องแรกในแบบฟอร์ม',
  responded_date    DATE         NULL COMMENT 'วันที่ส่งแบบตอบกลับ',
  received_at       DATETIME     NULL COMMENT 'วันเวลาที่ลงชื่อรับเสื้อ',
  signature_path    VARCHAR(255) NULL COMMENT 'ที่เก็บไฟล์ลายเซ็น',
  created_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_uniform_responses (survey_id, employee_id),
  KEY ix_uniform_responses_employee (employee_id),
  KEY ix_uniform_responses_department (department_id),
  KEY ix_uniform_responses_position (position_id),
  KEY ix_uniform_responses_polo (polo_size_id),
  CONSTRAINT fk_uniform_responses_survey     FOREIGN KEY (survey_id)     REFERENCES uniform_surveys (id),
  CONSTRAINT fk_uniform_responses_employee   FOREIGN KEY (employee_id)   REFERENCES employees (id),
  CONSTRAINT fk_uniform_responses_department FOREIGN KEY (department_id) REFERENCES departments (id),
  CONSTRAINT fk_uniform_responses_position   FOREIGN KEY (position_id)   REFERENCES positions (id),
  CONSTRAINT fk_uniform_responses_polo       FOREIGN KEY (polo_size_id)  REFERENCES sizes (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-WL-011 แบบตอบกลับรายพนักงาน';

CREATE TABLE uniform_response_items (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  response_id  INT UNSIGNED NOT NULL,
  variant_id   INT UNSIGNED NOT NULL,
  quantity     SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_uniform_response_items (response_id, variant_id),
  KEY ix_uniform_response_items_variant (variant_id),
  CONSTRAINT fk_uniform_items_response FOREIGN KEY (response_id) REFERENCES uniform_responses (id) ON DELETE CASCADE,
  CONSTRAINT fk_uniform_items_variant  FOREIGN KEY (variant_id)  REFERENCES item_variants (id),
  CONSTRAINT ck_uniform_items_qty CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='FR-WL-011 แบบเสื้อ ขนาด และจำนวนที่เลือก';

-- =====================================================================
--  8. VIEW สำหรับพิมพ์กลับเป็นแบบฟอร์มเดิม
-- =====================================================================

CREATE VIEW v_fr_ga_004 AS
SELECT m.id AS memo_id,
       CONCAT(d.code, '-', m.memo_year_be, '-', LPAD(m.seq_no, 3, '0')) AS memo_no,
       d.name_th AS department_name,
       m.to_text, m.cc_text, m.subject, m.urgency, m.urgency_other, m.body,
       p.full_name AS prepared_by_name,
       r.full_name AS reviewed_by_name,
       a.full_name AS approved_by_name
FROM memos m
JOIN departments d    ON d.id = m.department_id
JOIN users p          ON p.id = m.prepared_by
LEFT JOIN users r     ON r.id = m.reviewed_by
LEFT JOIN users a     ON a.id = m.approved_by;

CREATE VIEW v_fr_wl_002 AS
SELECT c.claim_year_be, c.seq_no, c.notified_date,
       CASE WHEN c.relationship_code = 'SELF' THEN c.informant_name
            ELSE CONCAT(e.first_name, ' ', e.last_name) END AS employee_or_informant,
       c.deceased_name, r.name_th AS relationship_name,
       c.death_date, c.cremation_date, c.hire_date,
       CONCAT(c.service_months DIV 12, ' ปี ', c.service_months MOD 12, ' เดือน') AS service_text,
       c.benefit_amount
FROM funeral_claims c
JOIN employees e     ON e.id = c.employee_id
JOIN relationships r ON r.code = c.relationship_code;

CREATE VIEW v_fr_wl_003 AS
SELECT n.id AS issue_id, n.issue_date, e.employee_code,
       CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
       p.name_th AS position_name, d.name_th AS department_name,
       GROUP_CONCAT(CASE WHEN i.code = 'POLO_M'  THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS polo_m,
       GROUP_CONCAT(CASE WHEN i.code = 'POLO_F'  THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS polo_f,
       GROUP_CONCAT(CASE WHEN i.code = 'THAI_M'  THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS thai_m,
       GROUP_CONCAT(CASE WHEN i.code = 'THAI_F'  THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS thai_f,
       GROUP_CONCAT(CASE WHEN i.code = 'SHIRT_M' THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS shirt_m,
       GROUP_CONCAT(CASE WHEN i.code = 'SHIRT_F' THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS shirt_f,
       GROUP_CONCAT(CASE WHEN i.code = 'SHOP'    THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS shop,
       GROUP_CONCAT(CASE WHEN i.code = 'TSHIRT'  THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS tshirt,
       GROUP_CONCAT(CASE WHEN i.code = 'SPORT'   THEN s.code END ORDER BY s.sort_order SEPARATOR ', ') AS sport,
       COALESCE(SUM(CASE WHEN i.category = 'SHIRT'  THEN x.quantity END), 0) AS shirt_qty,
       COALESCE(SUM(CASE WHEN i.category = 'BOTTLE' THEN x.quantity END), 0) AS bottle_qty,
       COALESCE(SUM(x.line_total), 0) AS total_price,
       n.received_at
FROM new_hire_issues n
JOIN employees e        ON e.id = n.employee_id
JOIN departments d      ON d.id = n.department_id
LEFT JOIN positions p   ON p.id = n.position_id
LEFT JOIN new_hire_issue_items x ON x.issue_id = n.id
LEFT JOIN item_variants v ON v.id = x.variant_id
LEFT JOIN welfare_items i ON i.id = v.item_id
LEFT JOIN sizes s         ON s.id = v.size_id
GROUP BY n.id, n.issue_date, e.employee_code, e.first_name, e.last_name, p.name_th, d.name_th, n.received_at;

CREATE VIEW v_fr_wl_007 AS
SELECT v.id AS sick_visit_id, v.approved_date,
       e.first_name, e.last_name, d.name_th AS department_name,
       v.visit_cost, v.visit_date, v.illness_cause, v.received_by_name
FROM sick_visits v
JOIN employees e   ON e.id = v.employee_id
JOIN departments d ON d.id = v.department_id;

-- พนักงานที่มีสิทธิรับเสื้อในแต่ละรอบ (อายุงานครบตามเกณฑ์ และยังไม่พ้นสภาพ ณ วันตัดอายุงาน)
CREATE VIEW v_uniform_eligible_employees AS
SELECT s.id AS survey_id, s.survey_year_be, e.id AS employee_id, e.company_id, e.employee_code,
       CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
       e.department_id, e.position_id, e.hire_date
FROM uniform_surveys s
JOIN employees e
  ON TIMESTAMPDIFF(MONTH, e.hire_date, s.service_cutoff_date) >= s.min_service_months
 AND (e.end_date IS NULL OR e.end_date > s.service_cutoff_date);

-- 1 แถวต่อพนักงาน พร้อมตรวจจำนวนเกินสิทธิ
CREATE VIEW v_fr_wl_011 AS
SELECT r.id AS response_id, u.survey_year_be, d.name_th AS department_name,
       CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
       p.name_th AS position_name, ps.code AS polo_size,
       SUM(CASE WHEN i.code='POLO' AND s.code='S'   THEN x.quantity END) AS polo_s,
       SUM(CASE WHEN i.code='POLO' AND s.code='M'   THEN x.quantity END) AS polo_m,
       SUM(CASE WHEN i.code='POLO' AND s.code='L'   THEN x.quantity END) AS polo_l,
       SUM(CASE WHEN i.code='POLO' AND s.code='XL'  THEN x.quantity END) AS polo_xl,
       SUM(CASE WHEN i.code='POLO' AND s.code='2XL' THEN x.quantity END) AS polo_2xl,
       SUM(CASE WHEN i.code='POLO' AND s.code='3XL' THEN x.quantity END) AS polo_3xl,
       SUM(CASE WHEN i.code='SPORT' AND s.code='S'   THEN x.quantity END) AS sport_s,
       SUM(CASE WHEN i.code='SPORT' AND s.code='M'   THEN x.quantity END) AS sport_m,
       SUM(CASE WHEN i.code='SPORT' AND s.code='L'   THEN x.quantity END) AS sport_l,
       SUM(CASE WHEN i.code='SPORT' AND s.code='XL'  THEN x.quantity END) AS sport_xl,
       SUM(CASE WHEN i.code='SPORT' AND s.code='2XL' THEN x.quantity END) AS sport_2xl,
       SUM(CASE WHEN i.code='SPORT' AND s.code='3XL' THEN x.quantity END) AS sport_3xl,
       SUM(CASE WHEN i.code='SHIRT_M' AND s.code='S'   THEN x.quantity END) AS shirt_m_s,
       SUM(CASE WHEN i.code='SHIRT_M' AND s.code='M'   THEN x.quantity END) AS shirt_m_m,
       SUM(CASE WHEN i.code='SHIRT_M' AND s.code='L'   THEN x.quantity END) AS shirt_m_l,
       SUM(CASE WHEN i.code='SHIRT_M' AND s.code='XL'  THEN x.quantity END) AS shirt_m_xl,
       SUM(CASE WHEN i.code='SHIRT_M' AND s.code='2XL' THEN x.quantity END) AS shirt_m_2xl,
       SUM(CASE WHEN i.code='SHIRT_M' AND s.code='3XL' THEN x.quantity END) AS shirt_m_3xl,
       SUM(CASE WHEN i.code='SHIRT_F' AND s.code='S'   THEN x.quantity END) AS shirt_f_s,
       SUM(CASE WHEN i.code='SHIRT_F' AND s.code='M'   THEN x.quantity END) AS shirt_f_m,
       SUM(CASE WHEN i.code='SHIRT_F' AND s.code='L'   THEN x.quantity END) AS shirt_f_l,
       SUM(CASE WHEN i.code='SHIRT_F' AND s.code='XL'  THEN x.quantity END) AS shirt_f_xl,
       SUM(CASE WHEN i.code='SHIRT_F' AND s.code='2XL' THEN x.quantity END) AS shirt_f_2xl,
       SUM(CASE WHEN i.code='SHIRT_F' AND s.code='3XL' THEN x.quantity END) AS shirt_f_3xl,
       COALESCE(SUM(x.quantity), 0) AS total_qty,
       COALESCE(SUM(x.quantity), 0) > u.max_shirts AS is_over_quota,
       r.received_at
FROM uniform_responses r
JOIN uniform_surveys u ON u.id = r.survey_id
JOIN employees e       ON e.id = r.employee_id
JOIN departments d     ON d.id = r.department_id
LEFT JOIN positions p  ON p.id = r.position_id
LEFT JOIN sizes ps     ON ps.id = r.polo_size_id
LEFT JOIN uniform_response_items x ON x.response_id = r.id
LEFT JOIN item_variants v ON v.id = x.variant_id
LEFT JOIN welfare_items i ON i.id = v.item_id
LEFT JOIN sizes s         ON s.id = v.size_id
GROUP BY r.id, u.survey_year_be, u.max_shirts, d.name_th, e.first_name, e.last_name, p.name_th, ps.code, r.received_at;

-- =====================================================================
--  9. ข้อมูลตั้งต้น
-- =====================================================================

INSERT INTO form_revisions (form_code, revision_no, title_th, effective_date) VALUES
  ('FR-WL-002', 1, 'บันทึกการแจ้งขอสวัสดิการฌาปนกิจศพและเงินช่วยเหลือพนักงาน', '2016-05-30'),
  ('FR-WL-003', 0, 'ใบลงทะเบียนรับสวัสดิการสำหรับพนักงานเริ่มงานใหม่', '2018-06-22'),
  ('FR-WL-007', 0, 'ใบบันทึกสวัสดิการเยี่ยมไข้พนักงาน', '2014-03-07'),
  ('FR-WL-011', 1, 'แบบสำรวจและรับเสื้อฟอร์มพนักงาน', '2026-10-09'),
  ('FR-GA-004', 1, 'General Memorandum (Internal Communication)', '2014-04-07');

-- รหัสบริษัทเป็นรหัสสมมติ แก้ให้ตรงกับที่ใช้จริงได้
INSERT INTO companies (code, name_th) VALUES
  ('CMT', 'บริษัท คาร์เปท เมกเกอร์ (ประเทศไทย) จำกัด'),
  ('P2W', 'บริษัท คาร์เปท เมกเกอร์ พี2ดับบลิว (ประเทศไทย) จำกัด');

-- แบบฟอร์มไม่ได้ระบุรายการความสัมพันธ์ไว้ ชุดนี้เป็นค่าเริ่มต้นที่ต้องยืนยันกับระเบียบบริษัท
INSERT INTO relationships (code, name_th, sort_order) VALUES
  ('SELF',   'พนักงานเสียชีวิต', 1),
  ('FATHER', 'บิดา',   2),
  ('MOTHER', 'มารดา',  3),
  ('SPOUSE', 'คู่สมรส', 4),
  ('CHILD',  'บุตร',    5);

INSERT INTO sizes (code, sort_order) VALUES
  ('S',1), ('M',2), ('L',3), ('XL',4), ('2XL',5), ('3XL',6), ('FREE',99);

INSERT INTO welfare_items (code, name_th, category, sort_order) VALUES
  ('POLO_M',  'โปโล (ช)',   'SHIRT', 1),
  ('POLO_F',  'โปโล (ญ)',   'SHIRT', 2),
  ('THAI_M',  'ผ้าไทย (ช)', 'SHIRT', 3),
  ('THAI_F',  'ผ้าไทย (ญ)', 'SHIRT', 4),
  ('SHIRT_M', 'เชิ้ต (ช)',   'SHIRT', 5),
  ('SHIRT_F', 'เชิ้ต (ญ)',   'SHIRT', 6),
  ('SHOP',    'ช็อป',       'SHIRT', 7),
  ('TSHIRT',  'ยืด',        'SHIRT', 8),
  ('SPORT',   'กีฬา (Sport)', 'SHIRT', 9),
  ('POLO',    'โปโล (ไม่แยกชาย/หญิง ใช้ใน FR-WL-011)', 'SHIRT', 10),
  ('BOTTLE',  'กระบอกน้ำ',  'BOTTLE', 11);

INSERT INTO item_variants (item_id, size_id)
SELECT i.id, s.id
FROM welfare_items i
JOIN sizes s ON (i.category = 'SHIRT' AND s.code <> 'FREE')
             OR (i.category = 'BOTTLE' AND s.code = 'FREE')
ORDER BY i.sort_order, s.sort_order;
