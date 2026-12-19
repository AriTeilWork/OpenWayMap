import { useEffect, useState } from 'react'

const endpoints = {
  'api-ai': '/api/health',
  'ingestor-router': '/api/health/ingestor-router',
} as const

type Service = keyof typeof endpoints
type Status = 'Checking' | 'Online' | 'Offline' | 'Unknown'

async function check(service: Service, signal: AbortSignal): Promise<Status> {
  try {
    const response = await fetch(endpoints[service], { cache: 'no-store', signal })
    const body = await response.json()
    if (body?.service === service) {
      if (response.ok && body.status === 'UP') return 'Online'
      if (body.status === 'DOWN') return 'Offline'
    }
  } catch {
    // An unreachable gateway gives us no information about Spring Boot.
  }
  return service === 'api-ai' ? 'Offline' : 'Unknown'
}

function ServiceStatus({ name, status }: { name: Service; status: Status }) {
  return (
    <span className="service">
      {name}
      <span className="status" data-status={status}>{status}</span>
    </span>
  )
}

export function ServiceHealth() {
  const [results, setResults] = useState<Record<Service, Status>>({
    'api-ai': 'Checking',
    'ingestor-router': 'Checking',
  })
  const [checking, setChecking] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let timer: number

    async function refresh() {
      setChecking(true)
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])
      const [api, router] = await Promise.all([check('api-ai', signal), check('ingestor-router', signal)])
      if (controller.signal.aborted) return

      setResults({ 'api-ai': api, 'ingestor-router': router })
      setChecking(false)
      timer = window.setTimeout(refresh, 30_000)
    }

    void refresh()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [attempt])

  return (
    <section className="health" aria-label="Service health">
      <div className="services" aria-live="polite">
        <ServiceStatus name="api-ai" status={results['api-ai']} />
        <ServiceStatus name="ingestor-router" status={results['ingestor-router']} />
      </div>
      <button
        type="button"
        className="refresh"
        aria-label="Refresh service status"
        title="Refresh service status"
        disabled={checking}
        onClick={() => setAttempt((value) => value + 1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 5v6h-6M4 19v-6h6" />
          <path d="M4.6 9a8 8 0 0 1 13.1-2.7L20 9m-16 6 2.3 2.7A8 8 0 0 0 19.4 15" />
        </svg>
      </button>
    </section>
  )
}
