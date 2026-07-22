SELECT 'CREATE DATABASE preaa_admin'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'preaa_admin')\gexec
