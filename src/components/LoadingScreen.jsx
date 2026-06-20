import { useProgress } from '@react-three/drei'

/**
 * A branded loading screen (a fuel/charge gauge filling up) that fades out once
 * the scene's assets are ready. `useProgress` reads R3F's global loader store,
 * so it works fine here outside the Canvas.
 */
export function LoadingScreen() {
  const { active, progress } = useProgress()

  return (
    <div className={`loader ${active ? '' : 'loader--hidden'}`}>
      <div className="loader__brand">VELOCITY°</div>
      <div className="loader__track">
        <div className="loader__fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="loader__pct">{Math.floor(progress)}% — WARMING UP ENGINE</div>
    </div>
  )
}
