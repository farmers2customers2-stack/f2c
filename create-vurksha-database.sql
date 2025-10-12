-- Create new database and user for Vurksha (FreshMart)
-- Run this as PostgreSQL superuser (postgres)

-- Create the user first
CREATE USER vurksha_user WITH PASSWORD 'vurksha_pass';

-- Create the database
CREATE DATABASE vurksha_db OWNER vurksha_user;

-- Grant all privileges on the database to the user
GRANT ALL PRIVILEGES ON DATABASE vurksha_db TO vurksha_user;

-- Connect to the new database and grant schema privileges
\c vurksha_db;

-- Grant privileges on the public schema
GRANT ALL ON SCHEMA public TO vurksha_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vurksha_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vurksha_user;

-- Set default privileges for future tables and sequences
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO vurksha_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO vurksha_user;

-- Display connection info
SELECT 'Database created successfully!' as status;
SELECT 'Database: vurksha_db' as database_name;
SELECT 'Username: vurksha_user' as username;
SELECT 'Password: vurksha_pass' as password;
SELECT 'Host: localhost' as host;
SELECT 'Port: 5432' as port;
