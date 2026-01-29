-- Gesture Page Application Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    is_vip BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Page configurations
CREATE TABLE IF NOT EXISTS page_configs (
    page_id VARCHAR(36) PRIMARY KEY,
    user_id INT NOT NULL,
    text_1 VARCHAR(24) DEFAULT 'Hello!',
    text_2 VARCHAR(24) DEFAULT '相册',
    text_3 VARCHAR(24) DEFAULT '欢迎',
    text_4 VARCHAR(24) DEFAULT '感谢',
    text_5 VARCHAR(24) DEFAULT 'I LOVE YOU',
    opacity INT DEFAULT 80 CHECK (opacity >= 1 AND opacity <= 100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Page access tokens
CREATE TABLE IF NOT EXISTS page_access (
    id INT AUTO_INCREMENT PRIMARY KEY,
    page_id VARCHAR(36) NOT NULL,
    access_token VARCHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NULL,
    max_visits INT NULL,
    visit_count INT DEFAULT 0,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_used_at DATETIME NULL,
    FOREIGN KEY (page_id) REFERENCES page_configs(page_id) ON DELETE CASCADE,
    INDEX idx_access_token (access_token),
    INDEX idx_page_id (page_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User uploaded images (VIP feature)
CREATE TABLE IF NOT EXISTS user_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    page_id VARCHAR(36) NOT NULL,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_size INT NOT NULL,
    mime_type VARCHAR(50) NOT NULL,
    storage_path VARCHAR(500) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (page_id) REFERENCES page_configs(page_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_page_id (page_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
