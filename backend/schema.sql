CREATE DATABASE IF NOT EXISTS chillout_bamboo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE chillout_bamboo;
CREATE TABLE IF NOT EXISTS bookings(
id INT AUTO_INCREMENT PRIMARY KEY,
customer_name VARCHAR(100) NOT NULL,
phone VARCHAR(20) NOT NULL,
email VARCHAR(150),
guests VARCHAR(10) NOT NULL,
booking_date DATE NOT NULL,
booking_time TIME NOT NULL,
special_request VARCHAR(500),
status ENUM('confirmed','cancelled') NOT NULL DEFAULT 'confirmed',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;