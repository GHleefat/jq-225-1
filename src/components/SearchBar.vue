<script setup lang="ts">
import { Search, X } from 'lucide-vue-next'
import { SEARCH_PLACEHOLDER } from '@/utils/constants'
import { cn } from '@/lib/utils'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

function clear() {
  emit('update:modelValue', '')
}
</script>

<template>
  <div class="relative w-full max-w-2xl group">
    <div
      class="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500/30 via-cyan-400/20 to-indigo-500/30 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none"
    />
    <div
      class="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl px-5 py-3.5 shadow-lg shadow-black/20 transition-all duration-300 group-focus-within:border-indigo-400/50 group-focus-within:shadow-indigo-500/10"
    >
      <Search class="w-5 h-5 text-indigo-300/80 flex-shrink-0" />
      <input
        :value="props.modelValue"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        :placeholder="SEARCH_PLACEHOLDER"
        class="flex-1 bg-transparent outline-none text-slate-100 placeholder:text-slate-500 font-mono text-sm tracking-wide"
      />
      <button
        v-if="props.modelValue"
        @click="clear"
        aria-label="清除搜索"
        class="flex items-center justify-center w-7 h-7 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
