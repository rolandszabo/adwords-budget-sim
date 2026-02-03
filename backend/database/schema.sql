CREATE TABLE IF NOT EXISTS `budget_history` (
    `history_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) DEFAULT NULL COMMENT 'Optional name/label for this history',
    `start_date` DATE NOT NULL COMMENT 'Simulation start date',
    `end_date` DATE NOT NULL COMMENT 'Simulation end date',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`history_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `budget_history_values` (
    `value_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `budget_history_id` INT UNSIGNED NOT NULL,
    `change_datetime` DATETIME NOT NULL COMMENT 'When the budget was changed',
    `budget_amount` DECIMAL(10,2) NOT NULL COMMENT 'Budget value set',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`value_id`),
    INDEX `idx_budget_history_id` (`budget_history_id`),
    INDEX `idx_change_datetime` (`change_datetime`),
    CONSTRAINT `fk_budget_history_values_history`
        FOREIGN KEY (`budget_history_id`)
        REFERENCES `budget_history` (`history_id`)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
