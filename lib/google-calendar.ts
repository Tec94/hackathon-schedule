import { google } from "googleapis"

/**
 * Google Calendar Utility Functions
 *
 * These functions handle interactions with the Google Calendar API
 * using the googleapis Node.js client library.
 */

export interface CalendarEvent {
  title: string
  description?: string
  startDateTime: string
  endDateTime: string
}

/**
 * Creates a Google OAuth2 client with the provided access token
 * This client can be used to make authenticated API requests
 */
export function createOAuth2Client(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  )

  // Set the credentials with the access token from NextAuth
  oauth2Client.setCredentials({
    access_token: accessToken,
  })

  return oauth2Client
}

/**
 * Retrieves a list of the user's calendars
 * Useful for letting users choose which calendar to add events to
 */
export async function getCalendarList(accessToken: string) {
  const oauth2Client = createOAuth2Client(accessToken)
  const calendar = google.calendar({ version: "v3", auth: oauth2Client })

  try {
    const response = await calendar.calendarList.list()
    return response.data.items || []
  } catch (error: any) {
    console.error("Error fetching calendar list:", error.message)
    throw new Error("Failed to fetch calendar list")
  }
}

/**
 * Adds a single event to the specified Google Calendar
 *
 * @param accessToken - Google OAuth access token from NextAuth
 * @param event - Event details (title, description, start/end times)
 * @param calendarId - Calendar to add to (default: 'primary' for main calendar)
 */
export async function addEventToCalendar(
  accessToken: string,
  event: CalendarEvent,
  calendarId: string = "primary"
) {
  const oauth2Client = createOAuth2Client(accessToken)
  const calendar = google.calendar({ version: "v3", auth: oauth2Client })

  try {
    // Format the event for Google Calendar API
    const calendarEvent = {
      summary: event.title,
      description: event.description || "",
      start: {
        dateTime: event.startDateTime,
        timeZone: "America/New_York", // You can make this configurable
      },
      end: {
        dateTime: event.endDateTime,
        timeZone: "America/New_York",
      },
      // Optional: Add reminders
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 24 * 60 }, // 1 day before
          { method: "popup", minutes: 60 }, // 1 hour before
        ],
      },
    }

    // Insert the event
    const response = await calendar.events.insert({
      calendarId,
      requestBody: calendarEvent,
    })

    return response.data
  } catch (error: any) {
    console.error("Error adding event to calendar:", error.message)
    throw new Error(`Failed to add event: ${event.title}`)
  }
}

/**
 * Adds multiple events to Google Calendar in sequence
 *
 * @param accessToken - Google OAuth access token
 * @param events - Array of events to add
 * @param calendarId - Calendar to add to (default: 'primary')
 * @returns Array of successfully added events
 */
export async function addMultipleEventsToCalendar(
  accessToken: string,
  events: CalendarEvent[],
  calendarId: string = "primary"
) {
  const addedEvents = []
  const errors = []

  for (const event of events) {
    try {
      const addedEvent = await addEventToCalendar(accessToken, event, calendarId)
      addedEvents.push(addedEvent)
    } catch (error: any) {
      errors.push({ event: event.title, error: error.message })
    }
  }

  return {
    addedEvents,
    errors,
    successCount: addedEvents.length,
    errorCount: errors.length,
  }
}

/**
 * Checks if the access token is valid by making a test API call
 */
export async function validateAccessToken(accessToken: string): Promise<boolean> {
  try {
    const oauth2Client = createOAuth2Client(accessToken)
    const calendar = google.calendar({ version: "v3", auth: oauth2Client })

    // Make a simple API call to check if token is valid
    await calendar.calendarList.list({ maxResults: 1 })
    return true
  } catch (error) {
    return false
  }
}

/**
 * Parses a date string and returns an ISO 8601 formatted string
 * Useful for normalizing different date formats
 */
export function normalizeDateTime(dateTime: string): string {
  try {
    const date = new Date(dateTime)
    return date.toISOString()
  } catch (error) {
    throw new Error(`Invalid date format: ${dateTime}`)
  }
}
