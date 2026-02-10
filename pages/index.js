import { useState, useEffect } from 'react'
import Head from 'next/head'

export default function Home() {
  const [deviceInfo, setDeviceInfo] = useState({})
  const [touchEvents, setTouchEvents] = useState([])
  const [lastTouch, setLastTouch] = useState(null)

  useEffect(() => {
    const info = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      touchSupport: 'ontouchstart' in window,
      maxTouchPoints: navigator.maxTouchPoints || 0,
      orientation: window.screen.orientation?.type || 'unknown',
      isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    }
    setDeviceInfo(info)

    const handleResize = () => {
      setDeviceInfo(prev => ({
        ...prev,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        orientation: window.screen.orientation?.type || 'unknown'
      }))
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('orientationchange', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('orientationchange', handleResize)
    }
  }, [])

  const logEvent = (type, data) => {
    const timestamp = new Date().toLocaleTimeString()
    const entry = {
      id: Date.now() + Math.random(),
      timestamp,
      type,
      data
    }
    setTouchEvents(prev => [entry, ...prev].slice(0, 50))
  }

  const handleTouchStart = (e) => {
    const touch = e.touches[0]
    const rect = e.currentTarget.getBoundingClientRect()
    const data = {
      x: Math.round(touch.clientX - rect.left),
      y: Math.round(touch.clientY - rect.top),
      screenX: touch.screenX,
      screenY: touch.screenY,
      force: touch.force || 'N/A',
      radiusX: touch.radiusX || 'N/A',
      radiusY: touch.radiusY || 'N/A',
      touches: e.touches.length
    }
    setLastTouch(data)
    logEvent('Touch Start', data)
  }

  const handleTouchMove = (e) => {
    const touch = e.touches[0]
    const rect = e.currentTarget.getBoundingClientRect()
    const data = {
      x: Math.round(touch.clientX - rect.left),
      y: Math.round(touch.clientY - rect.top),
      touches: e.touches.length
    }
    setLastTouch(data)
    logEvent('Touch Move', data)
  }

  const handleTouchEnd = (e) => {
    logEvent('Touch End', { touches: e.touches.length })
  }

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const data = {
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
      screenX: e.screenX,
      screenY: e.screenY,
      button: e.button
    }
    logEvent('Click', data)
  }

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const data = {
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top)
    }
    setLastTouch(data)
  }

  const clearLog = () => {
    setTouchEvents([])
    setLastTouch(null)
  }

  return (
    <>
      <Head>
        <title>Mobile Arena Targeting Test</title>
        <meta name="description" content="Test mobile touch targeting and interaction" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      </Head>

      <div className="container">
        <div className="header">
          <h1>Mobile Arena Targeting</h1>
          <p>Test touch and click interactions on mobile devices</p>
        </div>

        <div className="info-card">
          <h2>Device Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <label>Device Type</label>
              <div className="value">{deviceInfo.isMobile ? 'Mobile' : 'Desktop'}</div>
            </div>
            <div className="info-item">
              <label>Touch Support</label>
              <div className="value">{deviceInfo.touchSupport ? 'Yes' : 'No'}</div>
            </div>
            <div className="info-item">
              <label>Max Touch Points</label>
              <div className="value">{deviceInfo.maxTouchPoints}</div>
            </div>
            <div className="info-item">
              <label>Screen Size</label>
              <div className="value">{deviceInfo.screenWidth} × {deviceInfo.screenHeight}</div>
            </div>
            <div className="info-item">
              <label>Window Size</label>
              <div className="value">{deviceInfo.windowWidth} × {deviceInfo.windowHeight}</div>
            </div>
            <div className="info-item">
              <label>Pixel Ratio</label>
              <div className="value">{deviceInfo.devicePixelRatio}</div>
            </div>
            <div className="info-item">
              <label>Orientation</label>
              <div className="value">{deviceInfo.orientation}</div>
            </div>
            <div className="info-item">
              <label>Platform</label>
              <div className="value">{deviceInfo.platform}</div>
            </div>
          </div>
        </div>

        <div className="target-area">
          <h2>Touch Target Zone</h2>
          <div
            className="touch-zone"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onClick={handleClick}
            onMouseMove={handleMouseMove}
          >
            <p>Touch or click here to test targeting</p>
            {lastTouch && (
              <div style={{ color: '#764ba2', fontSize: '0.95rem', marginTop: '10px' }}>
                <div>Last Position: X: {lastTouch.x}, Y: {lastTouch.y}</div>
                {lastTouch.force && <div>Force: {lastTouch.force}</div>}
              </div>
            )}
          </div>
        </div>

        <div className="event-log">
          <h2>Event Log</h2>
          <div className="log-entries">
            {touchEvents.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#888', padding: '20px' }}>
                No events logged yet. Try interacting with the touch zone above.
              </div>
            ) : (
              touchEvents.map(event => (
                <div key={event.id} className="log-entry">
                  <div className="timestamp">{event.timestamp}</div>
                  <div className="details">
                    <strong>{event.type}</strong>
                    {event.data && (
                      <div style={{ marginTop: '5px', fontSize: '0.85rem' }}>
                        {Object.entries(event.data).map(([key, value]) => (
                          <div key={key}>
                            {key}: {typeof value === 'number' ? value.toFixed(2) : value}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          {touchEvents.length > 0 && (
            <button className="clear-btn" onClick={clearLog}>
              Clear Log
            </button>
          )}
        </div>
      </div>
    </>
  )
}
