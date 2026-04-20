import type { WorkspaceShellProps } from './workspace-types'

export function ChatPanel({ tripId }: WorkspaceShellProps) {
  return (
    <aside className="workspace-panel" aria-label="Trip chat">
      <header className="workspace-panel__header">
        <p className="workspace-panel__eyebrow">AI copilot</p>
        <h2>Chat</h2>
      </header>

      <p className="workspace-panel__body">
        Trip scope: {tripId}
      </p>
      <p className="workspace-panel__body">
        The conversation panel is staged here for the next task without wiring backend chat yet.
      </p>
    </aside>
  )
}
