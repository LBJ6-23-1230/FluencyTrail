const current = fetch('/api/v1/session', {headers:{'X-Pace':'1'}}).then(r=>r.json())
document.querySelector('form').addEventListener('submit', async (event) => {
  event.preventDefault()
  try {
    const form = event.currentTarget
    const r = await fetch('./record', {
      method: 'POST',
      headers: {
        'X-Pace': '1',
        'X-Account': (await current).user.id,
        'X-Minutes': new FormData(form).get('minutes'),
        'X-Offset': String(new Date().getTimezoneOffset()),
      },
    })
    if (!r.ok) throw Error()
    location.assign('/')
  } catch {
    document.querySelector('[role=alert]').textContent = '保存失败，请返回中心检查登录状态。'
  }
})
