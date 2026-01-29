-- Seed data for development/testing

-- Insert a test user (password: 'password123')
-- bcrypt hash generated with 12 rounds
INSERT INTO users (username, password, is_vip) VALUES
('testuser', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4BeyLmG.bT./B6nC', FALSE),
('vipuser', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4BeyLmG.bT./B6nC', TRUE);

-- Note: In production, users should be created through the API registration endpoint
