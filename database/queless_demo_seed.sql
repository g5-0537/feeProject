-- Standalone demonstration seed for queless_demo_schema.sql.
-- Deterministic and repeatable: existing demo rows are cleared before loading.
-- All demonstration accounts use password: password123
USE queless_demo;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE service_duration_history;
TRUNCATE TABLE queue_entries;
TRUNCATE TABLE appointments;
TRUNCATE TABLE queues;
TRUNCATE TABLE staff;
TRUNCATE TABLE services;
TRUNCATE TABLE businesses;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

DROP PROCEDURE IF EXISTS seed_queless_demo;
DELIMITER $$

CREATE PROCEDURE seed_queless_demo()
BEGIN
  DECLARE i INT DEFAULT 1;
  DECLARE j INT DEFAULT 1;
  DECLARE day_offset INT DEFAULT 0;
  DECLARE service_id_value INT DEFAULT 0;
  DECLARE business_id_value INT DEFAULT 0;
  DECLARE appointment_id_value INT DEFAULT 0;
  DECLARE queue_id_value INT DEFAULT 0;
  DECLARE appointment_day DATE;
  DECLARE appointment_status VARCHAR(20);
  DECLARE entry_status VARCHAR(20);
  DECLARE demo_hash VARCHAR(255) DEFAULT '$2b$10$HOz8Ods58DI27jdTyeGCfeaozObAHLiQG00phZsnZDoFbHnKz8/Su';

  -- 150 customer accounts.
  SET i = 1;
  WHILE i <= 150 DO
    INSERT INTO users (name, email, phone, password_hash)
    VALUES (
      CONCAT('Demo Customer ', LPAD(i, 3, '0')),
      CONCAT('customer', LPAD(i, 3, '0'), '@queless-demo.example'),
      CONCAT('98', LPAD(i, 8, '0')),
      demo_hash
    );
    SET i = i + 1;
  END WHILE;

  -- 100 businesses across the supported service categories.
  SET i = 1;
  WHILE i <= 100 DO
    INSERT INTO businesses (
      brand_name, branch_name, name, type, address, contact,
      latitude, longitude, opening_time, closing_time
    ) VALUES (
      CONCAT('QueLess Demo ', ELT(MOD(i - 1, 8) + 1, 'Care', 'Health', 'Trust', 'Glow', 'Civic', 'Service', 'Table', 'Wellness')),
      CONCAT('Branch ', LPAD(i, 3, '0')),
      CONCAT('QueLess Demo Business ', LPAD(i, 3, '0')),
      ELT(MOD(i - 1, 8) + 1, 'Clinic', 'Hospital', 'Bank', 'Salon & Spa', 'Restaurant', 'Government Office', 'Service Center', 'Other'),
      CONCAT('Demo Avenue ', i, ', Sector ', MOD(i, 30) + 1, ', Ahmedabad'),
      CONCAT('+91-79-', LPAD(40000000 + i, 8, '0')),
      22.9000000 + (i * 0.001),
      72.4000000 + (i * 0.001),
      '09:00:00',
      '18:00:00'
    );
    SET i = i + 1;
  END WHILE;

  -- Three services and one staff account for each business: 300 and 100 rows.
  SET i = 1;
  WHILE i <= 100 DO
    SET j = 1;
    WHILE j <= 3 DO
      INSERT INTO services (business_id, service_name, default_duration_minutes)
      VALUES (
        i,
        ELT(j, 'General Service', 'Follow-up Service', 'Priority Desk'),
        5 + MOD(i + j * 7, 36)
      );
      SET j = j + 1;
    END WHILE;

    INSERT INTO staff (business_id, name, email, phone, password_hash, role)
    VALUES (
      i,
      CONCAT('Demo Staff ', LPAD(i, 3, '0')),
      CONCAT('staff', LPAD(i, 3, '0'), '@queless-demo.example'),
      CONCAT('97', LPAD(i, 8, '0')),
      demo_hash,
      ELT(MOD(i - 1, 4) + 1, 'Receptionist', 'Doctor', 'Manager', 'Operator')
    );
    SET i = i + 1;
  END WHILE;

  -- Seven days of queues for all 300 services (2,100 queues).
  SET i = 1;
  WHILE i <= 100 DO
    SET j = 1;
    WHILE j <= 3 DO
      SET day_offset = 0;
      WHILE day_offset <= 6 DO
        SET service_id_value = ((i - 1) * 3) + j;
        INSERT INTO queues (business_id, service_id, queue_date, current_token, status)
        VALUES (
          i,
          service_id_value,
          DATE_ADD(CURDATE(), INTERVAL day_offset DAY),
          MOD(i + j + day_offset, 8),
          CASE WHEN MOD(i + j + day_offset, 19) = 0 THEN 'Paused' ELSE 'Open' END
        );
        SET day_offset = day_offset + 1;
      END WHILE;
      SET j = j + 1;
    END WHILE;
    SET i = i + 1;
  END WHILE;

  -- 150 appointment records. The first 100 are in today's queues and receive
  -- queue entries; the remaining 50 are future bookings awaiting their day.
  SET i = 1;
  WHILE i <= 150 DO
    SET service_id_value = i;
    SET business_id_value = FLOOR((service_id_value - 1) / 3) + 1;
    SET day_offset = MOD(i - 1, 7);

    IF MOD(i, 3) = 0 THEN
      SET day_offset = 0;
      SET appointment_day = CURDATE();
      SET appointment_status = 'Completed';
      SET entry_status = 'Completed';
    ELSEIF MOD(i, 3) = 1 THEN
      SET day_offset = 0;
      SET appointment_day = CURDATE();
      SET appointment_status = 'Waiting';
      SET entry_status = 'Waiting';
    ELSE
      SET day_offset = MOD(i, 7) + 1;
      SET appointment_day = DATE_ADD(CURDATE(), INTERVAL day_offset DAY);
      SET appointment_status = 'Booked';
      SET entry_status = 'Waiting';
    END IF;

    INSERT INTO appointments (user_id, service_id, appointment_date, appointment_time, status)
    VALUES (
      i,
      service_id_value,
      appointment_day,
      SEC_TO_TIME(32400 + MOD(i, 72) * 300),
      appointment_status
    );
    SET appointment_id_value = LAST_INSERT_ID();

    IF appointment_status <> 'Booked' THEN
      -- Queue IDs are generated in business/service/day order.
      SET queue_id_value = ((business_id_value - 1) * 21)
        + (MOD(service_id_value - 1, 3) * 7)
        + day_offset + 1;

      INSERT INTO queue_entries (
        queue_id, user_id, appointment_id, token_number, source,
        joined_at, called_at, completed_at, status
      ) VALUES (
        queue_id_value,
        i,
        appointment_id_value,
        1,
        'Appointment',
        DATE_SUB(NOW(), INTERVAL MOD(i, 45) + 5 MINUTE),
        IF(entry_status = 'Completed', DATE_SUB(NOW(), INTERVAL 25 MINUTE), NULL),
        IF(entry_status = 'Completed', DATE_SUB(NOW(), INTERVAL 8 MINUTE), NULL),
        entry_status
      );
    END IF;
    SET i = i + 1;
  END WHILE;

  -- 600 additional live-queue and walk-in records, one each in queues 1,501–2,100.
  SET i = 1;
  WHILE i <= 600 DO
    SET entry_status = CASE
      WHEN MOD(i, 5) = 0 THEN 'Completed'
      WHEN MOD(i, 5) = 1 THEN 'Now Serving'
      WHEN MOD(i, 5) = 2 THEN 'Approaching'
      ELSE 'Waiting'
    END;

    IF MOD(i, 2) = 0 THEN
      INSERT INTO queue_entries (
        queue_id, user_id, token_number, source, joined_at,
        called_at, completed_at, status
      ) VALUES (
        1500 + i,
        MOD(i - 1, 150) + 1,
        1,
        'Live Queue',
        DATE_SUB(NOW(), INTERVAL MOD(i, 180) + 2 MINUTE),
        IF(entry_status IN ('Now Serving', 'Completed'), DATE_SUB(NOW(), INTERVAL 18 MINUTE), NULL),
        IF(entry_status = 'Completed', DATE_SUB(NOW(), INTERVAL 3 MINUTE), NULL),
        entry_status
      );
    ELSE
      INSERT INTO queue_entries (
        queue_id, walk_in_name, walk_in_phone, token_number, source,
        joined_at, called_at, completed_at, status
      ) VALUES (
        1500 + i,
        CONCAT('Walk-in Visitor ', LPAD(i, 3, '0')),
        CONCAT('96', LPAD(i, 8, '0')),
        1,
        'Walk-in',
        DATE_SUB(NOW(), INTERVAL MOD(i, 180) + 2 MINUTE),
        IF(entry_status IN ('Now Serving', 'Completed'), DATE_SUB(NOW(), INTERVAL 18 MINUTE), NULL),
        IF(entry_status = 'Completed', DATE_SUB(NOW(), INTERVAL 3 MINUTE), NULL),
        entry_status
      );
    END IF;
    SET i = i + 1;
  END WHILE;

  -- 150 completed-service samples tied to completed queue entries.
  INSERT INTO service_duration_history (service_id, entry_id, duration_minutes)
  SELECT q.service_id, qe.entry_id, 5 + MOD(qe.entry_id, 40)
  FROM queue_entries qe
  JOIN queues q ON q.queue_id = qe.queue_id
  WHERE qe.status = 'Completed'
  ORDER BY qe.entry_id
  LIMIT 150;

  -- 300 system and queue notifications for the demo customers.
  SET i = 1;
  WHILE i <= 300 DO
    INSERT INTO notifications (user_id, message, type, is_read, created_at)
    VALUES (
      MOD(i - 1, 150) + 1,
      CONCAT(
        CASE MOD(i, 3)
          WHEN 0 THEN 'Your service is complete. Demonstration record #'
          WHEN 1 THEN 'Your queue status has been updated. Demonstration record #'
          ELSE 'Your appointment is confirmed. Demonstration record #'
        END,
        LPAD(i, 3, '0'), '.'
      ),
      CASE WHEN MOD(i, 2) = 0 THEN 'Appointment' ELSE 'Queue' END,
      MOD(i, 4) = 0,
      DATE_SUB(NOW(), INTERVAL MOD(i, 720) MINUTE)
    );
    SET i = i + 1;
  END WHILE;
END$$

DELIMITER ;
CALL seed_queless_demo();
DROP PROCEDURE seed_queless_demo;

-- Quick post-load verification. Each result must be >= 100.
SELECT 'users' AS table_name, COUNT(*) AS row_count FROM users
UNION ALL SELECT 'businesses', COUNT(*) FROM businesses
UNION ALL SELECT 'services', COUNT(*) FROM services
UNION ALL SELECT 'staff', COUNT(*) FROM staff
UNION ALL SELECT 'queues', COUNT(*) FROM queues
UNION ALL SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL SELECT 'queue_entries', COUNT(*) FROM queue_entries
UNION ALL SELECT 'service_duration_history', COUNT(*) FROM service_duration_history
UNION ALL SELECT 'notifications', COUNT(*) FROM notifications;
