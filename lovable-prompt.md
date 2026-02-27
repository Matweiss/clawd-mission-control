# Clawd Mission Control - Lovable Prompt (with Supabase)

Copy and paste this into Lovable:

---

Build "Clawd Mission Control" — a dark-themed, cyberpunk-inspired command center dashboard for monitoring AI agents and business operations.

## DESIGN SYSTEM
- **Theme:** Dark mode (#0F0F0F background) with neon accents
- **Colors:** Orange #F97316 (Work), Blue #3B82F6 (Build), Green #10B981 (Research), Purple #8B5CF6 (Lifestyle), Red #EF4444 (Errors)
- **Style:** Glassmorphism cards with 1px borders, subtle glows on hover
- **Typography:** Inter for UI, JetBrains Mono for data
- **Layout:** Responsive grid (3 cols desktop, 1 col mobile)
- **Animations:** Pulse for active status, fade-in for new logs

## PAGE STRUCTURE

### HEADER
- Left: 🦞 CLAWD MISSION CONTROL (logo + text)
- Center: Live PST clock (updates every second)
- Right: System status badge ("All Systems Operational" or alert count)
- Actions: [Refresh] [Create Task] [Settings]

### MAIN GRID (3 columns)

#### COLUMN 1: AGENT SWARM (33% width)
**Title:** Active Agents | [View All]

4 Agent Cards (fetch from Supabase agent_status table):
1. 🤖 WORK AGENT — Pipeline Intelligence
   - Status badge (color: idle=green, running=yellow, error=red, weekend=purple)
   - Last task + timestamp
   - Success rate % with mini progress bar
   - Model: Kimi K2.5
   - Sparkline chart of last 10 tasks
   - Actions: [Spawn] [Kill] [View Logs]

2. 🔧 BUILD AGENT — Engineering
3. 🔍 RESEARCH AGENT — Intelligence  
4. 🧘 LIFESTYLE AGENT — Wellness

Each card shows:
- Pulsing status dot
- Avatar emoji
- Expandable logs section
- Real-time updates via Supabase subscription

#### COLUMN 2: OPERATIONS (33% width)

**CRON JOBS SECTION**
Title: Scheduled Operations | [Add Job]

Timeline view (fetch from cron_executions):
- ⏰ 8:00 AM — Morning Briefing ✅ Completed (45s runtime)
- ⏰ 12:00 PM — Pre-Meeting Prep ⏳ Next (2h 15m)
- ⏰ 4:00 PM — Pipeline Check ⏳ Pending (6h 45m)

Each job:
- Status icon (check/circle/x)
- Runtime badge
- Countdown to next run
- [Run Now] button

**TASK QUEUE SECTION**
Title: Active Tasks | [+ New]

List from tasks table:
- 🔴 HIGH: Finalize HAP walkaway clause (Due: Today)
- 🟡 MEDIUM: Review Rodrigo's contract (Due: Tomorrow)
- 🟢 LOW: Update Chubby CPay pricing
- ⚪ NORMAL: Create GFG rollout deal ✅

Each task:
- Checkbox to complete (updates Supabase)
- Priority color indicator
- Assignee avatar
- Due date countdown
- Click to expand details

#### COLUMN 3: HEALTH & VAULT (33% width)

**API HEALTH SECTION**
Title: Integration Status

Grid of 6 services (from api_health table):
```
📊 HubSpot      🟢 245ms  (2m ago)
📅 Calendar     🟢 189ms  (5m ago)
✉️  Gmail       🟢 156ms  (3m ago)
🗄️  Supabase    🟢 89ms   (1m ago)
🔊 ElevenLabs   🟢 334ms  (10m ago)
🔍 SearXNG      🟢 120ms  (2m ago)
```

Each shows:
- Service icon
- Status dot (green/yellow/red)
- Response time
- Last sync relative time

**DOCUMENT VAULT SECTION**
Title: Knowledge Base | [Search]

Category pills (from vault_categories):
- 📁 Proposals (12)
- 🔍 Research Cache (47)
- ⚔️ Battle Cards (23)
- 📦 Archives (8)
- 🎭 Agent Souls (5)

Search input: "Search vault..."

**ACTIVITY FEED SECTION**
Title: Recent Events | [View All]

Scrolling list (from clawd_logs, last 10):
```
• 2m ago    Work Agent     Morning briefing sent ✅
• 15m ago   System         8 Gmail drafts created ✅
• 1h ago    Build Agent    Mission Control deployed 🚀
• 2h ago    Research Agent Cached company intel 🔍
• 3h ago    Work Agent     Pre-meeting prep done ✅
```

Each log:
- Relative timestamp
- Agent/system name
- Action with icon
- Status indicator

### FOOTER
- Left: Version 2.6.1 | Last sync: Just now
- Right: [Settings] [Help] [Logout]

## SUPABASE INTEGRATION

Connect to Supabase with these tables:

```javascript
// Real-time data fetching
const { data: agents } = await supabase
  .from('agent_status')
  .select('*')
  .order('updated_at', { ascending: false });

// Real-time subscriptions
supabase
  .channel('agent-updates')
  .on('postgres_changes', { event: '*', table: 'agent_status' }, callback)
  .subscribe();
```

Tables to connect:
1. agent_status — Agent cards
2. cron_executions — Job timeline
3. tasks — Task queue
4. api_health — Status grid
5. clawd_logs — Activity feed
6. vault_categories — Document counts

## INTERACTIONS

- Auto-refresh every 30 seconds
- Real-time updates via Supabase subscriptions
- Click agent card to expand logs
- Check task box to mark complete
- Click [Run Now] to trigger cron job
- Search vault with instant filter
- Hover cards for glow effect

## DATA VISUALIZATION

- Agent success rates: Mini line charts (last 10 tasks)
- API response times: Color-coded (green <200ms, yellow 200-500ms, red >500ms)
- Task priorities: Color badges (red=high, yellow=medium, green=low)
- Timeline: Visual timeline with connectors

Make it feel alive with subtle animations, smooth transitions, and professional cyberpunk aesthetics.

---

## ENVIRONMENT VARIABLES (for Lovable)

Add these in Lovable Settings:
```
NEXT_PUBLIC_SUPABASE_URL=https://nmhbmgtyqutbztdafzjl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
