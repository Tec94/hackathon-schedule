import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"

/**
 * API Route: Search for Hackathon Schedule
 *
 * This route searches for a hackathon and retrieves its schedule.
 * For now, it uses mock data. In production, this would:
 * 1. Search Devpost for the hackathon
 * 2. Scrape the schedule from Devpost or the hackathon's website
 * 3. Parse dates and event information
 */

interface HackathonEvent {
  title: string
  description?: string
  startDateTime: string
  endDateTime: string
}

interface HackathonSchedule {
  hackathonName: string
  events: HackathonEvent[]
}

// Mock data for demonstration
// In production, replace this with actual scraping logic
const MOCK_HACKATHONS: Record<string, HackathonSchedule> = {
  "mlh hackathon": {
    hackathonName: "MLH Hackathon 2024",
    events: [
      {
        title: "Registration Opens",
        description: "Registration portal opens for all participants",
        startDateTime: "2024-11-01T09:00:00-05:00",
        endDateTime: "2024-11-01T10:00:00-05:00",
      },
      {
        title: "Opening Ceremony",
        description: "Welcome address and event kickoff",
        startDateTime: "2024-11-15T18:00:00-05:00",
        endDateTime: "2024-11-15T19:00:00-05:00",
      },
      {
        title: "Hacking Begins",
        description: "Start building your amazing projects!",
        startDateTime: "2024-11-15T19:00:00-05:00",
        endDateTime: "2024-11-15T19:30:00-05:00",
      },
      {
        title: "Midnight Snack",
        description: "Grab some food to keep coding through the night",
        startDateTime: "2024-11-16T00:00:00-05:00",
        endDateTime: "2024-11-16T01:00:00-05:00",
      },
      {
        title: "Project Submission Deadline",
        description: "All projects must be submitted by this time",
        startDateTime: "2024-11-16T10:00:00-05:00",
        endDateTime: "2024-11-16T10:30:00-05:00",
      },
      {
        title: "Judging Period",
        description: "Judges will review and evaluate projects",
        startDateTime: "2024-11-16T11:00:00-05:00",
        endDateTime: "2024-11-16T14:00:00-05:00",
      },
      {
        title: "Closing Ceremony & Awards",
        description: "Winner announcements and prizes",
        startDateTime: "2024-11-16T15:00:00-05:00",
        endDateTime: "2024-11-16T16:30:00-05:00",
      },
    ],
  },
  "hackmit": {
    hackathonName: "HackMIT 2024",
    events: [
      {
        title: "Check-in Opens",
        description: "Arrive and check in at the venue",
        startDateTime: "2024-09-14T10:00:00-04:00",
        endDateTime: "2024-09-14T11:30:00-04:00",
      },
      {
        title: "Opening Ceremony",
        description: "Event kickoff and sponsor presentations",
        startDateTime: "2024-09-14T12:00:00-04:00",
        endDateTime: "2024-09-14T13:00:00-04:00",
      },
      {
        title: "Team Formation",
        description: "Find teammates and form your hackathon team",
        startDateTime: "2024-09-14T13:00:00-04:00",
        endDateTime: "2024-09-14T14:00:00-04:00",
      },
      {
        title: "Hacking Starts",
        description: "Begin working on your projects",
        startDateTime: "2024-09-14T14:00:00-04:00",
        endDateTime: "2024-09-14T14:15:00-04:00",
      },
      {
        title: "Submission Deadline",
        description: "Final deadline for project submissions",
        startDateTime: "2024-09-15T10:00:00-04:00",
        endDateTime: "2024-09-15T10:30:00-04:00",
      },
      {
        title: "Project Expo",
        description: "Demo your projects to judges and attendees",
        startDateTime: "2024-09-15T11:00:00-04:00",
        endDateTime: "2024-09-15T13:00:00-04:00",
      },
      {
        title: "Awards Ceremony",
        description: "Announcement of winners and prizes",
        startDateTime: "2024-09-15T14:00:00-04:00",
        endDateTime: "2024-09-15T15:00:00-04:00",
      },
    ],
  },
  "treehacks": {
    hackathonName: "TreeHacks 2024",
    events: [
      {
        title: "Check-in",
        description: "Participant check-in and registration",
        startDateTime: "2024-02-16T17:00:00-08:00",
        endDateTime: "2024-02-16T19:00:00-08:00",
      },
      {
        title: "Opening Ceremony",
        description: "Welcome to TreeHacks!",
        startDateTime: "2024-02-16T19:00:00-08:00",
        endDateTime: "2024-02-16T20:30:00-08:00",
      },
      {
        title: "Dinner",
        description: "Dinner service",
        startDateTime: "2024-02-16T20:30:00-08:00",
        endDateTime: "2024-02-16T22:00:00-08:00",
      },
      {
        title: "Hacking Begins",
        description: "Start building!",
        startDateTime: "2024-02-16T21:00:00-08:00",
        endDateTime: "2024-02-16T21:15:00-08:00",
      },
      {
        title: "Devpost Submission Deadline",
        description: "Submit your project on Devpost",
        startDateTime: "2024-02-18T09:00:00-08:00",
        endDateTime: "2024-02-18T09:30:00-08:00",
      },
      {
        title: "Project Demos",
        description: "Present your projects to judges",
        startDateTime: "2024-02-18T10:00:00-08:00",
        endDateTime: "2024-02-18T12:00:00-08:00",
      },
      {
        title: "Closing Ceremony",
        description: "Final remarks and winner announcements",
        startDateTime: "2024-02-18T13:00:00-08:00",
        endDateTime: "2024-02-18T14:00:00-08:00",
      },
    ],
  },
}

export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized - Please sign in" },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { query } = body

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Invalid query parameter" },
        { status: 400 }
      )
    }

    // Normalize query for lookup
    // Remove year numbers (2024, 2025, etc.) and extra whitespace
    const normalizedQuery = query
      .toLowerCase()
      .trim()
      .replace(/\s*20\d{2}\s*/g, ' ') // Remove years like 2024, 2025
      .replace(/\s+/g, ' ') // Normalize multiple spaces to single space
      .trim()

    // Try exact match first
    let hackathonSchedule = MOCK_HACKATHONS[normalizedQuery]

    // If no exact match, try fuzzy matching
    if (!hackathonSchedule) {
      for (const key in MOCK_HACKATHONS) {
        // Check if the normalized query is contained in the key or vice versa
        if (key.includes(normalizedQuery) || normalizedQuery.includes(key)) {
          hackathonSchedule = MOCK_HACKATHONS[key]
          break
        }
      }
    }

    if (!hackathonSchedule) {
      // If not found in mock data, return a generic response
      // In production, this would attempt to scrape the website
      return NextResponse.json(
        {
          error: `Hackathon "${query}" not found. Try: "MLH Hackathon", "HackMIT", or "TreeHacks"`,
        },
        { status: 404 }
      )
    }

    // Return the schedule
    return NextResponse.json(hackathonSchedule)
  } catch (error: any) {
    console.error("Search error:", error)
    return NextResponse.json(
      { error: "Failed to search for hackathon" },
      { status: 500 }
    )
  }
}

/**
 * Future Implementation Notes:
 *
 * To integrate real scraping:
 * 1. Use Puppeteer or Cheerio to scrape Devpost pages
 * 2. Look for schedule sections with CSS selectors
 * 3. Parse dates using a library like date-fns or dayjs
 * 4. Fall back to the hackathon's official website if not on Devpost
 *
 * Example scraping logic:
 *
 * async function scrapeDevpost(hackathonName: string) {
 *   const response = await fetch(`https://devpost.com/software/search?query=${hackathonName}`)
 *   const html = await response.text()
 *   const $ = cheerio.load(html)
 *
 *   // Find the hackathon page link
 *   const hackathonLink = $('a.link-to-software').first().attr('href')
 *
 *   // Visit the hackathon page
 *   const hackathonPage = await fetch(hackathonLink)
 *   const hackathonHtml = await hackathonPage.text()
 *   const $$ = cheerio.load(hackathonHtml)
 *
 *   // Extract schedule information
 *   const events = []
 *   $$('.schedule-item').each((i, el) => {
 *     const title = $$(el).find('.title').text()
 *     const dateTime = $$(el).find('.datetime').text()
 *     // Parse and format...
 *   })
 *
 *   return events
 * }
 */
