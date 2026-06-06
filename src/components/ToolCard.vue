<script setup lang="ts">import { ref, computed, watch, defineAsyncComponent } from 'vue';
import { GripVertical, ChevronDown, ChevronUp, EyeOff, Check, Copy, AlertCircle } from 'lucide-vue-next';
import type { ToolMeta, HistoryItem, ConvertPayload } from '@/types';
import { useLayout } from '@/composables/useLayout';
import { useHistory } from '@/composables/useHistory';
import { useClipboard } from '@/composables/useClipboard';
import HistoryPanel from './HistoryPanel.vue';
import { cn } from '@/lib/utils';
const props = defineProps<{
 tool: ToolMeta;
 index: number;
}>();
const { toggleCollapsed, toggleHidden, isCollapsed } = useLayout();
const historyStore = useHistory(props.tool.id);
const { copied, copy } = useClipboard();
const collapsed = computed(() => isCollapsed(props.tool.id));
const ToolComp = computed(() => {
 if (typeof props.tool.component === 'function') {
 return defineAsyncComponent(props.tool.component as () => Promise<{
 default: any;
 }>);
 }
 return props.tool.component;
});
const inputValue = ref('');
const outputValue = ref('');
const error = ref('');
function onConvert(payload: ConvertPayload) {
 outputValue.value = payload.output;
 error.value = '';
 historyStore.push(payload);
}
function onInputUpdate(val: string) {
 inputValue.value = val;
}
function onError(msg: string) {
 error.value = msg;
}
function onHistorySelect(item: HistoryItem) {
 inputValue.value = item.input;
 outputValue.value = item.output;
 error.value = '';
}
async function copyOutput() {
 if (outputValue.value) {
 await copy(outputValue.value);
 }
}
watch([collapsed], () => { });
</script>

<template>
  <div
    :class="cn(
      'group relative rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md',
      'shadow-lg shadow-black/10 transition-all duration-300',
      'hover:border-indigo-400/40 hover:shadow-indigo-500/10 hover:-translate-y-0.5',
      'overflow-hidden animate-fade-in-up',
    )"
    :style="{ animationDelay: `${Math.min(index * 50, 400)}ms` }"
  >
    <div
      class="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
    />

    <div class="relative flex items-center gap-3 px-4 py-3 border-b border-white/5">
      <div
        class="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-white/10 text-indigo-300 font-mono text-xs font-bold cursor-grab active:cursor-grabbing select-none opacity-40 group-hover:opacity-100 transition-opacity"
        title="拖拽排序"
        aria-label="拖拽手柄"
      >
        <GripVertical class="w-4 h-4" />
      </div>

      <div class="flex items-center gap-2 flex-1 min-w-0">
        <div
          class="flex items-center justify-center w-7 h-7 rounded-md bg-slate-800/80 border border-white/10 text-cyan-300 font-mono text-[11px] font-bold flex-shrink-0"
        >
          {{ tool.icon }}
        </div>
        <div class="min-w-0">
          <div class="text-sm font-semibold text-slate-100 tracking-wide truncate">
            {{ tool.name }}
          </div>
          <div class="text-[11px] text-slate-500 truncate">{{ tool.description }}</div>
        </div>
      </div>

      <div class="flex items-center gap-0.5 flex-shrink-0">
        <button
          @click.stop="toggleCollapsed(tool.id)"
          :aria-label="collapsed ? '展开' : '折叠'"
          class="flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <ChevronUp v-if="!collapsed" class="w-4 h-4" />
          <ChevronDown v-else class="w-4 h-4" />
        </button>
        <button
          @click.stop="toggleHidden(tool.id)"
          aria-label="隐藏工具"
          class="flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
        >
          <EyeOff class="w-4 h-4" />
        </button>
      </div>
    </div>

    <div
      :class="cn(
        'relative px-4 pb-4 pt-4 transition-all duration-300 overflow-hidden',
        collapsed ? 'max-h-0 pt-0 pb-0 opacity-0' : 'max-h-[2000px] opacity-100',
      )"
    >
      <div
        v-if="error"
        class="mb-3 flex items-start gap-2 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[12px] text-rose-300"
      >
        <AlertCircle class="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span class="font-mono">{{ error }}</span>
      </div>

      <component
        :is="ToolComp"
        :model-value="inputValue"
        :history="historyStore.items.value"
        @update:model-value="onInputUpdate"
        @convert="onConvert"
        @error="onError"
      />

      <div v-if="outputValue && !error" class="mt-3 relative">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-medium text-slate-500">输出结果</span>
          <button
            @click="copyOutput"
            :class="cn(
              'flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all duration-200',
              copied
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 scale-105'
                : 'bg-slate-800/60 text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 border border-white/5',
            )"
            aria-label="复制结果"
          >
            <Check v-if="copied" class="w-3 h-3" />
            <Copy v-else class="w-3 h-3" />
            {{ copied ? '已复制' : '复制' }}
          </button>
        </div>
        <pre
          class="max-h-48 overflow-auto rounded-lg bg-slate-950/80 border border-white/5 p-3 text-[12px] leading-relaxed font-mono text-slate-200 whitespace-pre-wrap break-words"
        >{{ outputValue }}</pre>
      </div>

      <HistoryPanel
        :items="historyStore.items.value"
        @select="onHistorySelect"
        @clear="historyStore.clear"
      />
    </div>
  </div>
</template>
