CREATE DATABASE IF NOT EXISTS academic_assistant;
USE academic_assistant;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    google_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    profile_picture_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_google_id (google_id),
    INDEX idx_email (email)
);

-- Assignments table with better indexing and constraints
CREATE TABLE IF NOT EXISTS assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    google_classroom_id VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    description LONGTEXT,
    type ENUM('individual', 'group') DEFAULT 'individual',
    due_date DATETIME,
    submission_date DATETIME,
    status ENUM('pending', 'submitted', 'graded', 'returned') DEFAULT 'pending',
    max_points DECIMAL(10, 2),
    earned_points DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_classroom_assignment (user_id, google_classroom_id),
    INDEX idx_user_id (user_id),
    INDEX idx_due_date (due_date),
    INDEX idx_status (status)
);

-- Group members table
CREATE TABLE IF NOT EXISTS group_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    role ENUM('member', 'lead') DEFAULT 'member',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    INDEX idx_assignment_id (assignment_id)
);

-- Calendar events table with better structure
CREATE TABLE IF NOT EXISTS calendar_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    google_calendar_id VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    description LONGTEXT,
    start_date DATETIME NOT NULL,
    end_date DATETIME,
    location VARCHAR(255),
    type ENUM('assignment', 'quiz', 'lab', 'exam', 'class', 'manual') DEFAULT 'manual',
    is_all_day BOOLEAN DEFAULT FALSE,
    reminder_minutes_before INT DEFAULT 15,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_calendar_event (user_id, google_calendar_id),
    INDEX idx_user_id (user_id),
    INDEX idx_start_date (start_date)
);

-- Sync history table for tracking API calls
CREATE TABLE IF NOT EXISTS sync_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    service_name VARCHAR(100) NOT NULL,
    sync_type ENUM('full', 'incremental') DEFAULT 'full',
    items_synced INT DEFAULT 0,
    status ENUM('success', 'failed', 'partial') DEFAULT 'success',
    error_message LONGTEXT,
    synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_synced_at (synced_at)
);