type TripSetupPanelProps = {
  tripId: string
  destinationSummary?: string
  endsOn?: string | null
  startsOn?: string | null
  title?: string
}

export function TripSetupPanel({
  tripId,
  destinationSummary,
  endsOn,
  startsOn,
  title,
}: TripSetupPanelProps) {
  return (
    <section className="studio-brief" aria-label="Trip setup">
      <header className="studio-brief__header">
        <p className="studio-brief__eyebrow">Trip brief</p>
        <h2>{title ?? 'Untitled trip'}</h2>
      </header>

      <p className="studio-brief__summary">
        {destinationSummary || 'Pick the mood, pacing, and luxury level for this trip.'}
      </p>

      <dl className="studio-brief__facts">
        <div>
          <dt>Trip ID</dt>
          <dd>{tripId}</dd>
        </div>
        <div>
          <dt>Dates</dt>
          <dd>
            {startsOn ?? 'TBD'} to {endsOn ?? 'TBD'}
          </dd>
        </div>
      </dl>

      <div className="studio-brief__tiers">
        <p className="studio-brief__eyebrow">Luxury tiers</p>
        <ul>
          <li>Budget-friendly with strong value stays and local gems.</li>
          <li>Boutique and premium with character-rich hotels.</li>
          <li>Ultra-luxury for top-tier hotels and elevated logistics.</li>
        </ul>
      </div>
    </section>
  )
}
