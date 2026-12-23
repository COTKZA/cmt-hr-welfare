-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 23, 2026 at 01:38 AM
-- Server version: 8.0.30
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `cmt_hr_db_new`
--

-- --------------------------------------------------------

--
-- Table structure for table `companies`
--

CREATE TABLE `companies` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(10) NOT NULL COMMENT 'รหัสบริษัท',
  `name_th` varchar(200) NOT NULL COMMENT 'ชื่อบริษัท',
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='บริษัท';

--
-- Dumping data for table `companies`
--

INSERT INTO `companies` (`id`, `code`, `name_th`, `is_active`) VALUES
(1, 'CMT', 'บริษัท คาร์เปท เมกเกอร์ (ประเทศไทย) จำกัด', 1),
(2, 'P2W', 'บริษัท คาร์เปท เมกเกอร์ พี2ดับบลิว (ประเทศไทย) จำกัด', 1);

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(20) NOT NULL COMMENT 'รหัสแผนก ใช้เป็นส่วนหน้าของเลขที่ Memo ด้วย',
  `name_th` varchar(150) NOT NULL COMMENT 'ชื่อแผนก/หน่วยงาน',
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='แผนก/หน่วยงาน';

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

CREATE TABLE `employees` (
  `id` int UNSIGNED NOT NULL,
  `company_id` int UNSIGNED NOT NULL,
  `employee_code` varchar(20) NOT NULL COMMENT 'รหัสพนักงาน',
  `title_th` varchar(30) DEFAULT NULL COMMENT 'คำนำหน้า',
  `first_name` varchar(100) NOT NULL COMMENT 'ชื่อ',
  `last_name` varchar(100) NOT NULL COMMENT 'สกุล',
  `department_id` int UNSIGNED NOT NULL COMMENT 'แผนกปัจจุบัน',
  `position_id` int UNSIGNED DEFAULT NULL COMMENT 'ตำแหน่งปัจจุบัน',
  `hire_date` date NOT NULL COMMENT 'วันเริ่มงาน',
  `end_date` date DEFAULT NULL COMMENT 'วันพ้นสภาพพนักงาน (NULL = ยังทำงานอยู่)',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ;

-- --------------------------------------------------------

--
-- Table structure for table `form_revisions`
--

CREATE TABLE `form_revisions` (
  `id` int UNSIGNED NOT NULL,
  `form_code` varchar(20) NOT NULL COMMENT 'รหัสแบบฟอร์ม เช่น FR-WL-002',
  `revision_no` smallint UNSIGNED NOT NULL COMMENT 'แก้ไขครั้งที่',
  `title_th` varchar(200) NOT NULL COMMENT 'ชื่อแบบฟอร์ม',
  `effective_date` date NOT NULL COMMENT 'วันที่เริ่มใช้'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ทะเบียนแบบฟอร์มและครั้งที่แก้ไข (ข้อความท้ายกระดาษ)';

--
-- Dumping data for table `form_revisions`
--

INSERT INTO `form_revisions` (`id`, `form_code`, `revision_no`, `title_th`, `effective_date`) VALUES
(1, 'FR-WL-002', 1, 'บันทึกการแจ้งขอสวัสดิการฌาปนกิจศพและเงินช่วยเหลือพนักงาน', '2016-05-30'),
(2, 'FR-WL-003', 0, 'ใบลงทะเบียนรับสวัสดิการสำหรับพนักงานเริ่มงานใหม่', '2018-06-22'),
(3, 'FR-WL-007', 0, 'ใบบันทึกสวัสดิการเยี่ยมไข้พนักงาน', '2014-03-07'),
(4, 'FR-WL-011', 1, 'แบบสำรวจและรับเสื้อฟอร์มพนักงาน', '2026-10-09'),
(5, 'FR-GA-004', 1, 'General Memorandum (Internal Communication)', '2014-04-07');

-- --------------------------------------------------------

--
-- Table structure for table `funeral_benefit_rates`
--

CREATE TABLE `funeral_benefit_rates` (
  `id` int UNSIGNED NOT NULL,
  `relationship_code` varchar(20) NOT NULL,
  `min_service_months` smallint UNSIGNED NOT NULL DEFAULT '0' COMMENT 'อายุงานตั้งแต่ (เดือน)',
  `max_service_months` smallint UNSIGNED DEFAULT NULL COMMENT 'อายุงานน้อยกว่า (เดือน) NULL = ไม่จำกัด',
  `amount` decimal(10,2) NOT NULL COMMENT 'เงินสวัสดิการ (บาท)',
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL COMMENT 'NULL = ยังใช้อยู่'
) ;

-- --------------------------------------------------------

--
-- Table structure for table `funeral_claims`
--

CREATE TABLE `funeral_claims` (
  `id` int UNSIGNED NOT NULL,
  `claim_year_be` smallint UNSIGNED NOT NULL COMMENT 'ปี พ.ศ. (หัวแบบฟอร์ม)',
  `seq_no` int UNSIGNED NOT NULL COMMENT 'ลำดับที่ในปีนั้น',
  `notified_date` date NOT NULL COMMENT 'วันที่ได้รับแจ้ง',
  `employee_id` int UNSIGNED NOT NULL COMMENT 'พนักงานเจ้าของสิทธิ (กรณี SELF คือพนักงานที่เสียชีวิต)',
  `informant_name` varchar(200) DEFAULT NULL COMMENT 'ชื่อผู้แจ้ง บังคับกรอกเมื่อพนักงานเสียชีวิตเอง',
  `deceased_name` varchar(200) NOT NULL COMMENT 'ผู้เสียชีวิต',
  `relationship_code` varchar(20) NOT NULL COMMENT 'ความสัมพันธ์',
  `death_date` date NOT NULL COMMENT 'วันที่เสียชีวิต',
  `cremation_date` date DEFAULT NULL COMMENT 'กำหนดฌาปนกิจศพ',
  `hire_date` date NOT NULL COMMENT 'วันเริ่มงาน (คัดลอกจากพนักงาน)',
  `service_until_date` date NOT NULL COMMENT 'นับอายุงานถึงวันที่',
  `service_months` smallint UNSIGNED GENERATED ALWAYS AS (timestampdiff(MONTH,`hire_date`,`service_until_date`)) STORED COMMENT 'อายุงานรวม (เดือน) คำนวณอัตโนมัติ',
  `benefit_amount` decimal(10,2) DEFAULT NULL COMMENT 'เงินสวัสดิการที่ได้ (บาท) NULL = ยังไม่สรุป',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ;

-- --------------------------------------------------------

--
-- Table structure for table `item_variants`
--

CREATE TABLE `item_variants` (
  `id` int UNSIGNED NOT NULL,
  `item_id` int UNSIGNED NOT NULL,
  `size_id` int UNSIGNED NOT NULL,
  `current_price` decimal(10,2) DEFAULT NULL COMMENT 'ราคาปัจจุบันต่อหน่วย (บาท) NULL = ยังไม่กำหนด',
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ;

--
-- Dumping data for table `item_variants`
--

INSERT INTO `item_variants` (`id`, `item_id`, `size_id`, `current_price`, `is_active`) VALUES
(1, 1, 1, NULL, 1),
(2, 1, 2, NULL, 1),
(3, 1, 3, NULL, 1),
(4, 1, 4, NULL, 1),
(5, 1, 5, NULL, 1),
(6, 1, 6, NULL, 1),
(7, 2, 1, NULL, 1),
(8, 2, 2, NULL, 1),
(9, 2, 3, NULL, 1),
(10, 2, 4, NULL, 1),
(11, 2, 5, NULL, 1),
(12, 2, 6, NULL, 1),
(13, 3, 1, NULL, 1),
(14, 3, 2, NULL, 1),
(15, 3, 3, NULL, 1),
(16, 3, 4, NULL, 1),
(17, 3, 5, NULL, 1),
(18, 3, 6, NULL, 1),
(19, 4, 1, NULL, 1),
(20, 4, 2, NULL, 1),
(21, 4, 3, NULL, 1),
(22, 4, 4, NULL, 1),
(23, 4, 5, NULL, 1),
(24, 4, 6, NULL, 1),
(25, 5, 1, NULL, 1),
(26, 5, 2, NULL, 1),
(27, 5, 3, NULL, 1),
(28, 5, 4, NULL, 1),
(29, 5, 5, NULL, 1),
(30, 5, 6, NULL, 1),
(31, 6, 1, NULL, 1),
(32, 6, 2, NULL, 1),
(33, 6, 3, NULL, 1),
(34, 6, 4, NULL, 1),
(35, 6, 5, NULL, 1),
(36, 6, 6, NULL, 1),
(37, 7, 1, NULL, 1),
(38, 7, 2, NULL, 1),
(39, 7, 3, NULL, 1),
(40, 7, 4, NULL, 1),
(41, 7, 5, NULL, 1),
(42, 7, 6, NULL, 1),
(43, 8, 1, NULL, 1),
(44, 8, 2, NULL, 1),
(45, 8, 3, NULL, 1),
(46, 8, 4, NULL, 1),
(47, 8, 5, NULL, 1),
(48, 8, 6, NULL, 1),
(49, 9, 1, NULL, 1),
(50, 9, 2, NULL, 1),
(51, 9, 3, NULL, 1),
(52, 9, 4, NULL, 1),
(53, 9, 5, NULL, 1),
(54, 9, 6, NULL, 1),
(55, 10, 1, NULL, 1),
(56, 10, 2, NULL, 1),
(57, 10, 3, NULL, 1),
(58, 10, 4, NULL, 1),
(59, 10, 5, NULL, 1),
(60, 10, 6, NULL, 1),
(61, 11, 7, NULL, 1);

-- --------------------------------------------------------

--
-- Table structure for table `memos`
--

CREATE TABLE `memos` (
  `id` int UNSIGNED NOT NULL,
  `department_id` int UNSIGNED NOT NULL COMMENT 'หน่วยงานผู้แจ้ง (ส่วนที่ 1 ของเลขที่)',
  `memo_year_be` smallint UNSIGNED NOT NULL COMMENT 'ปี พ.ศ. (ส่วนที่ 2 ของเลขที่)',
  `seq_no` int UNSIGNED NOT NULL COMMENT 'ลำดับที่ (ส่วนที่ 3 ของเลขที่)',
  `to_text` varchar(500) NOT NULL COMMENT 'เรียน',
  `cc_text` varchar(500) DEFAULT NULL COMMENT 'สำเนาเรียน',
  `subject` varchar(300) NOT NULL COMMENT 'เรื่อง',
  `urgency` enum('WITHIN_6_DAYS','WITHIN_3_DAYS','WITHIN_1_DAY','WITHIN_HALF_DAY','IMMEDIATE','OTHER') NOT NULL COMMENT 'ความสำคัญเร่งด่วน (วันทำการ)',
  `urgency_other` varchar(200) DEFAULT NULL COMMENT 'ความเร่งด่วนอื่นๆ (ระบุ)',
  `body` text NOT NULL COMMENT 'ข้อความ',
  `req_handle` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'โปรดจัดการ',
  `req_file` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'โปรดเก็บเข้าแฟ้ม',
  `req_approval` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'เพื่อการอนุมัติของท่าน',
  `req_comment` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'ขอความคิดเห็นจากท่าน',
  `req_contact` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'โปรดติดต่อข้าพเจ้าภายในเวลา',
  `contact_by_time` time DEFAULT NULL COMMENT 'เวลาที่ให้ติดต่อกลับ',
  `req_return` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'ส่ง...คืนด้วย',
  `return_item` varchar(200) DEFAULT NULL COMMENT 'สิ่งที่ให้ส่งคืน',
  `req_inform` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'แจ้งให้ผู้ที่เกี่ยวข้องทราบ',
  `inform_by_at` datetime DEFAULT NULL COMMENT 'ให้แจ้งภายในวันที่/เวลา',
  `prepared_by` int UNSIGNED NOT NULL COMMENT 'ผู้จัดเตรียมเอกสาร (users.id)',
  `reviewed_by` int UNSIGNED DEFAULT NULL COMMENT 'ผู้ทบทวนเอกสาร (users.id)',
  `reviewed_at` datetime DEFAULT NULL,
  `approved_by` int UNSIGNED DEFAULT NULL COMMENT 'ผู้อนุมัติเอกสาร (users.id)',
  `approved_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ;

-- --------------------------------------------------------

--
-- Table structure for table `memo_responses`
--

CREATE TABLE `memo_responses` (
  `id` int UNSIGNED NOT NULL,
  `memo_id` int UNSIGNED NOT NULL,
  `related_persons` varchar(1000) DEFAULT NULL COMMENT 'ผู้ที่เกี่ยวข้องมี',
  `via_direct` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'บอกกล่าวโดยตรง',
  `via_phone` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'ทางโทรศัพท์',
  `via_meeting` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'การประชุมชี้แจง',
  `via_morning_talk` tinyint(1) NOT NULL DEFAULT '0' COMMENT 'Morning Talk',
  `via_other` varchar(200) DEFAULT NULL COMMENT 'ช่องทางอื่นๆ (ระบุ)',
  `informed_at` datetime DEFAULT NULL COMMENT 'แจ้งเมื่อวันที่/เวลา',
  `other_note` varchar(1000) DEFAULT NULL COMMENT 'อื่นๆ (ระบุ)',
  `handled_by` int UNSIGNED NOT NULL COMMENT 'ผู้แจ้ง/ผู้ดำเนินการ (employees.id เพราะอาจไม่มีบัญชีผู้ใช้)',
  `handled_position_id` int UNSIGNED DEFAULT NULL COMMENT 'ตำแหน่งผู้ดำเนินการ ณ วันที่ลงชื่อ',
  `handled_date` date NOT NULL,
  `closed_by` int UNSIGNED DEFAULT NULL COMMENT 'ผู้ตรวจสอบและอนุมัติปิด (users.id)',
  `closed_position_id` int UNSIGNED DEFAULT NULL COMMENT 'ตำแหน่งผู้อนุมัติปิด ณ วันที่ลงชื่อ',
  `closed_date` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='FR-GA-004 ส่วนที่ 2 ผู้รับข่าวสาร (1 Memo ตอบได้หลายหน่วยงาน)';

-- --------------------------------------------------------

--
-- Table structure for table `new_hire_issues`
--

CREATE TABLE `new_hire_issues` (
  `id` int UNSIGNED NOT NULL,
  `issue_date` date NOT NULL COMMENT 'วันที่ (หัวแบบฟอร์ม)',
  `employee_id` int UNSIGNED NOT NULL,
  `department_id` int UNSIGNED NOT NULL COMMENT 'แผนก ณ วันที่รับ',
  `position_id` int UNSIGNED DEFAULT NULL COMMENT 'ตำแหน่ง ณ วันที่รับ',
  `received_at` datetime DEFAULT NULL COMMENT 'วันเวลาที่ลงชื่อรับ',
  `signature_path` varchar(255) DEFAULT NULL COMMENT 'ที่เก็บไฟล์ลายเซ็น',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='FR-WL-003 ใบลงทะเบียนรับสวัสดิการพนักงานเริ่มงานใหม่';

-- --------------------------------------------------------

--
-- Table structure for table `new_hire_issue_items`
--

CREATE TABLE `new_hire_issue_items` (
  `id` int UNSIGNED NOT NULL,
  `issue_id` int UNSIGNED NOT NULL,
  `variant_id` int UNSIGNED NOT NULL,
  `quantity` smallint UNSIGNED NOT NULL DEFAULT '1',
  `unit_price` decimal(10,2) NOT NULL DEFAULT '0.00' COMMENT 'ราคาต่อหน่วย ณ วันที่รับ',
  `line_total` decimal(12,2) GENERATED ALWAYS AS ((`quantity` * `unit_price`)) STORED COMMENT 'ราคารวมต่อรายการ'
) ;

-- --------------------------------------------------------

--
-- Table structure for table `positions`
--

CREATE TABLE `positions` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(20) NOT NULL COMMENT 'รหัสตำแหน่ง',
  `name_th` varchar(150) NOT NULL COMMENT 'ชื่อตำแหน่ง',
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ตำแหน่งงาน';

-- --------------------------------------------------------

--
-- Table structure for table `relationships`
--

CREATE TABLE `relationships` (
  `code` varchar(20) NOT NULL COMMENT 'SELF = พนักงานเสียชีวิตเอง',
  `name_th` varchar(100) NOT NULL COMMENT 'ความสัมพันธ์กับพนักงาน',
  `sort_order` smallint UNSIGNED NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ความสัมพันธ์ของผู้เสียชีวิตกับพนักงาน';

--
-- Dumping data for table `relationships`
--

INSERT INTO `relationships` (`code`, `name_th`, `sort_order`, `is_active`) VALUES
('CHILD', 'บุตร', 5, 1),
('FATHER', 'บิดา', 2, 1),
('MOTHER', 'มารดา', 3, 1),
('SELF', 'พนักงานเสียชีวิต', 1, 1),
('SPOUSE', 'คู่สมรส', 4, 1);

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL COMMENT 'ค่า SHA-256 ของรหัสใน cookie ไม่เก็บรหัสจริง (แยกตัวพิมพ์เล็ก/ใหญ่)',
  `user_id` int UNSIGNED NOT NULL COMMENT 'ผู้ใช้ที่ login',
  `created_at` datetime(3) NOT NULL COMMENT 'เวลาที่ login (UTC)',
  `expires_at` datetime(3) NOT NULL COMMENT 'เวลาหมดอายุ (UTC)',
  `last_active_at` datetime(3) NOT NULL COMMENT 'เวลาที่ใช้งานล่าสุด (UTC)',
  `mfa` enum('pending','verified') DEFAULT NULL COMMENT 'สถานะการยืนยันตัวตนขั้นที่ 2 (NULL = ไม่ใช้)',
  `metadata` json DEFAULT NULL COMMENT 'ข้อมูลประกอบ เช่น อุปกรณ์ที่ใช้ login'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='การ login ที่ยังใช้งานอยู่ (cookie session)';

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `created_at`, `expires_at`, `last_active_at`, `mfa`, `metadata`) VALUES
('GJEU7azFi6LR2__M8S4I1uMsSuzwtgrW4r3GuzlUx7E', 1, '2026-12-22 15:37:50.454', '2026-12-29 15:37:50.454', '2026-12-22 15:37:50.454', NULL, '{\"userAgent\": \"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36\"}');

-- --------------------------------------------------------

--
-- Table structure for table `sick_visits`
--

CREATE TABLE `sick_visits` (
  `id` int UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL COMMENT 'พนักงานที่เจ็บป่วย',
  `department_id` int UNSIGNED NOT NULL COMMENT 'แผนก ณ วันที่เยี่ยม',
  `visit_date` date NOT NULL COMMENT 'วันที่เยี่ยมไข้',
  `visit_cost` decimal(10,2) NOT NULL COMMENT 'ค่าใช้จ่ายในการเยี่ยมไข้ (บาท)',
  `illness_cause` varchar(500) NOT NULL COMMENT 'สาเหตุการเจ็บป่วย (ข้อมูลสุขภาพ ควรจำกัดสิทธิ์)',
  `approved_date` date DEFAULT NULL COMMENT 'วันที่อนุมัติ (หัวแบบฟอร์ม)',
  `approved_by` int UNSIGNED DEFAULT NULL COMMENT 'ผู้อนุมัติ (users.id)',
  `received_by_name` varchar(200) DEFAULT NULL COMMENT 'ผู้ลงชื่อรับของเยี่ยมไข้ (อาจเป็นญาติ)',
  `received_at` datetime DEFAULT NULL,
  `signature_path` varchar(255) DEFAULT NULL COMMENT 'ที่เก็บไฟล์ลายเซ็น',
  `memo_id` int UNSIGNED DEFAULT NULL COMMENT 'Memo รายงานการเยี่ยมไข้ FR-GA-004',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ;

-- --------------------------------------------------------

--
-- Table structure for table `sizes`
--

CREATE TABLE `sizes` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(10) NOT NULL COMMENT 'S, M, L, XL, 2XL, 3XL, FREE = ไม่มีขนาด',
  `sort_order` smallint UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ขนาด';

--
-- Dumping data for table `sizes`
--

INSERT INTO `sizes` (`id`, `code`, `sort_order`) VALUES
(1, 'S', 1),
(2, 'M', 2),
(3, 'L', 3),
(4, 'XL', 4),
(5, '2XL', 5),
(6, '3XL', 6),
(7, 'FREE', 99);

-- --------------------------------------------------------

--
-- Table structure for table `uniform_responses`
--

CREATE TABLE `uniform_responses` (
  `id` int UNSIGNED NOT NULL,
  `survey_id` int UNSIGNED NOT NULL,
  `employee_id` int UNSIGNED NOT NULL,
  `department_id` int UNSIGNED NOT NULL COMMENT 'แผนก ณ วันที่สำรวจ',
  `position_id` int UNSIGNED DEFAULT NULL COMMENT 'ตำแหน่ง ณ วันที่สำรวจ',
  `polo_size_id` int UNSIGNED DEFAULT NULL COMMENT 'ช่อง "เสื้อ Polo / Size" ช่องแรกในแบบฟอร์ม',
  `responded_date` date DEFAULT NULL COMMENT 'วันที่ส่งแบบตอบกลับ',
  `received_at` datetime DEFAULT NULL COMMENT 'วันเวลาที่ลงชื่อรับเสื้อ',
  `signature_path` varchar(255) DEFAULT NULL COMMENT 'ที่เก็บไฟล์ลายเซ็น',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='FR-WL-011 แบบตอบกลับรายพนักงาน';

-- --------------------------------------------------------

--
-- Table structure for table `uniform_response_items`
--

CREATE TABLE `uniform_response_items` (
  `id` int UNSIGNED NOT NULL,
  `response_id` int UNSIGNED NOT NULL,
  `variant_id` int UNSIGNED NOT NULL,
  `quantity` smallint UNSIGNED NOT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `uniform_surveys`
--

CREATE TABLE `uniform_surveys` (
  `id` int UNSIGNED NOT NULL,
  `survey_year_be` smallint UNSIGNED NOT NULL COMMENT 'ประจำปี (พ.ศ.)',
  `return_due_date` date NOT NULL COMMENT 'ส่งแบบตอบกลับคืนภายในวันที่',
  `service_cutoff_date` date NOT NULL COMMENT 'นับอายุงานถึงวันที่',
  `min_service_months` smallint UNSIGNED NOT NULL DEFAULT '12' COMMENT 'อายุงานขั้นต่ำ (ครบ 1 ปี)',
  `max_shirts` smallint UNSIGNED NOT NULL DEFAULT '2' COMMENT 'จำนวนเสื้อต่อคน (ท่านละ 2 ตัว)'
) ;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int UNSIGNED NOT NULL,
  `username` varchar(50) NOT NULL COMMENT 'ชื่อผู้ใช้ (ไม่แยกตัวพิมพ์เล็ก/ใหญ่)',
  `password_hash` varchar(255) NOT NULL COMMENT 'ค่า hash (scrypt) เท่านั้น ห้ามเก็บรหัสผ่านจริง',
  `full_name` varchar(200) NOT NULL COMMENT 'ชื่อ-สกุล ใช้แสดงเป็นผู้ลงชื่อในเอกสาร',
  `role` enum('admin','hr','ceo') NOT NULL COMMENT 'สิทธิการใช้งาน',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ผู้ใช้งานระบบ';

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password_hash`, `full_name`, `role`, `created_at`) VALUES
(1, 'admin', '$scrypt$ln=17,r=8,p=1$NACJsBKfBjcbirCkLmJ8eQ$Cz9wIgxFNvvBhO8BbCq46k+qv7KAdlphkUaEJYT+CvQ', 'ผู้ดูแลระบบ', 'admin', '2026-12-22 15:07:33');

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_fr_ga_004`
-- (See below for the actual view)
--
CREATE TABLE `v_fr_ga_004` (
`approved_by_name` varchar(200)
,`body` text
,`cc_text` varchar(500)
,`department_name` varchar(150)
,`memo_id` int unsigned
,`memo_no` varchar(30)
,`prepared_by_name` varchar(200)
,`reviewed_by_name` varchar(200)
,`subject` varchar(300)
,`to_text` varchar(500)
,`urgency` enum('WITHIN_6_DAYS','WITHIN_3_DAYS','WITHIN_1_DAY','WITHIN_HALF_DAY','IMMEDIATE','OTHER')
,`urgency_other` varchar(200)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_fr_wl_002`
-- (See below for the actual view)
--
CREATE TABLE `v_fr_wl_002` (
`benefit_amount` decimal(10,2)
,`claim_year_be` smallint unsigned
,`cremation_date` date
,`death_date` date
,`deceased_name` varchar(200)
,`employee_or_informant` varchar(201)
,`hire_date` date
,`notified_date` date
,`relationship_name` varchar(100)
,`seq_no` int unsigned
,`service_text` varchar(21)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_fr_wl_003`
-- (See below for the actual view)
--
CREATE TABLE `v_fr_wl_003` (
`bottle_qty` decimal(27,0)
,`department_name` varchar(150)
,`employee_code` varchar(20)
,`employee_name` varchar(201)
,`issue_date` date
,`issue_id` int unsigned
,`polo_f` text
,`polo_m` text
,`position_name` varchar(150)
,`received_at` datetime
,`shirt_f` text
,`shirt_m` text
,`shirt_qty` decimal(27,0)
,`shop` text
,`sport` text
,`thai_f` text
,`thai_m` text
,`total_price` decimal(34,2)
,`tshirt` text
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_fr_wl_007`
-- (See below for the actual view)
--
CREATE TABLE `v_fr_wl_007` (
`approved_date` date
,`department_name` varchar(150)
,`first_name` varchar(100)
,`illness_cause` varchar(500)
,`last_name` varchar(100)
,`received_by_name` varchar(200)
,`sick_visit_id` int unsigned
,`visit_cost` decimal(10,2)
,`visit_date` date
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_fr_wl_011`
-- (See below for the actual view)
--
CREATE TABLE `v_fr_wl_011` (
`department_name` varchar(150)
,`employee_name` varchar(201)
,`is_over_quota` int
,`polo_2xl` decimal(27,0)
,`polo_3xl` decimal(27,0)
,`polo_l` decimal(27,0)
,`polo_m` decimal(27,0)
,`polo_s` decimal(27,0)
,`polo_size` varchar(10)
,`polo_xl` decimal(27,0)
,`position_name` varchar(150)
,`received_at` datetime
,`response_id` int unsigned
,`shirt_f_2xl` decimal(27,0)
,`shirt_f_3xl` decimal(27,0)
,`shirt_f_l` decimal(27,0)
,`shirt_f_m` decimal(27,0)
,`shirt_f_s` decimal(27,0)
,`shirt_f_xl` decimal(27,0)
,`shirt_m_2xl` decimal(27,0)
,`shirt_m_3xl` decimal(27,0)
,`shirt_m_l` decimal(27,0)
,`shirt_m_m` decimal(27,0)
,`shirt_m_s` decimal(27,0)
,`shirt_m_xl` decimal(27,0)
,`sport_2xl` decimal(27,0)
,`sport_3xl` decimal(27,0)
,`sport_l` decimal(27,0)
,`sport_m` decimal(27,0)
,`sport_s` decimal(27,0)
,`sport_xl` decimal(27,0)
,`survey_year_be` smallint unsigned
,`total_qty` decimal(27,0)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `v_uniform_eligible_employees`
-- (See below for the actual view)
--
CREATE TABLE `v_uniform_eligible_employees` (
`company_id` int unsigned
,`department_id` int unsigned
,`employee_code` varchar(20)
,`employee_id` int unsigned
,`employee_name` varchar(201)
,`hire_date` date
,`position_id` int unsigned
,`survey_id` int unsigned
,`survey_year_be` smallint unsigned
);

-- --------------------------------------------------------

--
-- Table structure for table `welfare_items`
--

CREATE TABLE `welfare_items` (
  `id` int UNSIGNED NOT NULL,
  `code` varchar(20) NOT NULL,
  `name_th` varchar(100) NOT NULL,
  `category` enum('SHIRT','BOTTLE') NOT NULL COMMENT 'เสื้อ / กระบอกน้ำ',
  `sort_order` smallint UNSIGNED NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='แบบเสื้อและของสวัสดิการ';

--
-- Dumping data for table `welfare_items`
--

INSERT INTO `welfare_items` (`id`, `code`, `name_th`, `category`, `sort_order`, `is_active`) VALUES
(1, 'POLO_M', 'โปโล (ช)', 'SHIRT', 1, 1),
(2, 'POLO_F', 'โปโล (ญ)', 'SHIRT', 2, 1),
(3, 'THAI_M', 'ผ้าไทย (ช)', 'SHIRT', 3, 1),
(4, 'THAI_F', 'ผ้าไทย (ญ)', 'SHIRT', 4, 1),
(5, 'SHIRT_M', 'เชิ้ต (ช)', 'SHIRT', 5, 1),
(6, 'SHIRT_F', 'เชิ้ต (ญ)', 'SHIRT', 6, 1),
(7, 'SHOP', 'ช็อป', 'SHIRT', 7, 1),
(8, 'TSHIRT', 'ยืด', 'SHIRT', 8, 1),
(9, 'SPORT', 'กีฬา (Sport)', 'SHIRT', 9, 1),
(10, 'POLO', 'โปโล (ไม่แยกชาย/หญิง ใช้ใน FR-WL-011)', 'SHIRT', 10, 1),
(11, 'BOTTLE', 'กระบอกน้ำ', 'BOTTLE', 11, 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `companies`
--
ALTER TABLE `companies`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_companies_code` (`code`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_departments_code` (`code`);

--
-- Indexes for table `employees`
--
ALTER TABLE `employees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_employees_code` (`company_id`,`employee_code`),
  ADD KEY `ix_employees_name` (`first_name`,`last_name`),
  ADD KEY `ix_employees_department` (`department_id`),
  ADD KEY `ix_employees_position` (`position_id`);

--
-- Indexes for table `form_revisions`
--
ALTER TABLE `form_revisions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_form_revisions` (`form_code`,`revision_no`);

--
-- Indexes for table `funeral_benefit_rates`
--
ALTER TABLE `funeral_benefit_rates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_funeral_rates` (`relationship_code`,`min_service_months`,`effective_from`);

--
-- Indexes for table `funeral_claims`
--
ALTER TABLE `funeral_claims`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_funeral_claims_no` (`claim_year_be`,`seq_no`),
  ADD KEY `ix_funeral_claims_employee` (`employee_id`),
  ADD KEY `ix_funeral_claims_relationship` (`relationship_code`);

--
-- Indexes for table `item_variants`
--
ALTER TABLE `item_variants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_item_variants` (`item_id`,`size_id`),
  ADD KEY `ix_item_variants_size` (`size_id`);

--
-- Indexes for table `memos`
--
ALTER TABLE `memos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_memos_no` (`department_id`,`memo_year_be`,`seq_no`),
  ADD KEY `ix_memos_prepared` (`prepared_by`),
  ADD KEY `ix_memos_reviewed` (`reviewed_by`),
  ADD KEY `ix_memos_approved` (`approved_by`);

--
-- Indexes for table `memo_responses`
--
ALTER TABLE `memo_responses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_memo_responses_memo` (`memo_id`),
  ADD KEY `ix_memo_responses_handled` (`handled_by`),
  ADD KEY `ix_memo_responses_closed` (`closed_by`),
  ADD KEY `ix_memo_responses_hpos` (`handled_position_id`),
  ADD KEY `ix_memo_responses_cpos` (`closed_position_id`);

--
-- Indexes for table `new_hire_issues`
--
ALTER TABLE `new_hire_issues`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_new_hire_issues_employee` (`employee_id`) COMMENT 'รับสิทธิพนักงานใหม่ได้ครั้งเดียว',
  ADD KEY `ix_new_hire_issues_date` (`issue_date`),
  ADD KEY `ix_new_hire_issues_department` (`department_id`),
  ADD KEY `ix_new_hire_issues_position` (`position_id`);

--
-- Indexes for table `new_hire_issue_items`
--
ALTER TABLE `new_hire_issue_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_new_hire_issue_items` (`issue_id`,`variant_id`),
  ADD KEY `ix_new_hire_issue_items_variant` (`variant_id`);

--
-- Indexes for table `positions`
--
ALTER TABLE `positions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_positions_code` (`code`);

--
-- Indexes for table `relationships`
--
ALTER TABLE `relationships`
  ADD PRIMARY KEY (`code`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_sessions_user` (`user_id`),
  ADD KEY `ix_sessions_expires` (`expires_at`);

--
-- Indexes for table `sick_visits`
--
ALTER TABLE `sick_visits`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_sick_visits_employee` (`employee_id`,`visit_date`),
  ADD KEY `ix_sick_visits_date` (`visit_date`),
  ADD KEY `ix_sick_visits_department` (`department_id`),
  ADD KEY `ix_sick_visits_approved` (`approved_by`),
  ADD KEY `ix_sick_visits_memo` (`memo_id`);

--
-- Indexes for table `sizes`
--
ALTER TABLE `sizes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_sizes_code` (`code`);

--
-- Indexes for table `uniform_responses`
--
ALTER TABLE `uniform_responses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_uniform_responses` (`survey_id`,`employee_id`),
  ADD KEY `ix_uniform_responses_employee` (`employee_id`),
  ADD KEY `ix_uniform_responses_department` (`department_id`),
  ADD KEY `ix_uniform_responses_position` (`position_id`),
  ADD KEY `ix_uniform_responses_polo` (`polo_size_id`);

--
-- Indexes for table `uniform_response_items`
--
ALTER TABLE `uniform_response_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_uniform_response_items` (`response_id`,`variant_id`),
  ADD KEY `ix_uniform_response_items_variant` (`variant_id`);

--
-- Indexes for table `uniform_surveys`
--
ALTER TABLE `uniform_surveys`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_uniform_surveys_year` (`survey_year_be`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_users_username` (`username`);

--
-- Indexes for table `welfare_items`
--
ALTER TABLE `welfare_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_welfare_items_code` (`code`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `companies`
--
ALTER TABLE `companies`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `form_revisions`
--
ALTER TABLE `form_revisions`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `funeral_benefit_rates`
--
ALTER TABLE `funeral_benefit_rates`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `funeral_claims`
--
ALTER TABLE `funeral_claims`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `item_variants`
--
ALTER TABLE `item_variants`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `memos`
--
ALTER TABLE `memos`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `memo_responses`
--
ALTER TABLE `memo_responses`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `new_hire_issues`
--
ALTER TABLE `new_hire_issues`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `new_hire_issue_items`
--
ALTER TABLE `new_hire_issue_items`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `positions`
--
ALTER TABLE `positions`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sick_visits`
--
ALTER TABLE `sick_visits`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sizes`
--
ALTER TABLE `sizes`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `uniform_responses`
--
ALTER TABLE `uniform_responses`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `uniform_response_items`
--
ALTER TABLE `uniform_response_items`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `uniform_surveys`
--
ALTER TABLE `uniform_surveys`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `welfare_items`
--
ALTER TABLE `welfare_items`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

-- --------------------------------------------------------

--
-- Structure for view `v_fr_ga_004`
--
DROP TABLE IF EXISTS `v_fr_ga_004`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_fr_ga_004`  AS SELECT `m`.`id` AS `memo_id`, concat(`d`.`code`,'-',`m`.`memo_year_be`,'-',lpad(`m`.`seq_no`,3,'0')) AS `memo_no`, `d`.`name_th` AS `department_name`, `m`.`to_text` AS `to_text`, `m`.`cc_text` AS `cc_text`, `m`.`subject` AS `subject`, `m`.`urgency` AS `urgency`, `m`.`urgency_other` AS `urgency_other`, `m`.`body` AS `body`, `p`.`full_name` AS `prepared_by_name`, `r`.`full_name` AS `reviewed_by_name`, `a`.`full_name` AS `approved_by_name` FROM ((((`memos` `m` join `departments` `d` on((`d`.`id` = `m`.`department_id`))) join `users` `p` on((`p`.`id` = `m`.`prepared_by`))) left join `users` `r` on((`r`.`id` = `m`.`reviewed_by`))) left join `users` `a` on((`a`.`id` = `m`.`approved_by`))) ;

-- --------------------------------------------------------

--
-- Structure for view `v_fr_wl_002`
--
DROP TABLE IF EXISTS `v_fr_wl_002`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_fr_wl_002`  AS SELECT `c`.`claim_year_be` AS `claim_year_be`, `c`.`seq_no` AS `seq_no`, `c`.`notified_date` AS `notified_date`, (case when (`c`.`relationship_code` = 'SELF') then `c`.`informant_name` else concat(`e`.`first_name`,' ',`e`.`last_name`) end) AS `employee_or_informant`, `c`.`deceased_name` AS `deceased_name`, `r`.`name_th` AS `relationship_name`, `c`.`death_date` AS `death_date`, `c`.`cremation_date` AS `cremation_date`, `c`.`hire_date` AS `hire_date`, concat((`c`.`service_months` DIV 12),' ปี ',(`c`.`service_months` % 12),' เดือน') AS `service_text`, `c`.`benefit_amount` AS `benefit_amount` FROM ((`funeral_claims` `c` join `employees` `e` on((`e`.`id` = `c`.`employee_id`))) join `relationships` `r` on((`r`.`code` = `c`.`relationship_code`))) ;

-- --------------------------------------------------------

--
-- Structure for view `v_fr_wl_003`
--
DROP TABLE IF EXISTS `v_fr_wl_003`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_fr_wl_003`  AS SELECT `n`.`id` AS `issue_id`, `n`.`issue_date` AS `issue_date`, `e`.`employee_code` AS `employee_code`, concat(`e`.`first_name`,' ',`e`.`last_name`) AS `employee_name`, `p`.`name_th` AS `position_name`, `d`.`name_th` AS `department_name`, group_concat((case when (`i`.`code` = 'POLO_M') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `polo_m`, group_concat((case when (`i`.`code` = 'POLO_F') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `polo_f`, group_concat((case when (`i`.`code` = 'THAI_M') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `thai_m`, group_concat((case when (`i`.`code` = 'THAI_F') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `thai_f`, group_concat((case when (`i`.`code` = 'SHIRT_M') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `shirt_m`, group_concat((case when (`i`.`code` = 'SHIRT_F') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `shirt_f`, group_concat((case when (`i`.`code` = 'SHOP') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `shop`, group_concat((case when (`i`.`code` = 'TSHIRT') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `tshirt`, group_concat((case when (`i`.`code` = 'SPORT') then `s`.`code` end) order by `s`.`sort_order` ASC separator ', ') AS `sport`, coalesce(sum((case when (`i`.`category` = 'SHIRT') then `x`.`quantity` end)),0) AS `shirt_qty`, coalesce(sum((case when (`i`.`category` = 'BOTTLE') then `x`.`quantity` end)),0) AS `bottle_qty`, coalesce(sum(`x`.`line_total`),0) AS `total_price`, `n`.`received_at` AS `received_at` FROM (((((((`new_hire_issues` `n` join `employees` `e` on((`e`.`id` = `n`.`employee_id`))) join `departments` `d` on((`d`.`id` = `n`.`department_id`))) left join `positions` `p` on((`p`.`id` = `n`.`position_id`))) left join `new_hire_issue_items` `x` on((`x`.`issue_id` = `n`.`id`))) left join `item_variants` `v` on((`v`.`id` = `x`.`variant_id`))) left join `welfare_items` `i` on((`i`.`id` = `v`.`item_id`))) left join `sizes` `s` on((`s`.`id` = `v`.`size_id`))) GROUP BY `n`.`id`, `n`.`issue_date`, `e`.`employee_code`, `e`.`first_name`, `e`.`last_name`, `p`.`name_th`, `d`.`name_th`, `n`.`received_at` ;

-- --------------------------------------------------------

--
-- Structure for view `v_fr_wl_007`
--
DROP TABLE IF EXISTS `v_fr_wl_007`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_fr_wl_007`  AS SELECT `v`.`id` AS `sick_visit_id`, `v`.`approved_date` AS `approved_date`, `e`.`first_name` AS `first_name`, `e`.`last_name` AS `last_name`, `d`.`name_th` AS `department_name`, `v`.`visit_cost` AS `visit_cost`, `v`.`visit_date` AS `visit_date`, `v`.`illness_cause` AS `illness_cause`, `v`.`received_by_name` AS `received_by_name` FROM ((`sick_visits` `v` join `employees` `e` on((`e`.`id` = `v`.`employee_id`))) join `departments` `d` on((`d`.`id` = `v`.`department_id`))) ;

-- --------------------------------------------------------

--
-- Structure for view `v_fr_wl_011`
--
DROP TABLE IF EXISTS `v_fr_wl_011`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_fr_wl_011`  AS SELECT `r`.`id` AS `response_id`, `u`.`survey_year_be` AS `survey_year_be`, `d`.`name_th` AS `department_name`, concat(`e`.`first_name`,' ',`e`.`last_name`) AS `employee_name`, `p`.`name_th` AS `position_name`, `ps`.`code` AS `polo_size`, sum((case when ((`i`.`code` = 'POLO') and (`s`.`code` = 'S')) then `x`.`quantity` end)) AS `polo_s`, sum((case when ((`i`.`code` = 'POLO') and (`s`.`code` = 'M')) then `x`.`quantity` end)) AS `polo_m`, sum((case when ((`i`.`code` = 'POLO') and (`s`.`code` = 'L')) then `x`.`quantity` end)) AS `polo_l`, sum((case when ((`i`.`code` = 'POLO') and (`s`.`code` = 'XL')) then `x`.`quantity` end)) AS `polo_xl`, sum((case when ((`i`.`code` = 'POLO') and (`s`.`code` = '2XL')) then `x`.`quantity` end)) AS `polo_2xl`, sum((case when ((`i`.`code` = 'POLO') and (`s`.`code` = '3XL')) then `x`.`quantity` end)) AS `polo_3xl`, sum((case when ((`i`.`code` = 'SPORT') and (`s`.`code` = 'S')) then `x`.`quantity` end)) AS `sport_s`, sum((case when ((`i`.`code` = 'SPORT') and (`s`.`code` = 'M')) then `x`.`quantity` end)) AS `sport_m`, sum((case when ((`i`.`code` = 'SPORT') and (`s`.`code` = 'L')) then `x`.`quantity` end)) AS `sport_l`, sum((case when ((`i`.`code` = 'SPORT') and (`s`.`code` = 'XL')) then `x`.`quantity` end)) AS `sport_xl`, sum((case when ((`i`.`code` = 'SPORT') and (`s`.`code` = '2XL')) then `x`.`quantity` end)) AS `sport_2xl`, sum((case when ((`i`.`code` = 'SPORT') and (`s`.`code` = '3XL')) then `x`.`quantity` end)) AS `sport_3xl`, sum((case when ((`i`.`code` = 'SHIRT_M') and (`s`.`code` = 'S')) then `x`.`quantity` end)) AS `shirt_m_s`, sum((case when ((`i`.`code` = 'SHIRT_M') and (`s`.`code` = 'M')) then `x`.`quantity` end)) AS `shirt_m_m`, sum((case when ((`i`.`code` = 'SHIRT_M') and (`s`.`code` = 'L')) then `x`.`quantity` end)) AS `shirt_m_l`, sum((case when ((`i`.`code` = 'SHIRT_M') and (`s`.`code` = 'XL')) then `x`.`quantity` end)) AS `shirt_m_xl`, sum((case when ((`i`.`code` = 'SHIRT_M') and (`s`.`code` = '2XL')) then `x`.`quantity` end)) AS `shirt_m_2xl`, sum((case when ((`i`.`code` = 'SHIRT_M') and (`s`.`code` = '3XL')) then `x`.`quantity` end)) AS `shirt_m_3xl`, sum((case when ((`i`.`code` = 'SHIRT_F') and (`s`.`code` = 'S')) then `x`.`quantity` end)) AS `shirt_f_s`, sum((case when ((`i`.`code` = 'SHIRT_F') and (`s`.`code` = 'M')) then `x`.`quantity` end)) AS `shirt_f_m`, sum((case when ((`i`.`code` = 'SHIRT_F') and (`s`.`code` = 'L')) then `x`.`quantity` end)) AS `shirt_f_l`, sum((case when ((`i`.`code` = 'SHIRT_F') and (`s`.`code` = 'XL')) then `x`.`quantity` end)) AS `shirt_f_xl`, sum((case when ((`i`.`code` = 'SHIRT_F') and (`s`.`code` = '2XL')) then `x`.`quantity` end)) AS `shirt_f_2xl`, sum((case when ((`i`.`code` = 'SHIRT_F') and (`s`.`code` = '3XL')) then `x`.`quantity` end)) AS `shirt_f_3xl`, coalesce(sum(`x`.`quantity`),0) AS `total_qty`, (coalesce(sum(`x`.`quantity`),0) > `u`.`max_shirts`) AS `is_over_quota`, `r`.`received_at` AS `received_at` FROM (((((((((`uniform_responses` `r` join `uniform_surveys` `u` on((`u`.`id` = `r`.`survey_id`))) join `employees` `e` on((`e`.`id` = `r`.`employee_id`))) join `departments` `d` on((`d`.`id` = `r`.`department_id`))) left join `positions` `p` on((`p`.`id` = `r`.`position_id`))) left join `sizes` `ps` on((`ps`.`id` = `r`.`polo_size_id`))) left join `uniform_response_items` `x` on((`x`.`response_id` = `r`.`id`))) left join `item_variants` `v` on((`v`.`id` = `x`.`variant_id`))) left join `welfare_items` `i` on((`i`.`id` = `v`.`item_id`))) left join `sizes` `s` on((`s`.`id` = `v`.`size_id`))) GROUP BY `r`.`id`, `u`.`survey_year_be`, `u`.`max_shirts`, `d`.`name_th`, `e`.`first_name`, `e`.`last_name`, `p`.`name_th`, `ps`.`code`, `r`.`received_at` ;

-- --------------------------------------------------------

--
-- Structure for view `v_uniform_eligible_employees`
--
DROP TABLE IF EXISTS `v_uniform_eligible_employees`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `v_uniform_eligible_employees`  AS SELECT `s`.`id` AS `survey_id`, `s`.`survey_year_be` AS `survey_year_be`, `e`.`id` AS `employee_id`, `e`.`company_id` AS `company_id`, `e`.`employee_code` AS `employee_code`, concat(`e`.`first_name`,' ',`e`.`last_name`) AS `employee_name`, `e`.`department_id` AS `department_id`, `e`.`position_id` AS `position_id`, `e`.`hire_date` AS `hire_date` FROM (`uniform_surveys` `s` join `employees` `e` on(((timestampdiff(MONTH,`e`.`hire_date`,`s`.`service_cutoff_date`) >= `s`.`min_service_months`) and ((`e`.`end_date` is null) or (`e`.`end_date` > `s`.`service_cutoff_date`))))) ;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `employees`
--
ALTER TABLE `employees`
  ADD CONSTRAINT `fk_employees_company` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`),
  ADD CONSTRAINT `fk_employees_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `fk_employees_position` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`);

--
-- Constraints for table `funeral_benefit_rates`
--
ALTER TABLE `funeral_benefit_rates`
  ADD CONSTRAINT `fk_funeral_rates_relationship` FOREIGN KEY (`relationship_code`) REFERENCES `relationships` (`code`);

--
-- Constraints for table `funeral_claims`
--
ALTER TABLE `funeral_claims`
  ADD CONSTRAINT `fk_funeral_claims_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  ADD CONSTRAINT `fk_funeral_claims_relationship` FOREIGN KEY (`relationship_code`) REFERENCES `relationships` (`code`);

--
-- Constraints for table `item_variants`
--
ALTER TABLE `item_variants`
  ADD CONSTRAINT `fk_item_variants_item` FOREIGN KEY (`item_id`) REFERENCES `welfare_items` (`id`),
  ADD CONSTRAINT `fk_item_variants_size` FOREIGN KEY (`size_id`) REFERENCES `sizes` (`id`);

--
-- Constraints for table `memos`
--
ALTER TABLE `memos`
  ADD CONSTRAINT `fk_memos_approved` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_memos_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `fk_memos_prepared` FOREIGN KEY (`prepared_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_memos_reviewed` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `memo_responses`
--
ALTER TABLE `memo_responses`
  ADD CONSTRAINT `fk_memo_responses_closed` FOREIGN KEY (`closed_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_memo_responses_cpos` FOREIGN KEY (`closed_position_id`) REFERENCES `positions` (`id`),
  ADD CONSTRAINT `fk_memo_responses_handled` FOREIGN KEY (`handled_by`) REFERENCES `employees` (`id`),
  ADD CONSTRAINT `fk_memo_responses_hpos` FOREIGN KEY (`handled_position_id`) REFERENCES `positions` (`id`),
  ADD CONSTRAINT `fk_memo_responses_memo` FOREIGN KEY (`memo_id`) REFERENCES `memos` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `new_hire_issues`
--
ALTER TABLE `new_hire_issues`
  ADD CONSTRAINT `fk_new_hire_issues_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `fk_new_hire_issues_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  ADD CONSTRAINT `fk_new_hire_issues_position` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`);

--
-- Constraints for table `new_hire_issue_items`
--
ALTER TABLE `new_hire_issue_items`
  ADD CONSTRAINT `fk_new_hire_items_issue` FOREIGN KEY (`issue_id`) REFERENCES `new_hire_issues` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_new_hire_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `item_variants` (`id`);

--
-- Constraints for table `sessions`
--
ALTER TABLE `sessions`
  ADD CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `sick_visits`
--
ALTER TABLE `sick_visits`
  ADD CONSTRAINT `fk_sick_visits_approved` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_sick_visits_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `fk_sick_visits_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  ADD CONSTRAINT `fk_sick_visits_memo` FOREIGN KEY (`memo_id`) REFERENCES `memos` (`id`);

--
-- Constraints for table `uniform_responses`
--
ALTER TABLE `uniform_responses`
  ADD CONSTRAINT `fk_uniform_responses_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  ADD CONSTRAINT `fk_uniform_responses_employee` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`),
  ADD CONSTRAINT `fk_uniform_responses_polo` FOREIGN KEY (`polo_size_id`) REFERENCES `sizes` (`id`),
  ADD CONSTRAINT `fk_uniform_responses_position` FOREIGN KEY (`position_id`) REFERENCES `positions` (`id`),
  ADD CONSTRAINT `fk_uniform_responses_survey` FOREIGN KEY (`survey_id`) REFERENCES `uniform_surveys` (`id`);

--
-- Constraints for table `uniform_response_items`
--
ALTER TABLE `uniform_response_items`
  ADD CONSTRAINT `fk_uniform_items_response` FOREIGN KEY (`response_id`) REFERENCES `uniform_responses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_uniform_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `item_variants` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
