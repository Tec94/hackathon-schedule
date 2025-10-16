"use client"

import { HackathonEvent } from "@/app/page"
import CalendarSelector from "./CalendarSelector"

interface EventsListProps {
  hackathonName: string
  events: HackathonEvent[]
  onAddToCalendar: () => void
  isAddingToCalendar: boolean
  canAddToCalendar: boolean
  selectedCalendarId: string
  onCalendarSelect: (calendarId: string) => void
}

export default function EventsList({
  hackathonName,
  events,
  onAddToCalendar,
  isAddingToCalendar,
  canAddToCalendar,
  selectedCalendarId,
  onCalendarSelect,
}: EventsListProps) {
  const formatDateTime = (dateTimeString: string) => {
    const date = new Date(dateTimeString)
    return date.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    })
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {hackathonName}
          </h2>
          <p className="text-gray-600">
            {events.length} event{events.length !== 1 ? "s" : ""} found
          </p>
        </div>
        {canAddToCalendar && (
          <div className="flex flex-col gap-4">
            {/* Calendar Selector */}
            <CalendarSelector
              selectedCalendarId={selectedCalendarId}
              onCalendarSelect={onCalendarSelect}
            />

            {/* Add to Calendar Button */}
            <button
              onClick={onAddToCalendar}
              disabled={isAddingToCalendar}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
            {isAddingToCalendar ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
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
                Adding...
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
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
                Add to Google Calendar
              </>
            )}
            </button>
          </div>
        )}
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {events.map((event, index) => (
          <div
            key={index}
            className="p-5 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100 hover:border-indigo-200 transition-colors"
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                  {index + 1}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {event.title}
                </h3>
                {event.description && (
                  <p className="text-sm text-gray-600 mb-3">
                    {event.description}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-indigo-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="font-medium">Start:</span>
                    <span>{formatDateTime(event.startDateTime)}</span>
                  </div>
                  <div className="hidden sm:block text-gray-400">•</div>
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-purple-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="font-medium">End:</span>
                    <span>{formatDateTime(event.endDateTime)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
