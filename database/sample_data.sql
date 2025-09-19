-- Sample data for Lost & Found Portal
-- This file contains test data to demonstrate all functionality during judging

-- Insert sample lost items with various statuses and dates
INSERT OR REPLACE INTO items (id, description, found_location, collect_location, image_path, upload_date, status, collected_date, collected_by) VALUES
(1, 'Red backpack with science textbooks', 'Library - 2nd floor', 'Main office', NULL, '2025-09-01 09:30:00', 'current', NULL, NULL),
(2, 'Silver water bottle with "Emma" sticker', 'Cafeteria - table 5', 'Main office', NULL, '2025-09-02 14:15:00', 'current', NULL, NULL),
(3, 'Black smartphone with cracked screen', 'Gymnasium locker room', 'Main office', NULL, '2025-08-28 16:45:00', 'collected', '2025-09-05 10:20:00', 'Teacher Johnson'),
(4, 'Blue denim jacket size M', 'Playground near swings', 'Main office', NULL, '2025-08-15 11:30:00', 'current', NULL, NULL),
(5, 'Purple pencil case with math supplies', 'Classroom 3A', 'Main office', NULL, '2025-07-20 13:45:00', 'archived', NULL, NULL);

-- Insert additional items for different months to show statistics
INSERT OR REPLACE INTO items (description, found_location, collect_location, upload_date, status) VALUES
('Green calculator with name tag', 'Computer lab', 'Main office', '2025-08-01 10:00:00', 'current'),
('White earbuds in case', 'Music room', 'Main office', '2025-08-05 15:30:00', 'collected'),
('Orange lunch box', 'Cafeteria', 'Main office', '2025-07-10 12:00:00', 'current'),
('Yellow highlighter set', 'Library', 'Main office', '2025-07-15 14:20:00', 'archived'),
('Pink hair ties pack', 'Art room', 'Main office', '2025-06-25 16:10:00', 'current');

-- Update collected items with collection dates
UPDATE items SET collected_date = '2025-09-03 11:15:00', collected_by = 'Teacher Smith' WHERE id = 7;

-- Simulate some items that should be archived (older than 30 days)
UPDATE items SET status = 'archived', archived_date = '2025-08-20 00:00:00' 
WHERE upload_date < datetime('now', '-30 days') AND status = 'current';

-- Add more recent items for current month statistics
INSERT OR REPLACE INTO items (description, found_location, collect_location, upload_date, status) VALUES
('Black baseball cap', 'Sports field', 'Main office', '2025-09-10 08:30:00', 'current'),
('Brown leather wallet', 'Parking lot', 'Main office', '2025-09-12 17:45:00', 'current'),
('Blue keychain with house keys', 'School entrance', 'Main office', '2025-09-15 07:20:00', 'current');