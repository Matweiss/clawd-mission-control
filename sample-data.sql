-- SAMPLE DATA for Mission Control Dashboard
-- Run this after creating the tables

-- 1. AGENT STATUS (4 agents)
INSERT INTO agent_status (agent_id, agent_name, emoji, status, last_task, last_task_time, success_rate, model, tasks_completed_today) VALUES
('work-agent', 'Work Agent', '🤖', 'idle', 'Morning Briefing - 8:05 AM', now() - interval '2 hours', 94, 'Kimi K2.5', 3),
('build-agent', 'Build Agent', '🔧', 'idle', 'Dashboard Deploy - 2:14 PM', now() - interval '4 hours', 100, 'Kimi K2.5', 5),
('research-agent', 'Research Agent', '🔍', 'idle', 'Company Intel - Yesterday', now() - interval '24 hours', 87, 'Perplexity Sonar', 12),
('lifestyle-agent', 'Lifestyle Agent', '🧘', 'weekend', 'Wellness Check - Friday', now() - interval '48 hours', 95, 'Kimi K2.5', 1)
ON CONFLICT (agent_id) DO UPDATE SET 
  status = EXCLUDED.status,
  last_task = EXCLUDED.last_task,
  updated_at = now();

-- 2. CRON JOBS (3 scheduled jobs)
INSERT INTO cron_executions (job_name, schedule, status, last_run_at, next_run_at, runtime_seconds) VALUES
('Morning Briefing', '0 8 * * 1-5', 'completed', now() - interval '6 hours', now() + interval '2 hours', 45),
('Pre-Meeting Prep', '0 12 * * 1-5', 'pending', now() - interval '2 hours', now() + interval '4 hours', 0),
('Pipeline Check', '0 16 * * 1-5', 'pending', now() - interval '1 hour', now() + interval '8 hours', 0)
ON CONFLICT DO NOTHING;

-- 3. API HEALTH (6 integrations)
INSERT INTO api_health (service_name, service_icon, status, response_time_ms, last_sync_at, endpoint_url) VALUES
('HubSpot', '📊', 'connected', 245, now() - interval '2 minutes', 'api.hubapi.com'),
('Google Calendar', '📅', 'connected', 189, now() - interval '5 minutes', 'calendar.google.com'),
('Gmail', '✉️', 'connected', 156, now() - interval '3 minutes', 'gmail.googleapis.com'),
('Supabase', '🗄️', 'connected', 89, now() - interval '1 minute', 'supabase.co'),
('ElevenLabs', '🔊', 'connected', 334, now() - interval '10 minutes', 'elevenlabs.io'),
('SearXNG', '🔍', 'connected', 120, now() - interval '2 minutes', 'localhost:8080')
ON CONFLICT (service_name) DO UPDATE SET
  status = EXCLUDED.status,
  response_time_ms = EXCLUDED.response_time_ms,
  last_sync_at = EXCLUDED.last_sync_at;

-- 4. TASKS (4 sample tasks)
INSERT INTO tasks (title, description, priority, status, assignee, due_date, deal_name) VALUES
('Finalize HAP walkaway clause', 'Add pre-pilot legal review clause to agreement', 'high', 'in_progress', 'Mat', '2026-02-27', 'Holland America Princess'),
('Update Rodrigo contract terms', 'Change to monthly auto-renew', 'high', 'pending', 'Mat', '2026-02-27', 'Rodrigo Mexican Grill'),
('Update Chubby CPay pricing', 'Add new pricing structure', 'medium', 'pending', 'Mat', '2026-02-28', 'Chubby Group'),
('Create GFG rollout deal', 'Create deal in HubSpot and mark closed won', 'medium', 'completed', 'Mat', '2026-02-27', 'GFG')
ON CONFLICT DO NOTHING;

-- 5. VAULT CATEGORIES
INSERT INTO vault_categories (category_name, icon, item_count) VALUES
('Proposals', '📁', 12),
('Research Cache', '🔍', 47),
('Battle Cards', '⚔️', 23),
('Archives', '📦', 8),
('Agent Souls', '🎭', 5)
ON CONFLICT (category_name) DO UPDATE SET item_count = EXCLUDED.item_count;

-- 6. SAMPLE ACTIVITY LOGS
INSERT INTO clawd_logs (agent_name, action, status, details) VALUES
('Work Agent', 'Morning briefing sent to Telegram', 'success', '{"deals": 21, "meetings": 2}'),
('Build Agent', 'Mission Control dashboard deployed', 'success', '{"version": "v2.0"}'),
('Research Agent', 'Company research cached', 'info', '{"company": "Broken Yolk", "sources": 3}'),
('System', 'Gmail drafts created', 'success', '{"count": 8, "deals": ["Kava", "Mission", "Stil", "Blue Line"]}'),
('Work Agent', 'Pre-meeting prep completed', 'success', '{"meetings": 2}')
ON CONFLICT DO NOTHING;

-- Verify data was inserted
SELECT 'Agents: ' || COUNT(*) FROM agent_status
UNION ALL
SELECT 'Cron Jobs: ' || COUNT(*) FROM cron_executions
UNION ALL
SELECT 'APIs: ' || COUNT(*) FROM api_health
UNION ALL
SELECT 'Tasks: ' || COUNT(*) FROM tasks
UNION ALL
SELECT 'Logs: ' || COUNT(*) FROM clawd_logs;
