# 🎛️ Clawd Mission Control Setup

Complete dashboard for monitoring your AI agent swarm.

## 📋 DATA FILTERS CONFIGURED

### HubSpot Pipeline
**Owner ID:** 728033696 (Mat Weiss)  
**Active Stages (5):**
- Qualification (`c9e227ad...`)
- Discovery (`997831554`)
- Evaluation (`eb3b0309...`)
- Confirmation (`94890f5c...`)
- Negotiation (`17b10f58...`)

### Google Calendar
**Primary Calendar:** mat@craftable.com  
**Range:** Today + 7 days  
**Max Results:** 50 events

---

## 🚀 SETUP STEPS

### 1. Create Database Tables (2 min)

**Go to Supabase:** https://supabase.com/dashboard/project/nmhbmgtyqutbztdafzjl/sql/new

1. Copy contents of `supabase-schema.sql`
2. Paste into SQL Editor
3. Click **Run**

### 2. Add Sample Data (30 sec)

In the same SQL editor, run `sample-data.sql`

This populates your dashboard with:
- 4 agents (Work, Build, Research, Lifestyle)
- 3 cron jobs
- 6 API connections
- 4 sample tasks
- Activity logs

### 3. Build in Lovable (5 min)

**Go to:** https://lovable.dev

1. Create new project
2. Connect to Supabase (use your project URL + anon key)
3. Paste the **Lovable Prompt** (from `lovable-prompt.md`)
4. Click **Generate**

### 4. Deploy

Lovable will auto-deploy to Vercel. Done!

---

## 📁 FILES IN THIS FOLDER

| File | Purpose |
|------|---------|
| `supabase-schema.sql` | Creates all database tables |
| `sample-data.sql` | Populates with sample data |
| `lovable-prompt.md` | Full prompt for Lovable |
| `lib/supabase.js` | Helper functions for data fetching |

---

## 🔄 KEEPING DATA IN SYNC

Your dashboard will show **real-time data** from:
- Your existing cron jobs
- Agent activity logs
- API health checks
- Task updates

To add real data:
1. Update `agent_status` table when agents run tasks
2. Insert into `clawd_logs` for activity feed
3. Update `api_health` when checking integrations

---

## 🚀 WHAT YOU'LL SEE

✅ **4 Agent Cards** with live status  
✅ **Cron Job Timeline** showing next runs  
✅ **Task Queue** with priorities  
✅ **API Health Grid** (HubSpot, Gmail, Calendar, etc.)  
✅ **Document Vault** counts  
✅ **Activity Feed** with recent events  

All updating in real-time! 🎉
