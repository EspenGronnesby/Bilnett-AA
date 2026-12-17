import { Component, Suspense, type ReactNode } from 'react'

/** Keep playback available if a panel cannot be downloaded, e.g. after an update. */
export class DeferredPanel extends Component<{ children: ReactNode; onClose: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }

  render() {
    const fallback = (
      <div className="scrim">
        <div className="sheet" role="dialog" aria-label="Åpner panel">
          <p role="status">{this.state.failed ? 'Kunne ikke åpne panelet. Sjekk nettet og last siden på nytt.' : 'Laster …'}</p>
          <button className="text-button" onClick={this.props.onClose}>Lukk</button>
          {this.state.failed && <button className="text-button" onClick={() => location.reload()}>Last på nytt</button>}
        </div>
      </div>
    )
    return this.state.failed ? fallback : <Suspense fallback={fallback}>{this.props.children}</Suspense>
  }
}
