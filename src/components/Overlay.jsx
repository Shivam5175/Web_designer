import { useConfig } from '../store.js'

/**
 * Persistent chrome — the bits of HUD that stay fixed while the scroll panels
 * (ScrollContent) travel past. Lives outside the Canvas so it never scrolls.
 */
export function Overlay() {
  const togglePanel = useConfig((s) => s.togglePanel)
  const scrollTo = useConfig((s) => s.scrollToFraction)
  const activeNav = useConfig((s) => s.activeNav)
  const panelOpen = useConfig((s) => s.panelOpen)

  // The journey has 6 stations (offset 0–1). Map nav items to their fractions.
  return (
    <div className="chrome">
      <header className="nav">
        <button className="brand" onClick={() => scrollTo(0)}>
          VELOCITY<span className="brand__dot">°</span>
        </button>
        <nav className="nav__links">
          <button
            type="button"
            className={activeNav === 'showroom' ? 'is-active' : ''}
            onClick={() => scrollTo(0)}
          >
            Showroom
          </button>
          <button
            type="button"
            className={activeNav === 'services' ? 'is-active' : ''}
            onClick={() => scrollTo(0.2)}
          >
            Services
          </button>
          <button
            type="button"
            className={panelOpen ? 'is-active' : ''}
            onClick={togglePanel}
          >
            Configurator
          </button>
          <button
            type="button"
            className={activeNav === 'contact' ? 'is-active' : ''}
            onClick={() => scrollTo(1)}
          >
            Contact
          </button>
        </nav>
      </header>

      <footer className="hud">
        <div className="hud__item">
          <span className="hud__label">EXPLORE</span>
          <span className="hud__value">
            SCROLL <span className="hud__chev">▾</span>
          </span>
        </div>
        <div className="hud__item hud__item--right">
          <span className="hud__label">STATUS</span>
          <span className="hud__value">
            <span className="hud__pulse" /> SYSTEMS ONLINE
          </span>
        </div>
      </footer>

      {/* vertical scroll-progress rail (driven by the --scroll CSS var) */}
      <div className="rail" aria-hidden="true">
        <span className="rail__cap">01</span>
        <div className="rail__track">
          <div className="rail__fill" />
          <div className="rail__dot" />
        </div>
        <span className="rail__cap">06</span>
      </div>

      {/* corner HUD brackets */}
      <div className="frame" aria-hidden="true">
        <span className="frame__c frame__c--tl" />
        <span className="frame__c frame__c--tr" />
        <span className="frame__c frame__c--bl" />
        <span className="frame__c frame__c--br" />
      </div>
    </div>
  )
}
