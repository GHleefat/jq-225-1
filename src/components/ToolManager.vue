<script setup lang="ts">
import { computed } from 'vue'
import { RotateCcw, Minimize2, Maximize2, Eye, EyeOff, GripVertical } from 'lucide-vue-next'
import { useLayout } from '@/composables/useLayout'
import { tools } from '@/tools'
import { cn } from '@/lib/utils'

const { hidden, resetLayout, collapseAll, expandAll, showAll, toggleHidden } = useLayout()

const hiddenTools = computed(() => tools.filter((t) => hidden.value.includes(t.id)))
const visibleTools = computed(() => tools.filter((t) => !hidden.value.includes(t.id)))
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <div class="flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/50 backdrop-blur p-1">
      <button
        @click="expandAll"
        aria-label="全部展开"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
      >
        <Maximize2 class="w-3.5 h-3.5" />
        全部展开
      </button>
      <button
        @click="collapseAll"
        aria-label="全部折叠"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
      >
        <Minimize2 class="w-3.5 h-3.5" />
        全部折叠
      </button>
      <div class="w-px h-4 bg-white/10 mx-0.5" />
      <button
        @click="resetLayout"
        aria-label="重置布局"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
      >
        <RotateCcw class="w-3.5 h-3.5" />
        重置布局
      </button>
    </div>

    <div class="relative group">
      <button
        class="flex items-center gap-1.5 px-3 py-2 rounded-full border border-white/10 bg-slate-900/50 backdrop-blur text-xs font-medium text-slate-300 hover:text-white hover:border-white/20 transition-colors"
        aria-label="管理隐藏工具"
      >
        <EyeOff class="w-3.5 h-3.5" />
        已隐藏
        <span
          v-if="hiddenTools.length"
          class="inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold rounded-full bg-indigo-500/80 text-white"
        >
          {{ hiddenTools.length }}
        </span>
      </button>

      <div
        class="invisible opacity-0 translate-y-1 absolute right-0 top-full mt-2 z-50 w-64 rounded-xl border border-white/10 bg-slate-900/95 backdrop-blur-xl p-2 shadow-2xl transition-all duration-200 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0"
      >
        <div v-if="hiddenTools.length === 0" class="px-3 py-4 text-center text-xs text-slate-500">
          暂无隐藏工具
        </div>
        <div v-else class="space-y-0.5">
          <div
            v-for="tool in hiddenTools"
            :key="tool.id"
            class="group/item flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5"
          >
            <GripVertical class="w-3 h-3 text-slate-600" />
            <span class="flex-1 text-xs text-slate-300 truncate">{{ tool.name }}</span>
            <button
              @click="toggleHidden(tool.id)"
              aria-label="显示工具"
              class="flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 opacity-0 group-hover/item:opacity-100 transition-opacity"
            >
              <Eye class="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            v-if="hiddenTools.length"
            @click="showAll"
            class="w-full mt-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 border-t border-white/5 pt-2"
          >
            <Eye class="w-3.5 h-3.5" />
            全部显示
          </button>
        </div>
      </div>
    </div>

    <div class="text-xs text-slate-500 font-mono">
      {{ visibleTools.length }} / {{ tools.length }} tools
    </div>
  </div>
</template>
