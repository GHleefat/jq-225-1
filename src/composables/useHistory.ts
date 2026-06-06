import { ref, watch } from 'vue'
import { loadHistory, saveHistory, clearHistory as clearStorage, generateId } from '@/utils/storage'
import type { HistoryItem, ConvertPayload } from '@/types'

const cache = new Map<string, ReturnType<typeof createHistoryStore>>()

function createHistoryStore(toolId: string) {
  const items = ref<HistoryItem[]>(loadHistory(toolId))

  watch(
    items,
    (val) => {
      saveHistory(toolId, val)
    },
    { deep: true },
  )

  function push(payload: ConvertPayload) {
    if (!payload.input || !payload.output) return
    const exists = items.value.find(
      (i) => i.input === payload.input && i.output === payload.output,
    )
    if (exists) return
    items.value.unshift({
      id: generateId(),
      input: payload.input,
      output: payload.output,
      timestamp: Date.now(),
    })
    if (items.value.length > 20) {
      items.value = items.value.slice(0, 20)
    }
  }

  function remove(id: string) {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear() {
    items.value = []
    clearStorage(toolId)
  }

  return { items, push, remove, clear }
}

export function useHistory(toolId: string) {
  if (!cache.has(toolId)) {
    cache.set(toolId, createHistoryStore(toolId))
  }
  return cache.get(toolId)!
}
