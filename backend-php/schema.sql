-- Ledger Database Schema for MySQL / MariaDB (PHP Backend)
CREATE DATABASE IF NOT EXISTS `ledger_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ledger_db`;

CREATE TABLE IF NOT EXISTS `users` (
    `id` VARCHAR(64) PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `role` VARCHAR(100) DEFAULT 'Founder & Owner',
    `company` VARCHAR(255) DEFAULT 'Vance Dynamics',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `sales` (
    `id` VARCHAR(64) PRIMARY KEY,
    `user_id` VARCHAR(64) DEFAULT 'demo-user',
    `title` VARCHAR(255) NOT NULL,
    `amount` DECIMAL(12,2) NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `client` VARCHAR(255) DEFAULT 'Direct Customer',
    `date` DATE NOT NULL,
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX (`user_id`),
    INDEX (`date`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `expenses` (
    `id` VARCHAR(64) PRIMARY KEY,
    `user_id` VARCHAR(64) DEFAULT 'demo-user',
    `title` VARCHAR(255) NOT NULL,
    `amount` DECIMAL(12,2) NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `vendor` VARCHAR(255) DEFAULT 'Direct Vendor',
    `payment_method` VARCHAR(100) DEFAULT 'Corporate Card',
    `date` DATE NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX (`user_id`),
    INDEX (`date`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `budgets` (
    `id` VARCHAR(64) PRIMARY KEY,
    `user_id` VARCHAR(64) DEFAULT 'demo-user',
    `category` VARCHAR(100) NOT NULL,
    `monthly_budget` DECIMAL(12,2) NOT NULL,
    `color` VARCHAR(32) DEFAULT '#C8FF00',
    `icon` VARCHAR(64) DEFAULT 'PieChart',
    INDEX (`user_id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `goals` (
    `user_id` VARCHAR(64) PRIMARY KEY,
    `monthly_target` DECIMAL(12,2) NOT NULL DEFAULT 35000.00,
    `currency` VARCHAR(10) DEFAULT 'USD'
) ENGINE=InnoDB;

-- Clean Schema Ready for New Registrations

