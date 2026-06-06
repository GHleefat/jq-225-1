import type { LayoutState, HistoryItem } from '@/types'

const LAYOUT_KEY = 'devtools_layout'
const HISTORY_PREFIX = 'devtools_history_'
const MAX_HISTORY = 20

export function loadLayout(defaultOrder: string[]): LayoutState {
  try {
    const raw = localStorage.getItem(LAYOUT_KEY)
    if (!raw) {
      return { order: defaultOrder, hidden: [], collapsed: [], version: 1 }
    }
    const parsed = JSON.parse(raw) as LayoutState
    const mergedOrder = Array.from(new Set([...(parsed.order || []), ...defaultOrder]))
    return {
      order: mergedOrder,
      hidden: parsed.hidden || [],
      collapsed: parsed.collapsed || [],
      version: parsed.version || 1,
    }
  } catch {
    return { order: defaultOrder, hidden: [], collapsed: [], version: 1 }
  }
}

export function saveLayout(state: LayoutState): void {
  try {
    localStorage.setItem(LAYOUT_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

export function loadHistory(toolId: string): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_PREFIX + toolId)
    if (!raw) return []
    return JSON.parse(raw) as HistoryItem[]
  } catch {
    return []
  }
}

export function saveHistory(toolId: string, items: HistoryItem[]): void {
  try {
    const trimmed = items.slice(0, MAX_HISTORY)
    localStorage.setItem(HISTORY_PREFIX + toolId, JSON.stringify(trimmed))
  } catch {
    // ignore
  }
}

export function clearHistory(toolId: string): void {
  try {
    localStorage.removeItem(HISTORY_PREFIX + toolId)
  } catch {
    // ignore
  }
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}
