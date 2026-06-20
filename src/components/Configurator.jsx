import { useConfig, PAINTS, RIMS, ACCENTS } from '../store.js'

/** A row of colour swatches bound to a store value/setter. */
function Swatches({ options, current, onPick }) {
  return (
    <div className="swatches">
      {options.map((o) => (
        <button
          key={o.value}
          className={`swatch ${current === o.value ? 'swatch--active' : ''}`}
          style={{ background: o.value }}
          title={o.name}
          aria-label={o.name}
          onClick={() => onPick(o.value)}
        />
      ))}
    </div>
  )
}

/**
 * The live configurator — the hero proof-of-skill. Every control writes to the
 * shared store, and the car in the WebGL scene repaints on the next frame.
 * Slides in from the right when the nav "Configurator" item is toggled.
 */
export function Configurator() {
  const {
    paint, rim, accent, finish, model, panelOpen,
    setPaint, setRim, setAccent, setFinish, setModel, setPanel,
  } = useConfig()

  return (
    <aside className={`config ${panelOpen ? 'config--open' : ''}`}>
      <div className="config__head">
        <span>Configurator</span>
        <button className="config__close" onClick={() => setPanel(false)} aria-label="Close">
          ✕
        </button>
      </div>

      <div className="config__group">
        <span className="config__label">Model</span>
        <div className="config__finish">
          <button
            className={`finish-btn ${model === 'concept' ? 'finish-btn--active' : ''}`}
            onClick={() => setModel('concept')}
          >
            Hypercar
          </button>
          <button
            className={`finish-btn ${model === 'toycar' ? 'finish-btn--active' : ''}`}
            onClick={() => setModel('toycar')}
          >
            Classic · glTF
          </button>
        </div>
      </div>

      <div className="config__group">
        <span className="config__label">Paint</span>
        <Swatches options={PAINTS} current={paint} onPick={setPaint} />
      </div>

      <div className="config__group">
        <span className="config__label">Wheels</span>
        <Swatches options={RIMS} current={rim} onPick={setRim} />
      </div>

      <div className="config__group">
        <span className="config__label">Accent</span>
        <Swatches options={ACCENTS} current={accent} onPick={setAccent} />
      </div>

      <div className="config__group">
        <span className="config__label">Finish</span>
        <div className="config__finish">
          <button
            className={`finish-btn ${finish === 'gloss' ? 'finish-btn--active' : ''}`}
            onClick={() => setFinish('gloss')}
          >
            Gloss
          </button>
          <button
            className={`finish-btn ${finish === 'matte' ? 'finish-btn--active' : ''}`}
            onClick={() => setFinish('matte')}
          >
            Matte
          </button>
        </div>
      </div>

      <p className="config__note">Live preview · rendered in real time</p>
    </aside>
  )
}
