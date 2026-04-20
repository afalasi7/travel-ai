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
    <aside className="workspace-panel" aria-label="Trip setup">
      <header className="workspace-panel__header">
        <p className="workspace-panel__eyebrow">Trip setup</p>
        <h2>Trip setup</h2>
      </header>

      {title ? <p className="workspace-panel__body">Trip: {title}</p> : null}
      <p className="workspace-panel__body">
        Trip ID: {tripId}
      </p>
      {destinationSummary ? (
        <p className="workspace-panel__body">Destinations: {destinationSummary}</p>
      ) : null}
      {startsOn || endsOn ? (
        <p className="workspace-panel__body">
          Dates: {startsOn ?? 'TBD'} to {endsOn ?? 'TBD'}
        </p>
      ) : null}
      <p className="workspace-panel__body">
        Destination details, dates, and traveler preferences will land here next.
      </p>
    </aside>
  )
}
