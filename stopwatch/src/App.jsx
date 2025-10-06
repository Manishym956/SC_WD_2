import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

function formatTime(totalMs) {
  const ms = Math.floor(totalMs % 1000)
  const totalSeconds = Math.floor(totalMs / 1000)
  const seconds = totalSeconds % 60
  const minutes = Math.floor(totalSeconds / 60) % 60
  const hours = Math.floor(totalSeconds / 3600)

  const two = (n) => String(n).padStart(2, '0')
  const three = (n) => String(n).padStart(3, '0')

  return hours > 0
    ? `${two(hours)}:${two(minutes)}:${two(seconds)}.${three(ms)}`
    : `${two(minutes)}:${two(seconds)}.${three(ms)}`
}

function useStopwatch() {
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [laps, setLaps] = useState([])

  const startTimestampRef = useRef(0)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!isRunning) return

    startTimestampRef.current = Date.now() - elapsedMs
    intervalRef.current = setInterval(() => {
      setElapsedMs(Date.now() - startTimestampRef.current)
    }, 10)

    return () => {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [isRunning])

  function start() {
    if (isRunning) return
    setIsRunning(true)
  }

  function pause() {
    if (!isRunning) return
    setIsRunning(false)
  }

  function reset() {
    setIsRunning(false)
    setElapsedMs(0)
    setLaps([])
  }

  function lap() {
    if (!isRunning && elapsedMs === 0) return
    setLaps((prev) => [elapsedMs, ...prev])
  }

  const fastestLapIdx = useMemo(() => {
    if (laps.length === 0) return -1
    let min = Infinity
    let idx = -1
    laps.forEach((t, i) => {
      if (t < min) {
        min = t
        idx = i
      }
    })
    return idx
  }, [laps])

  return { isRunning, elapsedMs, laps, start, pause, reset, lap, fastestLapIdx }
}

function App() {
  const { isRunning, elapsedMs, laps, start, pause, reset, lap, fastestLapIdx } = useStopwatch()

  return (
    <div className="container">
      <div className="header">
        <div className="title">Stopwatch</div>
        <div className="subtitle">Track time and laps precisely</div>
      </div>

      <div className="timer" aria-live="polite">{formatTime(elapsedMs)}</div>

      <div className="controls">
        {!isRunning ? (
          <button className="btn primary" onClick={start} aria-label="Start">
            Start
          </button>
        ) : (
          <button className="btn warning" onClick={pause} aria-label="Pause">
            Pause
          </button>
        )}
        <button className="btn" onClick={reset} aria-label="Reset" disabled={elapsedMs === 0 && laps.length === 0}>
          Reset
        </button>
        <button className="btn success" onClick={lap} aria-label="Lap" disabled={!isRunning && elapsedMs === 0}>
          Lap
        </button>
      </div>

      <div className="laps">
        <div className="laps-header">
          <span>#</span>
          <span>Lap Time</span>
          <span>Total</span>
        </div>
        {laps.length === 0 ? (
          <div className="laps-empty">No laps yet</div>
        ) : (
          <ul>
            {laps.map((lapEndTime, index) => {
              const absoluteIndex = laps.length - index
              const previousLapTime = laps[index + 1] ?? 0
              const lapTime = lapEndTime - previousLapTime
              const isFastest = index === fastestLapIdx
              return (
                <li key={lapEndTime} className={isFastest ? 'lap fastest' : 'lap'}>
                  <span className="muted">{absoluteIndex}</span>
                  <span>{formatTime(lapTime)}</span>
                  <span className="muted">{formatTime(lapEndTime)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <footer className="footer">
        <span>Built with React</span>
      </footer>
    </div>
  )
}

export default App
