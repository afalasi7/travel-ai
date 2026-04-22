import { Link } from 'react-router-dom'

import type { Itinerary } from '../../../shared/itinerary-schema'
import type { PersistedChatMessage } from '../../../shared/trip-contracts'
import { ChatPanel } from './ChatPanel'
import { TimelineBoard } from './TimelineBoard'
import { TripSetupPanel } from './TripSetupPanel'

const previewTrip = {
  id: '99999999-9999-4999-8999-999999999999',
  title: 'Voyage AI Preview',
  destination_summary: 'Zurich, Lake Como, and Dubai',
  starts_on: '2026-06-12',
  ends_on: '2026-06-18',
}

const previewItinerary: Itinerary = {
  title: 'Voyage AI Preview',
  summary: 'Select up to three luxury destinations to begin crafting your bespoke journey.',
  cities: [
    {
      id: 'zurich',
      name: 'Zurich',
      startDate: '2026-06-12',
      endDate: '2026-06-13',
      days: [
        {
          id: 'zurich-day-1',
          date: '2026-06-12',
          items: [{ type: 'hotel', title: 'Check into a lakeside boutique hotel' }],
        },
        {
          id: 'zurich-day-2',
          date: '2026-06-13',
          items: [{ type: 'activity', title: 'Private Old Town walking route with a slow lunch' }],
        },
      ],
    },
    {
      id: 'lake-como',
      name: 'Lake Como',
      startDate: '2026-06-14',
      endDate: '2026-06-15',
      days: [
        {
          id: 'como-day-1',
          date: '2026-06-14',
          items: [{ type: 'activity', title: 'Boat transfer and villa check-in on the western shore' }],
        },
        {
          id: 'como-day-2',
          date: '2026-06-15',
          items: [{ type: 'restaurant', title: 'Long terrace lunch with a scenic afternoon reset' }],
        },
      ],
    },
    {
      id: 'dubai',
      name: 'Dubai',
      startDate: '2026-06-16',
      endDate: '2026-06-18',
      days: [
        {
          id: 'dubai-day-1',
          date: '2026-06-16',
          items: [{ type: 'transport', title: 'Evening arrival and quiet transfer to the marina' }],
        },
        {
          id: 'dubai-day-2',
          date: '2026-06-17',
          items: [{ type: 'activity', title: 'Desert contrast day with a lighter city return' }],
        },
        {
          id: 'dubai-day-3',
          date: '2026-06-18',
          items: [{ type: 'note', title: 'Hold the final day for shopping, spa, or a sunset close' }],
        },
      ],
    },
  ],
}

const previewMessages: PersistedChatMessage[] = [
  {
    id: 'preview-ai-1',
    role: 'assistant',
    content:
      'I opened with Zurich, Lake Como, and Dubai so the canvas shows a calm European arc before the warmer finish.',
    created_at: '2026-04-20T18:30:00.000Z',
  },
  {
    id: 'preview-user-1',
    role: 'user',
    content: 'Keep the trip polished, modern, and not overly packed.',
    created_at: '2026-04-20T18:31:00.000Z',
  },
]

export function WorkspacePreviewPage() {
  return (
    <main className="studio-shell">
      <aside className="studio-sidebar" aria-label="Trip planner console">
        <div className="studio-sidebar__top">
          <Link className="studio-back" to="/">
            Back to trips
          </Link>
          <p className="studio-brand">Voyage AI</p>
        </div>

        <TripSetupPanel
          destinationSummary={previewTrip.destination_summary}
          endsOn={previewTrip.ends_on}
          startsOn={previewTrip.starts_on}
          title={previewTrip.title}
          tripId={previewTrip.id}
        />
        <ChatPanel
          initialMessages={previewMessages}
          itinerary={previewItinerary}
          tripId={previewTrip.id}
        />
      </aside>

      <TimelineBoard
        destinationSummary={previewTrip.destination_summary}
        itinerary={previewItinerary}
        tripTitle={previewTrip.title}
      />
    </main>
  )
}
