import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"

/**
 * API Route: Autocomplete Hackathon Suggestions
 *
 * Returns matching hackathons as the user types
 * This enables real-time search suggestions
 */

interface HackathonSuggestion {
  name: string
  displayName: string
  eventCount: number
}

// Mock hackathon database
// In production, this would query a real database or API
const HACKATHON_DATABASE: HackathonSuggestion[] = [
  { name: "mlh hackathon", displayName: "MLH Hackathon 2024", eventCount: 7 },
  { name: "hackmit", displayName: "HackMIT 2024", eventCount: 7 },
  { name: "treehacks", displayName: "TreeHacks 2024", eventCount: 7 },
  { name: "hackgt", displayName: "HackGT 2024", eventCount: 6 },
  { name: "pennapps", displayName: "PennApps 2024", eventCount: 8 },
  { name: "calhacks", displayName: "Cal Hacks 2024", eventCount: 7 },
  { name: "hackathon global", displayName: "Hackathon Global 2024", eventCount: 5 },
  { name: "eth denver", displayName: "ETH Denver 2024", eventCount: 9 },
  { name: "nasa space apps", displayName: "NASA Space Apps Challenge", eventCount: 4 },
  { name: "junction", displayName: "Junction 2024", eventCount: 6 },
  { name: "hack the north", displayName: "Hack the North 2024", eventCount: 8 },
  { name: "defhacks", displayName: "DefHacks 2024", eventCount: 5 },
  { name: "shellhacks", displayName: "ShellHacks 2024", eventCount: 6 },
  { name: "boilermake", displayName: "BoilerMake 2024", eventCount: 7 },
  { name: "hackduke", displayName: "HackDuke 2024", eventCount: 6 },
]

export async function GET(request: NextRequest) {
  try {
    // Verify user is authenticated
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized - Please sign in" },
        { status: 401 }
      )
    }

    // Get search query from URL params
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("q")

    if (!query) {
      // Return empty array if no query
      return NextResponse.json({ suggestions: [] })
    }

    // Normalize query for matching
    const normalizedQuery = query.toLowerCase().trim()

    // Filter hackathons that match the query
    const matchingSuggestions = HACKATHON_DATABASE.filter((hackathon) => {
      return (
        hackathon.name.includes(normalizedQuery) ||
        hackathon.displayName.toLowerCase().includes(normalizedQuery)
      )
    })

    // Limit to top 5 suggestions
    const topSuggestions = matchingSuggestions.slice(0, 5)

    return NextResponse.json({
      suggestions: topSuggestions,
      count: topSuggestions.length,
    })
  } catch (error: any) {
    console.error("Autocomplete error:", error)
    return NextResponse.json(
      { error: "Failed to fetch suggestions" },
      { status: 500 }
    )
  }
}

/**
 * Future Implementation Notes:
 *
 * To integrate with a real database or Devpost API:
 *
 * 1. Database approach:
 *    - Store hackathon data in PostgreSQL/MongoDB
 *    - Use full-text search or fuzzy matching
 *    - Index on name field for fast lookups
 *
 * 2. Devpost API approach:
 *    - Make API call to Devpost search endpoint
 *    - Parse and return results
 *    - Cache results to reduce API calls
 *
 * 3. Implement ranking algorithm:
 *    - Exact matches first
 *    - Prefix matches next
 *    - Substring matches last
 *    - Sort by popularity/date
 */
