"use client"

import { useState, useEffect } from "react"

interface Calendar {
  id: string
  summary: string
  primary?: boolean
  backgroundColor?: string
}

interface CalendarSelectorProps {
  selectedCalendarId: string
  onCalendarSelect: (calendarId: string) => void
}

export default function CalendarSelector({
  selectedCalendarId,
  onCalendarSelect,
}: CalendarSelectorProps) {
  const [calendars, setCalendars] = useState<Calendar[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  // Fetch user's calendars on mount
  useEffect(() => {
    fetchCalendars()
  }, [])

  const fetchCalendars = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/add-to-calendar")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch calendars")
      }

      if (data.calendars) {
        setCalendars(data.calendars)

        // If no calendar is selected, default to primary
        if (!selectedCalendarId) {
          const primaryCalendar =
            data.calendars.find((cal: Calendar) => cal.primary) ||
            data.calendars[0]
          if (primaryCalendar) {
            onCalendarSelect(primaryCalendar.id)
          }
        }
      }
    } catch (error: any) {
      console.error("Failed to fetch calendars:", error)
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const selectedCalendar = calendars.find((cal) => cal.id === selectedCalendarId)

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        Loading calendars...
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-sm text-red-600">
        Failed to load calendars. Using primary calendar.
      </div>
    )
  }

  if (calendars.length === 0) {
    return null
  }

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Add events to:
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full sm:w-64 flex items-center justify-between gap-2 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg hover:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <svg
              className="w-5 h-5 text-indigo-500 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="truncate font-medium text-gray-900">
              {selectedCalendar?.summary || "Select Calendar"}
            </span>
            {selectedCalendar?.primary && (
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded flex-shrink-0">
                Primary
              </span>
            )}
          </div>
          <svg
            className={`w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown */}
            <div className="absolute z-20 w-full sm:w-64 mt-2 bg-white border-2 border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
              {calendars.map((calendar) => (
                <button
                  key={calendar.id}
                  type="button"
                  onClick={() => {
                    onCalendarSelect(calendar.id)
                    setIsOpen(false)
                  }}
                  className={`w-full px-4 py-3 text-left hover:bg-indigo-50 transition-colors flex items-center gap-2 ${
                    calendar.id === selectedCalendarId ? "bg-indigo-50" : ""
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 truncate">
                      {calendar.summary}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {calendar.primary && (
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                        Primary
                      </span>
                    )}
                    {calendar.id === selectedCalendarId && (
                      <svg
                        className="w-5 h-5 text-indigo-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
