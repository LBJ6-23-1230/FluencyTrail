/**
 * Pace TOEFL v1 browser bridge. Host this file alongside your own application.
 * Watch ready/progress.updated/summary, route.changed and exit via onEvent.
 * The bridge never needs a server API token.
 */
const channel = 'pace.toefl'
const version = 1
const routePattern =
  /^(?:home|plan|baseline|library(?:\/(?:listening|reading|writing|speaking))?|coach|errors|cards(?:\/study)?|report(?:\/history)?|settings|practice\/[a-zA-Z0-9_-]{1,100})$/
const validRoute = (route) => typeof route === 'string' && routePattern.test(route)
const count = (value) => Number.isSafeInteger(value) && value >= 0
const object = (value) => !!value && typeof value === 'object' && !Array.isArray(value)

// Do not accept malformed events from other apps that share the frame's origin.
function validSummary(value) {
  return (
    object(value) &&
    count(value.revision) &&
    typeof value.day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.day) &&
    object(value.goal) &&
    Number.isFinite(value.goal.band) &&
    value.goal.band >= 1 &&
    value.goal.band <= 6 &&
    Number.isInteger(value.goal.band * 2) &&
    count(value.goal.minutes) &&
    ['iBT'].includes(value.goal.track) &&
    object(value.today) &&
    count(value.today.seconds) &&
    count(value.today.completed) &&
    count(value.today.total) &&
    object(value.due) &&
    count(value.due.words) &&
    count(value.due.errors) &&
    count(value.streak) &&
    Array.isArray(value.tasks) &&
    value.tasks.every(
      (t) =>
        object(t) &&
        typeof t.title === 'string' &&
        validRoute(t.route) &&
        count(t.minutes) &&
        typeof t.done === 'boolean',
    ) &&
    Array.isArray(value.skills) &&
    value.skills.every(
      (s) =>
        object(s) &&
        typeof s.id === 'string' &&
        typeof s.name === 'string' &&
        count(s.attempts) &&
        (s.accuracy === null || (Number.isFinite(s.accuracy) && s.accuracy >= 0 && s.accuracy <= 100)),
    )
  )
}

export function createPaceBridge({ iframe, baseUrl, onEvent }) {
  if (!(iframe instanceof HTMLIFrameElement) || typeof onEvent !== 'function') {
    throw new TypeError('需要 iframe 和 onEvent 回调')
  }
  const base = new URL(baseUrl, window.location.href)
  if (
    !['http:', 'https:'].includes(base.protocol) ||
    base.username ||
    base.password ||
    base.search ||
    base.hash
  ) {
    throw new TypeError('请使用不含凭据、参数或片段的模块地址')
  }
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  let disposed = false
  let ready = false
  let pendingRoute = ''
  let pendingSummary = false

  function active() {
    if (disposed) throw new Error('连接已释放，请重新创建桥接实例')
  }
  function post(type, payload) {
    active()
    if (!iframe.contentWindow) throw new Error('请先将 iframe 挂载到文档')
    iframe.contentWindow.postMessage({ channel, version, type, payload }, base.origin)
  }
  function receive(event) {
    if (
      disposed ||
      !iframe.contentWindow ||
      event.source !== iframe.contentWindow ||
      event.origin !== base.origin
    )
      return
    const message = event.data
    if (
      !object(message) ||
      message.channel !== channel ||
      message.version !== version ||
      !object(message.payload)
    )
      return
    const { type, payload } = message
    switch (type) {
      case 'ready':
      case 'summary':
      case 'progress.updated':
        if (!validSummary(payload)) return
        if (type === 'ready') {
          ready = true
          if (pendingRoute) post('navigate', { route: pendingRoute })
          if (pendingSummary) post('summary.request', {})
          pendingRoute = ''
          pendingSummary = false
        }
        break
      case 'route.changed':
        if (!validRoute(payload.route)) return
        break
      case 'exit':
        break
      default:
        return
    }
    onEvent({ channel, version, type, payload })
  }
  window.addEventListener('message', receive)

  function navigate(route) {
    active()
    if (!validRoute(route)) throw new TypeError('无效的托福模块路由')
    if (ready) post('navigate', { route })
    else pendingRoute = route
  }
  return {
    open(route = 'home') {
      active()
      if (!validRoute(route)) throw new TypeError('无效的托福模块路由')
      if (ready) return navigate(route)
      pendingRoute = ''
      const src = new URL(base)
      src.hash = '/' + route
      iframe.src = src.href
    },
    navigate,
    requestSummary() {
      active()
      if (ready) post('summary.request', {})
      else pendingSummary = true
    },
    destroy() {
      disposed = true
      window.removeEventListener('message', receive)
    },
  }
}
