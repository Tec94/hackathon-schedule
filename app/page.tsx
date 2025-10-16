"use client"

import { useSession, signOut } from "next-auth/react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import SearchBar from "@/components/SearchBar"
import EventsList from "@/components/EventsList"

export interface HackathonEvent {
  title: string
  description?: string
  startDateTime: string
  endDateTime: string
}

export interface SearchResult {
  hackathonName: string
  events: HackathonEvent[]
}

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [isAddingToCalendar, setIsAddingToCalendar] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>("primary")

  // Redirect to sign in if not authenticated
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (status === "unauthenticated") {
    router.push("/auth/signin")
    return null
  }

  const handleSearch = async (query: string) => {
    setIsSearching(true)
    setMessage(null)
    setSearchResult(null)

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to search")
      }

      setSearchResult(data)
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to search for hackathon"
      })
    } finally {
      setIsSearching(false)
    }
  }

  const handleAddToCalendar = async () => {
    if (!searchResult) return

    setIsAddingToCalendar(true)
    setMessage(null)

    try {
      const response = await fetch("/api/add-to-calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hackathonName: searchResult.hackathonName,
          events: searchResult.events,
          calendarId: selectedCalendarId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to add events")
      }

      setMessage({
        type: "success",
        text: `Successfully added ${data.addedCount} event(s) to your Google Calendar!`
      })
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Failed to add events to calendar"
      })
    } finally {
      setIsAddingToCalendar(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Hackathon Calendar
          </h1>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              {session?.user?.email}
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/auth/signin" })}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Find Your Next Hackathon
          </h2>
          <p className="text-lg text-gray-600">
            Search for hackathons and sync their schedules to your Google Calendar
          </p>
        </div>

        {/* Search Bar */}
        <SearchBar onSearch={handleSearch} isLoading={isSearching} />

        {/* Messages */}
        {message && (
          <div className={`mt-6 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        {/* Search Results */}
        {searchResult && (
          <div className="mt-8">
            <EventsList
              hackathonName={searchResult.hackathonName}
              events={searchResult.events}
              onAddToCalendar={handleAddToCalendar}
              isAddingToCalendar={isAddingToCalendar}
              canAddToCalendar={session?.provider === "google"}
              selectedCalendarId={selectedCalendarId}
              onCalendarSelect={setSelectedCalendarId}
            />

            {session?.provider !== "google" && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  <strong>Note:</strong> You signed in with email/password. To add events to Google Calendar,
                  please sign out and sign in with Google.
                </p>
              </div>
            )}
          </div>
        )}

        {/* No Results */}
        {!searchResult && !isSearching && (
          <div className="mt-12 text-center text-gray-500">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No hackathon searched</h3>
            <p className="mt-1 text-sm text-gray-500">
              Search for a hackathon to view its schedule
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
