import type { TimelineBoardProps } from './workspace-types'

export function TimelineBoard({
  destinationSummary,
  itinerary,
  tripTitle,
}: TimelineBoardProps) {
  const totalDays = getTotalDays(itinerary)
  const itinerarySummary = 'summary' in itinerary ? itinerary.summary : undefined

  return (
    <section className="voyage-canvas" aria-label="Trip timeline">
      <header className="voyage-hero">
        <div className="voyage-hero__mark" aria-hidden="true">
          ✦
        </div>
        <p className="voyage-hero__trip">{tripTitle ?? itinerary.title}</p>
        <h1>Where should we take you next?</h1>
        <p className="voyage-hero__summary">
          {destinationSummary ||
            itinerarySummary ||
            'Select up to three cities to shape your bespoke journey.'}
        </p>
      </header>

      <div className="voyage-selector" aria-label="Selected destinations">
        {itinerary.cities.map((city) => (
          <button className="voyage-chip" key={city.id} type="button">
            <span className="voyage-chip__title">{city.name}</span>
            <span className="voyage-chip__meta">{city.startDate}</span>
          </button>
        ))}
        <button className="voyage-chip voyage-chip--ghost" type="button">
          Find More Cities
        </button>
      </div>

      <div className="voyage-duration" aria-label="Trip duration">
        <p className="voyage-duration__label">Select trip duration</p>
        <div className="voyage-duration__control">
          <button aria-label="Reduce duration" type="button">
            -
          </button>
          <div>
            <strong>{totalDays}</strong>
            <span>days</span>
          </div>
          <button aria-label="Increase duration" type="button">
            +
          </button>
        </div>
      </div>

      <button
        className="voyage-cta"
        onClick={() => document.getElementById('trip-chat-message')?.focus()}
        type="button"
      >
        Refine Your Voyage
      </button>

      <div className="voyage-plan">
        <div className="voyage-plan__header">
          <p className="voyage-plan__eyebrow">Live itinerary</p>
          <h2>{itinerary.title}</h2>
        </div>

      {itinerary.cities.length === 0 ? (
        <p className="workspace-panel__empty">
          Start by adding destinations and the day-by-day plan will appear here.
        </p>
      ) : (
        <div className="timeline-board">
          {itinerary.cities.map((city) => (
            <article className="timeline-city" key={city.id}>
              <div className="timeline-city__header">
                <h2>{city.name}</h2>
                <p>
                  {city.startDate} to {city.endDate}
                </p>
              </div>

              <div className="timeline-city__days">
                {city.days.map((day) => (
                  <section className="timeline-day" key={day.id}>
                    <h3>{day.date}</h3>

                    {day.items.length === 0 ? (
                      <p className="workspace-panel__empty">Nothing planned yet.</p>
                    ) : (
                      <ul className="timeline-day__items">
                        {getDayItemsWithKeys(day.id, day.items).map(({ item, key }) => (
                          <li key={key}>{item.title}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
      </div>
    </section>
  )
}

function getDayItemsWithKeys(
  dayId: string,
  items: Array<{ type: string; title: string; description?: string }>,
) {
  const counts = new Map<string, number>()

  return items.map((item) => {
    const baseKey = `${dayId}:${item.type}:${item.title}:${item.description ?? ''}`
    const occurrence = counts.get(baseKey) ?? 0

    counts.set(baseKey, occurrence + 1)

    return {
      item,
      key: `${baseKey}:${occurrence}`,
    }
  })
}

function getTotalDays(itinerary: TimelineBoardProps['itinerary']) {
  if (itinerary.cities.length === 0) {
    return 0
  }

  return itinerary.cities.reduce((total, city) => total + city.days.length, 0)
}
