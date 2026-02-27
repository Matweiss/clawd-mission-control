// lib/data.js - Data fetching with proper filters
import { supabase } from './supabase.js';
import { buildHubSpotFilter, HUBSPOT_CONFIG, CALENDAR_CONFIG } from './config.js';

const HUBSPOT_TOKEN = process.env.HUBSPOT_TOKEN;
const GOOGLE_ACCESS_TOKEN = process.env.GOOGLE_ACCESS_TOKEN;

// Fetch deals from HubSpot (filtered to Mat's 5 active stages)
export async function fetchActiveDeals() {
  try {
    const response = await fetch(HUBSPOT_CONFIG.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HUBSPOT_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(buildHubSpotFilter())
    });

    if (!response.ok) {
      throw new Error(`HubSpot API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Enrich with stage names
    const deals = (data.results || []).map(deal => ({
      id: deal.id,
      name: deal.properties.dealname,
      stageId: deal.properties.dealstage,
      stageName: getStageName(deal.properties.dealstage),
      amount: parseFloat(deal.properties.amount || 0),
      closeDate: deal.properties.closedate,
      lastUpdated: deal.properties.hs_lastmodifieddate,
      lastNote: deal.properties.notes_last_updated
    }));

    // Calculate pipeline totals by stage
    const byStage = {};
    let total = 0;
    
    deals.forEach(deal => {
      if (!byStage[deal.stageName]) {
        byStage[deal.stageName] = { count: 0, value: 0, deals: [] };
      }
      byStage[deal.stageName].count++;
      byStage[deal.stageName].value += deal.amount;
      byStage[deal.stageName].deals.push(deal);
      total += deal.amount;
    });

    return {
      deals,
      byStage,
      total,
      count: deals.length
    };

  } catch (error) {
    console.error('Failed to fetch HubSpot deals:', error);
    return { deals: [], byStage: {}, total: 0, count: 0, error: error.message };
  }
}

// Fetch calendar events from mat@craftable.com
export async function fetchCalendarEvents() {
  try {
    const timeMin = CALENDAR_CONFIG.timeMin();
    const timeMax = CALENDAR_CONFIG.timeMax();
    
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_CONFIG.primaryCalendar)}/events?` + 
      new URLSearchParams({
        timeMin,
        timeMax,
        maxResults: CALENDAR_CONFIG.maxResults.toString(),
        singleEvents: 'true',
        orderBy: 'startTime'
      });

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${GOOGLE_ACCESS_TOKEN}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Calendar API error: ${response.status}`);
    }

    const data = await response.json();
    const events = (data.items || []).map(event => ({
      id: event.id,
      summary: event.summary,
      description: event.description,
      start: event.start?.dateTime || event.start?.date,
      end: event.end?.dateTime || event.end?.date,
      location: event.location,
      hangoutLink: event.hangoutLink,
      attendees: event.attendees?.map(a => a.email) || [],
      isExternal: isExternalMeeting(event)
    }));

    return {
      events,
      count: events.length,
      today: events.filter(e => isToday(e.start)),
      external: events.filter(e => e.isExternal)
    };

  } catch (error) {
    console.error('Failed to fetch calendar:', error);
    return { events: [], count: 0, today: [], external: [], error: error.message };
  }
}

// Fetch all dashboard data
export async function fetchDashboardData() {
  const [
    hubspotData,
    calendarData,
    { data: agents },
    { data: cronJobs },
    { data: apiHealth },
    { data: tasks },
    { data: logs }
  ] = await Promise.all([
    fetchActiveDeals(),
    fetchCalendarEvents(),
    supabase.from('agent_status').select('*').order('updated_at', { ascending: false }),
    supabase.from('cron_executions').select('*').order('next_run_at', { ascending: true }),
    supabase.from('api_health').select('*').order('service_name'),
    supabase.from('tasks').select('*').order('due_date', { ascending: true }),
    supabase.from('clawd_logs').select('*').order('created_at', { ascending: false }).limit(10)
  ]);

  return {
    pipeline: hubspotData,
    calendar: calendarData,
    agents: agents || [],
    cronJobs: cronJobs || [],
    apiHealth: apiHealth || [],
    tasks: tasks || [],
    logs: logs || []
  };
}

// Helper: Get stage name from ID
function getStageName(stageId) {
  const names = {
    "c9e227ad-c38d-4922-9501-fc2053229be9": "Qualification",
    "997831554": "Discovery",
    "eb3b0309-9555-4de9-bdec-b653a0a1efeb": "Evaluation",
    "94890f5c-dbc4-4c28-865c-fc032a485684": "Confirmation",
    "17b10f58-1abb-447b-a8bc-c7965662690d": "Negotiation"
  };
  return names[stageId] || stageId;
}

// Helper: Check if event is today
function isToday(dateStr) {
  const event = new Date(dateStr);
  const today = new Date();
  return event.toDateString() === today.toDateString();
}

// Helper: Check if meeting is external (not @craftable.com attendees)
function isExternalMeeting(event) {
  const attendees = event.attendees || [];
  const craftableAttendees = attendees.filter(a => 
    a.email?.includes('@craftable.com')
  );
  // External if there are attendees and not all are Craftable
  return attendees.length > 0 && craftableAttendees.length < attendees.length;
}
