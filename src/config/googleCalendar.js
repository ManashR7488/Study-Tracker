/**
 * Google Calendar API Configuration
 * 
 * Setup Instructions:
 * 1. Go to https://console.cloud.google.com/
 * 2. Create a new project or select an existing one
 * 3. Enable the Google Calendar API for your project
 * 4. Go to "Credentials" and create OAuth 2.0 Client ID
 * 5. Choose "Web application" as the application type
 * 6. Add authorized JavaScript origins:
 *    - For development: http://localhost:5173
 *    - For production: your deployed domain
 * 7. Copy the Client ID and add it to your .env file as VITE_GOOGLE_CLIENT_ID
 */

// Read from environment variable
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// Optional: API Key for public calendar access (not required for OAuth)
export const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';

// OAuth 2.0 scopes for Google Calendar access
export const SCOPES = ['https://www.googleapis.com/auth/calendar'];

// Google Calendar API discovery document
export const DISCOVERY_DOCS = [
  'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest'
];

// Validate configuration
if (!GOOGLE_CLIENT_ID) {
  console.warn(
    '⚠️ Google Calendar Client ID not configured. ' +
    'Please add VITE_GOOGLE_CLIENT_ID to your .env file. ' +
    'See src/config/googleCalendar.js for setup instructions.'
  );
}
