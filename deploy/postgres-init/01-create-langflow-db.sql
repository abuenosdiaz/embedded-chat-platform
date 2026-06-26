SELECT 'CREATE DATABASE langflow'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'langflow')\gexec
