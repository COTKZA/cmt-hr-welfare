-- ฐานข้อมูลสวัสดิการพนักงาน (MySQL 8)
-- จากฟอร์ม FR-GA-004, FR-WL-002, FR-WL-003, FR-WL-011
CREATE DATABASE IF NOT EXISTS hr_welfare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hr_welfare;

-- ===== ผู้ใช้งานระบบ =====
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,   -- เก็บค่า hash (bcrypt/argon2) ห้ามเก็บรหัสจริง
  role          ENUM('admin','hr','ceo') NOT NULL DEFAULT 'hr',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ===== ข้อมูลหลัก =====
CREATE TABLE companies (
  company_id   INT AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(200) NOT NULL UNIQUE
);

CREATE TABLE departments (
  department_id   INT AUTO_INCREMENT PRIMARY KEY,
  department_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE positions (
  position_id   INT AUTO_INCREMENT PRIMARY KEY,
  position_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE employees (
  employee_id   INT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(20)  NOT NULL UNIQUE,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  company_id    INT NOT NULL,
  department_id INT NOT NULL,
  position_id   INT NOT NULL,
  start_date    DATE NOT NULL,          -- ใช้คำนวณอายุงาน (ไม่เก็บอายุงานซ้ำ)
  end_date      DATE NULL,
  FOREIGN KEY (company_id)    REFERENCES companies(company_id),
  FOREIGN KEY (department_id) REFERENCES departments(department_id),
  FOREIGN KEY (position_id)   REFERENCES positions(position_id)
);

-- ===== เสื้อฟอร์มและของแจก (FR-WL-003, FR-WL-011) =====
CREATE TABLE items (
  item_id    INT AUTO_INCREMENT PRIMARY KEY,
  item_name  VARCHAR(100) NOT NULL,
  gender     ENUM('M','F','U') NOT NULL DEFAULT 'U',
  has_size   BOOLEAN NOT NULL DEFAULT TRUE,
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  UNIQUE (item_name, gender)
);

CREATE TABLE distribution_rounds (
  round_id           INT AUTO_INCREMENT PRIMARY KEY,
  round_type         ENUM('NEW_HIRE','ANNUAL') NOT NULL,
  form_date          DATE NULL,          -- วันที่ของใบลงทะเบียนพนักงานใหม่
  year_be            SMALLINT NOT NULL,
  reply_deadline     DATE NULL,
  service_cutoff     DATE NULL,          -- นับอายุงานถึงวันที่
  min_service_months SMALLINT NOT NULL DEFAULT 0,  -- ประจำปี = 12
  quota_qty          SMALLINT NULL                 -- ประจำปี = 2 ตัว
);

CREATE TABLE item_requests (
  request_id  INT AUTO_INCREMENT PRIMARY KEY,
  round_id    INT NOT NULL,
  employee_id INT NOT NULL,
  received_at DATETIME NULL,             -- แทนช่องลงชื่อผู้รับ
  UNIQUE (round_id, employee_id),
  FOREIGN KEY (round_id)    REFERENCES distribution_rounds(round_id),
  FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
);

CREATE TABLE item_request_lines (
  request_id INT NOT NULL,
  item_id    INT NOT NULL,
  size       ENUM('-','S','M','L','XL','2XL','3XL') NOT NULL DEFAULT '-',
  qty        SMALLINT UNSIGNED NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0,  -- ราคา ณ วันที่เบิก
  PRIMARY KEY (request_id, item_id, size),
  CHECK (qty > 0),
  FOREIGN KEY (request_id) REFERENCES item_requests(request_id) ON DELETE CASCADE,
  FOREIGN KEY (item_id)    REFERENCES items(item_id)
);

-- ===== สวัสดิการฌาปนกิจ (FR-WL-002) =====
CREATE TABLE relationship_types (
  relationship_id INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE funeral_rates (             -- ฟอร์มไม่ได้ระบุอัตรา ต้องกรอกตามระเบียบบริษัท
  rate_id            INT AUTO_INCREMENT PRIMARY KEY,
  relationship_id    INT NOT NULL,
  min_service_months SMALLINT NOT NULL DEFAULT 0,
  amount             DECIMAL(10,2) NOT NULL,
  effective_from     DATE NOT NULL,
  UNIQUE (relationship_id, min_service_months, effective_from),
  FOREIGN KEY (relationship_id) REFERENCES relationship_types(relationship_id)
);

CREATE TABLE funeral_claims (
  claim_id        INT AUTO_INCREMENT PRIMARY KEY,
  notified_date   DATE NOT NULL,
  employee_id     INT NOT NULL,          -- พนักงานเจ้าของสิทธิ์
  reporter_name   VARCHAR(200) NULL,     -- กรณีพนักงานเสียชีวิต
  deceased_name   VARCHAR(200) NOT NULL,
  relationship_id INT NOT NULL,
  death_date      DATE NOT NULL,
  funeral_at      DATETIME NULL,
  approved_amount DECIMAL(10,2) NULL,    -- เก็บยอดที่จ่ายจริง
  FOREIGN KEY (employee_id)     REFERENCES employees(employee_id),
  FOREIGN KEY (relationship_id) REFERENCES relationship_types(relationship_id)
);

-- ===== บันทึกข้อความภายใน (FR-GA-004) =====
CREATE TABLE memos (
  memo_id       INT AUTO_INCREMENT PRIMARY KEY,
  department_id INT NOT NULL,
  year_be       SMALLINT NOT NULL,
  seq_no        INT NOT NULL,
  to_text       VARCHAR(255) NOT NULL,
  cc_text       VARCHAR(255) NULL,
  subject       VARCHAR(255) NOT NULL,
  urgency       ENUM('6_DAYS','3_DAYS','1_DAY','HALF_DAY','IMMEDIATE','OTHER') NOT NULL,
  urgency_other VARCHAR(100) NULL,
  message       TEXT NOT NULL,
  actions       SET('PROCEED','FILE','CONTACT_ME','APPROVE','RETURN_DOC','COMMENT','INFORM') NULL,
  contact_by    TIME NULL,
  return_doc    VARCHAR(255) NULL,
  inform_by     DATETIME NULL,
  prepared_by   INT NOT NULL,
  reviewed_by   INT NULL,
  approved_by   INT NULL,
  UNIQUE (department_id, year_be, seq_no),
  FOREIGN KEY (department_id) REFERENCES departments(department_id),
  FOREIGN KEY (prepared_by)   REFERENCES employees(employee_id),
  FOREIGN KEY (reviewed_by)   REFERENCES employees(employee_id),
  FOREIGN KEY (approved_by)   REFERENCES employees(employee_id)
);

CREATE TABLE memo_responses (
  response_id     INT AUTO_INCREMENT PRIMARY KEY,
  memo_id         INT NOT NULL,
  related_persons TEXT NULL,
  methods         SET('DIRECT','PHONE','MEETING','MORNING_TALK','OTHER') NULL,
  method_other    VARCHAR(255) NULL,
  informed_at     DATETIME NULL,
  other_note      TEXT NULL,
  handled_by      INT NOT NULL,
  handled_date    DATE NOT NULL,
  closed_by       INT NULL,
  closed_date     DATE NULL,
  FOREIGN KEY (memo_id)    REFERENCES memos(memo_id),
  FOREIGN KEY (handled_by) REFERENCES employees(employee_id),
  FOREIGN KEY (closed_by)  REFERENCES employees(employee_id)
);

-- ===== View สำหรับรายงาน =====
CREATE VIEW v_annual_eligible AS
SELECT r.round_id, e.employee_id, e.employee_code, e.first_name, e.last_name,
       TIMESTAMPDIFF(MONTH, e.start_date, r.service_cutoff) AS service_months
FROM distribution_rounds r
JOIN employees e
  ON TIMESTAMPDIFF(MONTH, e.start_date, r.service_cutoff) >= r.min_service_months
 AND (e.end_date IS NULL OR e.end_date > r.service_cutoff)
WHERE r.round_type = 'ANNUAL';

CREATE VIEW v_request_totals AS
SELECT q.request_id, q.round_id, q.employee_id,
       SUM(l.qty) AS total_qty, SUM(l.qty * l.unit_price) AS total_price
FROM item_requests q
JOIN item_request_lines l ON l.request_id = q.request_id
GROUP BY q.request_id, q.round_id, q.employee_id;

-- ===== ข้อมูลตั้งต้นจากหัวฟอร์ม =====
INSERT INTO companies (company_name) VALUES
 ('บริษัท คาร์เปท เมกเกอร์ (ประเทศไทย) จำกัด'),
 ('บริษัท คาร์เปท เมกเกอร์ พี2ดับบลิว (ประเทศไทย) จำกัด');

INSERT INTO items (item_name, gender, has_size) VALUES
 ('โปโล','M',1),('โปโล','F',1),('ผ้าไทย','M',1),('ผ้าไทย','F',1),
 ('เชิ้ต','M',1),('เชิ้ต','F',1),('ช็อป','U',1),('ยืด','U',1),
 ('Sport','U',1),('กระบอกน้ำ','U',0);
