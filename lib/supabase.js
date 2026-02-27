// lib/supabase.js - Supabase client for Mission Control
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

// Fetch all dashboard data
export async function fetchDashboardData() {
  const [
    { data: agents },
    { data: cronJobs },
    { data: apiHealth },
    { data: tasks },
    { data: logs },
    { data: vault }
  ] = await Promise.all([
    supabase.from('agent_status').select('*').order('updated_at', { ascending: false }),
    supabase.from('cron_executions').select('*').order('next_run_at', { ascending: true }),
    supabase.from('api_health').select('*').order('service_name'),
    supabase.from('tasks').select('*').order('due_date', { ascending: true }),
    supabase.from('clawd_logs').select('*').order('created_at', { ascending: false }).limit(10),
    supabase.from('vault_categories').select('*')
  ])

  return {
    agents: agents || [],
    cronJobs: cronJobs || [],
    apiHealth: apiHealth || [],
    tasks: tasks || [],
    logs: logs || [],
    vault: vault || []
  }
}

// Real-time subscriptions
export function subscribeToAgents(callback) {
  return supabase
    .channel('agent-status')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'agent_status' }, callback)
    .subscribe()
}

export function subscribeToLogs(callback) {
  return supabase
    .channel('activity-logs')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'clawd_logs' }, callback)
    .subscribe()
}

export function subscribeToTasks(callback) {
  return supabase
    .channel('task-updates')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, callback)
    .subscribe()
}

// Update functions
export async function updateAgentStatus(agentId, updates) {
  const { data, error } = await supabase
    .from('agent_status')
    .update(updates)
    .eq('agent_id', agentId)
    .select()
  return { data, error }
}

export async function completeTask(taskId) {
  const { data, error } = await supabase
    .from('tasks')
    .update({ status: 'completed', updated_at: new Date() })
    .eq('id', taskId)
    .select()
  return { data, error }
}

export async function createTask(task) {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
  return { data, error }
}

export async function addLogEntry(log) {
  const { data, error } = await supabase
    .from('clawd_logs')
    .insert(log)
    .select()
  return { data, error }
}
