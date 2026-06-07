import { useState, useEffect, useCallback } from 'react'

export function useFetch<T>(
  fetchFn: () => Promise<T>,
  dependencies: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetch = useCallback(async () => {
    let cancelled = false

    try {
      setLoading(true)
      setError(null)
      const result = await fetchFn()
      if (!cancelled) {
        setData(result)
      }
    } catch (err) {
      if (!cancelled) {
        setError(err instanceof Error ? err : new Error('Unknown error'))
      }
    } finally {
      if (!cancelled) {
        setLoading(false)
      }
    }

    return () => {
      cancelled = true
    }
  }, [fetchFn])

  useEffect(() => {
    const cleanup = fetch()
    return () => {
      cleanup.then(fn => fn?.())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies)

  return { data, loading, error, refetch: fetch }
}
