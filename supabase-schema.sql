-- Clawd Mission Control Database Schema
-- Run this in Supabase SQL Editor

-- 1. AGENT STATUS TABLE (Real-time agent health)
CREATE TABLE IF NOT EXISTS agent_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id text NOT NULL UNIQUE,
  agent_name text NOT NULL,
  emoji text,
  status text NOT NULL CHECK (status IN ('idle', 'running', 'error', 'offline', 'weekend')),
  last_task text,
  last_task_time timestamptz,
  success_rate int CHECK (success_rate >= 0 AND success_rate <= 100),
  model text,
  tasks_completed_today int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. CRON EXECUTIONS TABLE (Job monitoring)
CREATE TABLE IF NOT EXISTS cron_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_name text NOT NULL,
  schedule text NOT NULL,
  status text NOT NULL CHECK (status IN ('completed', 'running', 'failed', 'pending')),
  last_run_at timestamptz,
  next_run_at timestamptz,
  runtime_seconds int,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- 3. CLAWD LOGS TABLE (Activity feed)
CREATE TABLE IF NOT EXISTS clawd_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id text,
  agent_name text,
  action text NOT NULL,
  status text DEFAULT 'info' CHECK (status IN ('info', 'success', 'warning', 'error')),
  details jsonb DEFAULT '{}',
  duration_ms int,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- 4. API HEALTH TABLE (Integration status)
CREATE TABLE IF NOT EXISTS api_health (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name text NOT NULL UNIQUE,
  service_icon text,
  status text NOT NULL CHECK (status IN ('connected', 'error', 'disconnected')),
  response_time_ms int,
  last_sync_at timestamptz,
  endpoint_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 5. TASKS TABLE (Task queue)
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  priority text NOT NULL CHECK (priority IN ('high', 'medium', 'low', 'normal')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  assignee text,
  due_date date,
  deal_id text,
  deal_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. VAULT COUNTS TABLE (Document counts)
CREATE TABLE IF NOT EXISTS vault_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_name text NOT NULL UNIQUE,
  icon text,
  item_count int DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_agent_status_agent ON agent_status(agent_id);
CREATE INDEX idx_cron_executions_time ON cron_executions(last_run_at DESC);
CREATE INDEX idx_clawd_logs_time ON clawd_logs(created_at DESC);
CREATE INDEX idx_clawd_logs_agent ON clawd_logs(agent_id);
CREATE INDEX idx_tasks_priority ON tasks(priority, status);
CREATE INDEX idx_tasks_due ON tasks(due_date);

-- Enable realtime for all tables
alter publication supabase_realtime add table agent_status;
alter publication supabase_realtime add table cron_executions;
alter publication supabase_realtime add table clawd_logs;
alter publication supabase_realtime add table api_health;
alter publication supabase_realtime add table tasks;

-- Function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_agent_status ON agent_status;
CREATE TRIGGER update_agent_status BEFORE UPDATE ON agent_status
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_api_health ON api_health;
CREATE TRIGGER update_api_health BEFORE UPDATE ON api_health
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_tasks ON tasks;
CREATE TRIGGER update_tasks BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
