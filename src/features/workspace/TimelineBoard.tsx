import type { TimelineBoardProps } from './workspace-types'

export function TimelineBoard({ itinerary }: TimelineBoardProps) {
  return (
    <section className="workspace-panel workspace-panel--timeline" aria-label="Trip timeline">
      <header className="workspace-panel__header">
        <p className="workspace-panel__eyebrow">Timeline</p>
        <h1>{itinerary.title}</h1>
      </header>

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
