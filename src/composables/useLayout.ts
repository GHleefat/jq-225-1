import { ref, watch } from 'vue'
import { tools } from '@/tools'
import { loadLayout, saveLayout } from '@/utils/storage'
import type { LayoutState } from '@/types'

const defaultOrder = tools.filter((t) => t.defaultVisible).map((t) => t.id)
const initial = loadLayout(defaultOrder)

const order = ref<string[]>(initial.order)
const hidden = ref<string[]>(initial.hidden)
const collapsed = ref<string[]>(initial.collapsed)

watch(
  [order, hidden, collapsed],
  () => {
    const state: LayoutState = {
      order: order.value,
      hidden: hidden.value,
      collapsed: collapsed.value,
      version: 1,
    }
    saveLayout(state)
  },
  { deep: true },
)

export function useLayout() {
  function toggleHidden(id: string) {
    const idx = hidden.value.indexOf(id)
    if (idx === -1) {
      hidden.value.push(id)
    } else {
      hidden.value.splice(idx, 1)
    }
  }

  function toggleCollapsed(id: string) {
    const idx = collapsed.value.indexOf(id)
    if (idx === -1) {
      collapsed.value.push(id)
    } else {
      collapsed.value.splice(idx, 1)
    }
  }

  function collapseAll() {
    collapsed.value = order.value.filter((id) => !hidden.value.includes(id))
  }

  function expandAll() {
    collapsed.value = []
  }

  function showAll() {
    hidden.value = []
  }

  function resetLayout() {
    order.value = [...defaultOrder]
    hidden.value = []
    collapsed.value = []
  }

  function isHidden(id: string) {
    return hidden.value.includes(id)
  }

  function isCollapsed(id: string) {
    return collapsed.value.includes(id)
  }

  return {
    order,
    hidden,
    collapsed,
    toggleHidden,
    toggleCollapsed,
    collapseAll,
    expandAll,
    showAll,
    resetLayout,
    isHidden,
    isCollapsed,
  }
}
