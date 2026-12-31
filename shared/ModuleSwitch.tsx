import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronDown, Layers, LayoutGrid } from 'lucide-react'
import './switch.css'
export function ModuleSwitch() {
  const [items, set] = useState<{ id: string; name: string; base: string }[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v1/modules', { headers: { 'X-Pace': '1' }, signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.version === 1)
          set(data.modules.filter((item: { base: string }) => item.base !== location.pathname))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  return (
    <details
      className="module-switch"
      onKeyDown={(e) => {
        if (e.key === 'Escape') e.currentTarget.open = false
      }}
    >
      <summary>
        <Layers size={15} />
        切换学习模块
        <ChevronDown size={14} />
      </summary>
      <a href="/">
        <LayoutGrid size={14} />
        学习中心
      </a>
      {items.map((item) => (
        <a key={item.id} href={item.base}>
          <ArrowUpRight size={14} />
          {item.name}
        </a>
      ))}
    </details>
  )
}
