import { useEffect, useState } from 'react'
import { useScroll } from '@react-three/drei'
import { useConfig } from '../store.js'

/** An SVG ring gauge (Lighthouse-style) filled to `value`%. */
function Gauge({ value, label }) {
  const R = 52
  const C = 2 * Math.PI * R
  const offset = C * (1 - value / 100)
  return (
    <div className="gauge">
      <svg viewBox="0 0 120 120" className="gauge__svg">
        <circle className="gauge__track" cx="60" cy="60" r={R} />
        <circle
          className="gauge__fill"
          cx="60"
          cy="60"
          r={R}
          style={{ strokeDasharray: C, strokeDashoffset: offset }}
        />
      </svg>
      <div className="gauge__num">{value}</div>
      <div className="gauge__label">{label}</div>
    </div>
  )
}

/**
 * The scrolling narrative. Each <section> is one viewport tall and lines up with
 * a camera station in <Rig>. The hero CTA and the contact form both "ignite" the
 * car (headlight flare + forward lunge) via the shared store.
 */
export function ScrollContent() {
  const scroll = useScroll()
  const ignite = useConfig((s) => s.ignite)
  const setScrollEl = useConfig((s) => s.setScrollEl)
  const [sent, setSent] = useState(false)

  // Hand the scroll container to the store so the fixed nav can drive it.
  useEffect(() => {
    if (scroll?.el) setScrollEl(scroll.el)
  }, [scroll, setScrollEl])

  // Rev the engine and glide down to the contact station.
  const startEngine = () => {
    ignite()
    const el = scroll.el
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }

  const onSubmit = (e) => {
    e.preventDefault()
    ignite()
    setSent(true)
  }

  return (
    <div className="scroll-content">
      {/* 0 — HERO */}
      <section className="panel panel--left">
        <p className="panel__eyebrow">Immersive Web Studio</p>
        <h1 className="panel__hero">
          We build websites
          <br />
          that <em>perform.</em>
        </h1>
        <p className="panel__copy">
          High-performance, interactive digital experiences — engineered for
          speed, precision and innovation.
        </p>
        <button className="cta" onClick={startEngine}>
          <span className="cta__icon">▸</span> Start Engine
        </button>
      </section>

      {/* 1 — ENGINEERING */}
      <section className="panel panel--right">
        <span className="panel__index">01</span>
        <p className="panel__kicker">Web Development</p>
        <h2 className="panel__title">Engineered under the hood</h2>
        <p className="panel__copy">
          Robust, scalable architecture built to last. Clean code, modern
          frameworks and an engine tuned for whatever you throw at it.
        </p>
      </section>

      {/* 2 — EXPERIENCE */}
      <section className="panel panel--left">
        <span className="panel__index">02</span>
        <p className="panel__kicker">UI / UX Design</p>
        <h2 className="panel__title">Designed for the driver</h2>
        <p className="panel__copy">
          Intuitive, beautiful interfaces that put your users in control. Every
          interaction considered, every detail in its place.
        </p>
      </section>

      {/* 3 — PERFORMANCE */}
      <section className="panel panel--right">
        <span className="panel__index">03</span>
        <p className="panel__kicker">Performance &amp; SEO</p>
        <h2 className="panel__title">Built for speed</h2>
        <p className="panel__copy">
          0–60 in milliseconds. Optimised Core Web Vitals, top-tier Lighthouse
          scores and aerodynamic load times that keep you ahead.
        </p>
      </section>

      {/* 4 — TRACK RECORD / SPEC SHEET */}
      <section className="panel panel--left">
        <span className="panel__index">04</span>
        <p className="panel__kicker">Track Record</p>
        <h2 className="panel__title">Numbers that move</h2>
        <div className="gauges">
          <Gauge value={98} label="Performance" />
          <Gauge value={100} label="Accessibility" />
          <Gauge value={99} label="SEO" />
        </div>
        <div className="telemetry">
          <div className="tele">
            <span>Avg. load time</span>
            <strong>0.8s</strong>
          </div>
          <div className="tele">
            <span>Uptime</span>
            <strong>99.98%</strong>
          </div>
          <div className="tele">
            <span>Projects shipped</span>
            <strong>120+</strong>
          </div>
        </div>
      </section>

      {/* 5 — IGNITION / CONTACT */}
      <section className="panel panel--center">
        <p className="panel__kicker">Let's build</p>
        <h2 className="panel__title">Ready to accelerate?</h2>
        <p className="panel__copy panel__copy--center">
          Let's put your brand in the fast lane. Tell us where you want to go and
          we'll engineer the experience that gets you there.
        </p>

        {sent ? (
          <p className="contact-ok">▸ Transmission received — we'll be in touch.</p>
        ) : (
          <form className="contact-form" onSubmit={onSubmit}>
            <input required type="text" placeholder="Name" />
            <input required type="email" placeholder="Email" />
            <button className="cta cta--lg" type="submit">
              <span className="cta__icon">▸</span> Start Your Project
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
