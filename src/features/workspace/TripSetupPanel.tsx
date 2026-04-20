import type { WorkspaceShellProps } from './workspace-types'

export function TripSetupPanel({ tripId }: WorkspaceShellProps) {
  return (
    <aside className="workspace-panel" aria-label="Trip setup">
      <header className="workspace-panel__header">
        <p className="workspace-panel__eyebrow">Trip setup</p>
        <h2>Trip setup</h2>
      </header>

      <p className="workspace-panel__body">
        Trip ID: {tripId}
      </p>
      <p className="workspace-panel__body">
        Destination details, dates, and traveler preferences will land here next.
      </p>
    </aside>
  )
}
