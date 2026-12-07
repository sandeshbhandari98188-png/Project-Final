-- University Student Club Management System
-- WARNING: importing this again deletes the existing data and starts fresh.
CREATE DATABASE IF NOT EXISTS university_club_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE university_club_db;

DROP TABLE IF EXISTS event_registrations, events, club_members, clubs, users;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student','club_admin','main_admin') NOT NULL DEFAULT 'student',
    status ENUM('active','disabled') NOT NULL DEFAULT 'active',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE clubs (
    club_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    admin_id INT NULL,
    requires_approval TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE club_members (
    membership_id INT AUTO_INCREMENT PRIMARY KEY,
    club_id INT NOT NULL,
    user_id INT NOT NULL,
    status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (club_id, user_id),
    FOREIGN KEY (club_id) REFERENCES clubs(club_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    club_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    event_date DATETIME NOT NULL,
    location VARCHAR(150) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (club_id) REFERENCES clubs(club_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE event_registrations (
    registration_id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT NOT NULL,
    registered_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (event_id, user_id),
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Sample accounts for testing only. Every password is: Password123
INSERT INTO users (user_id, username, email, password_hash, role) VALUES
(1,'mainadmin','admin@example.com','$2y$10$zHXvXL4Q03Q.k9xCyfw86.gKPjd/E05PKaDp.u6U1ZC9czHfswPpq','main_admin'),
(2,'clubadmin','clubadmin@example.com','$2y$10$zHXvXL4Q03Q.k9xCyfw86.gKPjd/E05PKaDp.u6U1ZC9czHfswPpq','club_admin'),
(3,'student1','student1@example.com','$2y$10$zHXvXL4Q03Q.k9xCyfw86.gKPjd/E05PKaDp.u6U1ZC9czHfswPpq','student'),
(4,'student2','student2@example.com','$2y$10$zHXvXL4Q03Q.k9xCyfw86.gKPjd/E05PKaDp.u6U1ZC9czHfswPpq','student');

INSERT INTO clubs (club_id, name, description, admin_id, requires_approval) VALUES
(1,'Coding Society','Weekly coding sessions and project nights.',2,0),
(2,'Photography Club','Photo walks and editing workshops.',2,1);

INSERT INTO club_members (club_id, user_id, status) VALUES (1,3,'approved'), (2,4,'pending');

INSERT INTO events (event_id, club_id, title, description, event_date, location) VALUES
(1,1,'Beginner Git Workshop','Learn branches and pull requests.', DATE_ADD(NOW(), INTERVAL 14 DAY),'Room 101'),
(2,2,'Campus Photo Walk','Bring a camera or phone.', DATE_ADD(NOW(), INTERVAL 21 DAY),'Main entrance');

INSERT INTO event_registrations (event_id, user_id) VALUES (1,3);
