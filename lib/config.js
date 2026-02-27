// config/filters.js - Mission Control Data Filters

// HubSpot: Mat Weiss (728033696) + 5 Active Stages (0-4)
export const HUBSPOT_CONFIG = {
  ownerId: "728033696",
  baseUrl: "https://api.hubapi.com/crm/v3/objects/deals/search",
  activeStages: [
    "c9e227ad-c38d-4922-9501-fc2053229be9",  // 0. Qualification
    "997831554",                               // 1. Discovery  
    "eb3b0309-9555-4de9-bdec-b653a0a1efeb",  // 2. Evaluation
    "94890f5c-dbc4-4c28-865c-fc032a485684",  // 3. Confirmation
    "17b10f58-1abb-447b-a8bc-c7965662690d"   // 4. Negotiation
  ],
  properties: [
    "dealname",
    "dealstage", 
    "amount",
    "closedate",
    "notes_last_updated",
    "hs_lastmodifieddate",
    "hubspot_owner_id"
  ],
  limit: 20
};

// Google Calendar: mat@craftable.com only
export const CALENDAR_CONFIG = {
  primaryCalendar: "mat@craftable.com",
  timeMin: () => new Date().toISOString(), // Today onward
  timeMax: () => {
    const date = new Date();
    date.setDate(date.getDate() + 7); // Next 7 days
    return date.toISOString();
  },
  maxResults: 50
};

// Build HubSpot filter query
export function buildHubSpotFilter() {
  return {
    filterGroups: HUBSPOT_CONFIG.activeStages.map(stageId => ({
      filters: [
        {
          propertyName: "hubspot_owner_id",
          operator: "EQ",
          value: HUBSPOT_CONFIG.ownerId
        },
        {
          propertyName: "dealstage",
          operator: "EQ", 
          value: stageId
        }
      ]
    })),
    properties: HUBSPOT_CONFIG.properties,
    limit: HUBSPOT_CONFIG.limit
  };
}

// Stage ID to name mapping
export const STAGE_NAMES = {
  "c9e227ad-c38d-4922-9501-fc2053229be9": "Qualification",
  "997831554": "Discovery",
  "eb3b0309-9555-4de9-bdec-b653a0a1efeb": "Evaluation", 
  "94890f5c-dbc4-4c28-865c-fc032a485684": "Confirmation",
  "17b10f58-1abb-447b-a8bc-c7965662690d": "Negotiation"
};

// Stage colors for UI
export const STAGE_COLORS = {
  "Qualification": "#F97316",  // Orange
  "Discovery": "#3B82F6",      // Blue
  "Evaluation": "#8B5CF6",     // Purple
  "Confirmation": "#10B981",   // Green
  "Negotiation": "#EF4444"     // Red
};
