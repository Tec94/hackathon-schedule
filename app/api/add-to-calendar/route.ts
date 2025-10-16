import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"
import { addMultipleEventsToCalendar, validateAccessToken } from "@/lib/google-calendar"

/**
 * API Route: Add Events to Google Calendar
 *
 * This route takes a list of hackathon events and adds them to the user's
 * Google Calendar using their OAuth access token.
 *
 * Required: User must be authenticated with Google OAuth
 */

interface HackathonEvent {
  title: string
  description?: string
  startDateTime: string
  endDateTime: string
}

interface RequestBody {
  hackathonName: string
  events: HackathonEvent[]
  calendarId?: string // Optional: specify which calendar to use
}

export async function POST(request: NextRequest) {
  try {
    // 1. Verify user is authenticated
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized - Please sign in" },
        { status: 401 }
      )
    }

    // 2. Check if user signed in with Google (required for calendar access)
    if (session.provider !== "google") {
      return NextResponse.json(
        {
          error: "Google sign-in required. Please sign out and sign in with Google to access Calendar features.",
        },
        { status: 403 }
      )
    }

    // 3. Get the access token from the session
    const accessToken = session.accessToken

    if (!accessToken) {
      return NextResponse.json(
        { error: "No access token found. Please sign in again." },
        { status: 401 }
      )
    }

    // 4. Validate the access token
    const isValidToken = await validateAccessToken(accessToken)

    if (!isValidToken) {
      return NextResponse.json(
        {
          error: "Access token is invalid or expired. Please sign in again.",
        },
        { status: 401 }
      )
    }

    // 5. Parse request body
    const body: RequestBody = await request.json()
    const { hackathonName, events, calendarId = "primary" } = body

    if (!hackathonName || !events || !Array.isArray(events) || events.length === 0) {
      return NextResponse.json(
        { error: "Invalid request: hackathonName and events array are required" },
        { status: 400 }
      )
    }

    // 6. Add events to Google Calendar
    console.log(`Adding ${events.length} events from "${hackathonName}" to calendar...`)

    const result = await addMultipleEventsToCalendar(
      accessToken,
      events,
      calendarId
    )

    // 7. Return results
    if (result.errorCount > 0) {
      console.error("Some events failed to add:", result.errors)

      return NextResponse.json({
        success: true,
        addedCount: result.successCount,
        failedCount: result.errorCount,
        errors: result.errors,
        message: `Added ${result.successCount} of ${events.length} events. ${result.errorCount} failed.`,
      })
    }

    return NextResponse.json({
      success: true,
      addedCount: result.successCount,
      message: `Successfully added ${result.successCount} events to your Google Calendar!`,
    })
  } catch (error: any) {
    console.error("Add to calendar error:", error)

    // Handle specific Google API errors
    if (error.message?.includes("invalid_grant")) {
      return NextResponse.json(
        {
          error: "Your session has expired. Please sign in again.",
        },
        { status: 401 }
      )
    }

    if (error.message?.includes("insufficient permissions")) {
      return NextResponse.json(
        {
          error: "Insufficient permissions to access Google Calendar. Please sign in again and grant calendar access.",
        },
        { status: 403 }
      )
    }

    return NextResponse.json(
      {
        error: "Failed to add events to calendar. Please try again.",
        details: error.message,
      },
      { status: 500 }
    )
  }
}

/**
 * GET endpoint: Retrieve list of user's calendars
 * This can be used to let users choose which calendar to add events to
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.provider !== "google") {
      return NextResponse.json(
        { error: "Google authentication required" },
        { status: 401 }
      )
    }

    const accessToken = session.accessToken
    if (!accessToken) {
      return NextResponse.json(
        { error: "No access token found" },
        { status: 401 }
      )
    }

    // Import the calendar list function
    const { getCalendarList } = await import("@/lib/google-calendar")
    const calendars = await getCalendarList(accessToken)

    return NextResponse.json({ calendars })
  } catch (error: any) {
    console.error("Get calendars error:", error)
    return NextResponse.json(
      { error: "Failed to fetch calendars" },
      { status: 500 }
    )
  }
}
