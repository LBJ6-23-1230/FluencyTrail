import { accountFetch } from '../../../shared/browser.ts'
import { useEffect, useRef } from 'react'
import { acceptsRoute, channel, summary, version } from '../shared/integration.ts'
import type { Boot } from '../shared/types.ts'
import { go } from './ui.tsx'

function send(origin: string, type: string, payload: unknown) {
  if (!origin || window.parent === window) return
  window.parent.postMessage({ channel, version, type, payload }, origin)
}

export function useHost(boot: Boot, url: string) {
  const { parentOrigin, hubUrl, state, today, lessons } = boot
  const enabled = !!parentOrigin && window.parent !== window
  const first = useRef(true)
  useEffect(() => {
    if (!enabled) return
    const data = summary(state, today, lessons)
    const controller = new AbortController()
    const receive = (e: MessageEvent) => {
      if (
        e.source !== window.parent ||
        e.origin !== parentOrigin ||
        !e.data ||
        e.data.channel !== channel ||
        e.data.version !== version
      )
        return
      const { type, payload } = e.data
      if (type === 'navigate' && acceptsRoute(payload?.route, lessons)) go(payload.route)
      if (type === 'summary.request') {
        // Other devices can have updated this profile since the iframe was opened.
        accountFetch('./api/v1/summary', {
          signal: controller.signal,
          headers: { 'X-Pace': '1', 'X-Offset': String(new Date().getTimezoneOffset()) },
        })
          .then(async (response) => {
            if (response.ok) send(parentOrigin, 'summary', await response.json())
          })
          .catch(() => {
            /* No stale success event. The host can retry after its timeout. */
          })
      }
    }
    window.addEventListener('message', receive)
    send(parentOrigin, first.current ? 'ready' : 'progress.updated', data)
    first.current = false
    return () => {
      controller.abort()
      window.removeEventListener('message', receive)
    }
  }, [enabled, parentOrigin, state, today, lessons])
  useEffect(() => {
    if (enabled && acceptsRoute(url, lessons)) send(parentOrigin, 'route.changed', { route: url })
  }, [enabled, parentOrigin, url, lessons])
  if (enabled) return () => send(parentOrigin, 'exit', {})
  if (hubUrl) return () => location.assign(hubUrl)
}
