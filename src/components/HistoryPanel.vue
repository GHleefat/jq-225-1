<script setup lang="ts">
import { computed } from 'vue'
import { History, Trash2, Clock } from 'lucide-vue-next'
import type { HistoryItem } from '@/types'
import { cn } from '@/lib/utils'

const props = defineProps<{
  items: HistoryItem[]
}>()

const emit = defineEmits<{
  (e: 'select', item: HistoryItem): void
  (e: 'clear'): void
}>()

function formatTime(ts: number) {
  const d = new Date(ts)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function truncate(s: string, n = 40) {
  if (!s) return ''
  return s.length > n ? s.slice(0, n) + '…' : s
}

const sorted = computed(() => [...props.items].sort((a, b) => b.timestamp - a.timestamp))
</script>

<template>
  <div class="border-t border-white/5 pt-3 mt-3">
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
        <History class="w-3 h-3" />
        历史记录
        <span v-if="items.length" class="px-1.5 py-0.5 rounded bg-white/5 text-slate-500 text-[10px]">
          {{ items.length }}
        </span>
      </div>
      <button
        v-if="items.length"
        @click="emit('clear')"
        aria-label="清空历史"
        class="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
      >
        <Trash2 class="w-2.5 h-2.5" />
        清空
      </button>
    </div>

    <div v-if="!items.length" class="py-4 text-center text-[11px] text-slate-600">
      暂无历史记录
    </div>

    <div v-else class="max-h-44 overflow-y-auto space-y-1 pr-1 -mr-1">
      <button
        v-for="item in sorted"
        :key="item.id"
        @click="emit('select', item)"
        :class="cn(
          'w-full flex items-start gap-2 px-2 py-1.5 rounded-lg text-left',
          'hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/20 transition-colors',
        )"
      >
        <Clock class="w-3 h-3 text-slate-600 mt-0.5 flex-shrink-0" />
        <div class="flex-1 min-w-0">
          <div class="text-[11px] text-slate-300 font-mono truncate">{{ truncate(item.input, 44) }}</div>
          <div class="text-[10px] text-slate-600 mt-0.5">{{ formatTime(item.timestamp) }}</div>
        </div>
      </button>
    </div>
  </div>
</template>
