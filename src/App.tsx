import { useEffect, useRef, useState } from 'react'
import './App.css'
import cheetahOpenEyesVideo from './assets/cheetah_open_eyes.webm'
// import cheetahBlinkVideo from './assets/cheetah_blink2.webm'
import cheetahBlinkVideo from './assets/cheetah_blink_twice.mp4'
import cheetahFirstBlinkFrame from './assets/frame_000.jpg'

const FIRST_BLINK_DELAY_MS = 7000
const MIN_BLINK_PAUSE_MS = 7000
const MAX_BLINK_PAUSE_MS = 15000

const randomBlinkDelay = () =>
  Math.floor(Math.random() * (MAX_BLINK_PAUSE_MS - MIN_BLINK_PAUSE_MS + 1)) +
  MIN_BLINK_PAUSE_MS

const getInitialReducedMotion = () => {
  if (typeof window === 'undefined') {
    return false
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const getInitialPageVisibility = () => {
  if (typeof document === 'undefined') {
    return true
  }

  return !document.hidden
}

function App() {
  const [hasIntroEnded, setHasIntroEnded] = useState(false)
  const [isBlinkReady, setIsBlinkReady] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(getInitialReducedMotion)
  const [isPageVisible, setIsPageVisible] = useState(getInitialPageVisibility)
  const [hasMediaError, setHasMediaError] = useState(false)

  const blinkTimeoutRef = useRef<number | undefined>(undefined)
  const introVideoRef = useRef<HTMLVideoElement | null>(null)
  const blinkVideoRef = useRef<HTMLVideoElement | null>(null)

  const showBlinkScene =
    !prefersReducedMotion && !hasMediaError && hasIntroEnded && isBlinkReady && isPageVisible

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches)
    }

    mediaQuery.addEventListener('change', handleMotionPreferenceChange)

    return () => {
      mediaQuery.removeEventListener('change', handleMotionPreferenceChange)
    }
  }, [])

  useEffect(() => {
    if (typeof document === 'undefined') {
      return
    }

    const handleVisibilityChange = () => {
      const visible = !document.hidden
      setIsPageVisible(visible)

      if (!visible && blinkTimeoutRef.current !== undefined) {
        window.clearTimeout(blinkTimeoutRef.current)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  useEffect(() => {
    if (prefersReducedMotion || hasMediaError) {
      introVideoRef.current?.pause()
      blinkVideoRef.current?.pause()
      return
    }

    if (!isPageVisible) {
      introVideoRef.current?.pause()
      blinkVideoRef.current?.pause()
      return
    }

    if (!hasIntroEnded) {
      const playPromise = introVideoRef.current?.play()
      if (playPromise) {
        playPromise.catch(() => {
          setHasMediaError(true)
        })
      }
    }
  }, [hasIntroEnded, hasMediaError, isPageVisible, prefersReducedMotion])

  useEffect(() => {
    if (!showBlinkScene) {
      return
    }

    const scheduleBlink = (delayMs: number) => {
      blinkTimeoutRef.current = window.setTimeout(() => {
        if (document.hidden) {
          return
        }

        const blinkVideo = blinkVideoRef.current
        if (!blinkVideo) {
          return
        }

        blinkVideo.currentTime = 0
        const playPromise = blinkVideo.play()

        if (playPromise) {
          playPromise.catch(() => {
            blinkVideo.pause()
            blinkVideo.currentTime = 0
            scheduleBlink(randomBlinkDelay())
          })
        }
      }, delayMs)
    }

    const handleBlinkEnd = () => {
      const blinkVideo = blinkVideoRef.current
      if (blinkVideo) {
        blinkVideo.pause()
        blinkVideo.currentTime = 0
      }
      scheduleBlink(randomBlinkDelay())
    }

    const blinkVideo = blinkVideoRef.current
    blinkVideo?.addEventListener('ended', handleBlinkEnd)
    scheduleBlink(FIRST_BLINK_DELAY_MS)

    return () => {
      blinkVideo?.removeEventListener('ended', handleBlinkEnd)
      if (blinkTimeoutRef.current !== undefined) {
        window.clearTimeout(blinkTimeoutRef.current)
      }
    }
  }, [showBlinkScene])

  useEffect(() => {
    return () => {
      if (blinkTimeoutRef.current !== undefined) {
        window.clearTimeout(blinkTimeoutRef.current)
      }
    }
  }, [])

  const handleBlinkVideoLoadedData = () => {
    const blinkVideo = blinkVideoRef.current
    if (!blinkVideo) {
      return
    }

    blinkVideo.pause()
    blinkVideo.currentTime = 0
    setIsBlinkReady(true)
  }

  if (prefersReducedMotion || hasMediaError) {
    return (
      <main className="landing-page">
        <img className="landing-media landing-layer" src={cheetahFirstBlinkFrame} alt="Cheetah portrait" />
      </main>
    )
  }

  return (
    <main className="landing-page">
      <video
        className="landing-media landing-layer blink-layer"
        ref={blinkVideoRef}
        muted
        playsInline
        preload="metadata"
        poster={cheetahFirstBlinkFrame}
        onLoadedData={handleBlinkVideoLoadedData}
        onError={() => setHasMediaError(true)}
      >
        <source src={cheetahBlinkVideo} type="video/webm" />
      </video>

      <video
        className={`landing-media landing-layer video-layer ${hasIntroEnded ? 'hidden' : ''}`}
        ref={introVideoRef}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={() => setHasIntroEnded(true)}
        onError={() => setHasMediaError(true)}
      >
        <source src={cheetahOpenEyesVideo} type="video/webm" />
      </video>
    </main>
  )
}

export default App
