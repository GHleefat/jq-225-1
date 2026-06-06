<script setup lang="ts">import { ref, computed, watch } from 'vue';
import { Calendar, Clock, RefreshCw } from 'lucide-vue-next';
const props = defineProps<{
 modelValue: string;
}>();
const emit = defineEmits<{
 (e: 'update:modelValue', v: string): void;
 (e: 'convert', payload: {
 input: string;
 output: string;
 }): void;
 (e: 'error', msg: string): void;
}>();
const direction = ref<'ts2date' | 'date2ts'>('ts2date');
const unit = ref<'s' | 'ms'>('ms');
const pad = (n: number, w = 2) => String(n).padStart(w, '0');
function formatDate(d: Date): string {
 return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function formatISO(d: Date): string {
 const off = -d.getTimezoneOffset();
 const sign = off >= 0 ? '+' : '-';
 return d.getFullYear() +
 '-' + pad(d.getMonth() + 1) +
 '-' + pad(d.getDate()) +
 'T' + pad(d.getHours()) +
 ':' + pad(d.getMinutes()) +
 ':' + pad(d.getSeconds()) +
 sign + pad(Math.floor(Math.abs(off) / 60)) +
 ':' + pad(Math.abs(off) % 60);
}
const result = computed(() => {
 const input = props.modelValue.trim();
 if (!input)
 return null;
 try {
 let d: Date;
 if (direction.value === 'ts2date') {
 let n = Number(input);
 if (!isFinite(n))
 throw new Error('无效的数字');
 if (unit.value === 's')
 n *= 1000;
 d = new Date(n);
 if (isNaN(d.getTime()))
 throw new Error('无效时间戳');
 }
 else {
 d = new Date(input);
 if (isNaN(d.getTime())) {
 const m = input.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
 if (m) {
 d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
 }
 }
 if (isNaN(d.getTime()))
 throw new Error('无法解析日期，请使用 YYYY-MM-DD HH:mm:ss');
 }
 const tsMs = d.getTime();
 const tsSec = Math.floor(tsMs / 1000);
 return {
 date: d,
 timestampMs: tsMs,
 timestampSec: tsSec,
 formatted: formatDate(d),
 iso: formatISO(d),
 utc: d.toUTCString(),
 };
 }
 catch (err) {
 emit('error', (err as Error).message);
 return null;
 }
});
watch(result, (r) => {
 if (!r)
 return;
 const output = [
 `本地时间: ${r.formatted}`,
 `ISO 8601: ${r.iso}`,
 `UTC: ${r.utc}`,
 `时间戳(毫秒): ${r.timestampMs}`,
 `时间戳(秒): ${r.timestampSec}`,
 ].join('\n');
 emit('error', '');
 emit('convert', { input: props.modelValue, output });
}, { immediate: true });
function useNow() {
 emit('update:modelValue', direction.value === 'ts2date'
 ? String(unit.value === 'ms' ? Date.now() : Math.floor(Date.now() / 1000))
 : formatDate(new Date()));
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <div class="flex items-center gap-0.5 rounded-lg bg-slate-800/60 border border-white/5 p-0.5">
        <button
          @click="direction = 'ts2date'"
          :class="[
            'flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors',
            direction === 'ts2date'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          <Clock class="w-3 h-3" />
          戳 → 日期
        </button>
        <button
          @click="direction = 'date2ts'"
          :class="[
            'flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors',
            direction === 'date2ts'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          <Calendar class="w-3 h-3" />
          日期 → 戳
        </button>
      </div>

      <div v-if="direction === 'ts2date'" class="flex items-center gap-0.5 rounded-lg bg-slate-800/60 border border-white/5 p-0.5">
        <button
          v-for="u in (['s', 'ms'] as const)"
          :key="u"
          @click="unit = u"
          :class="[
            'px-2 py-1 rounded-md text-[11px] font-mono font-bold transition-colors',
            unit === u
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ u }}
        </button>
      </div>

      <button
        @click="useNow"
        aria-label="填入当前时间"
        class="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 border border-white/5 ml-auto transition-colors"
      >
        <RefreshCw class="w-3 h-3" />
        当前时间
      </button>
    </div>

    <div>
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[11px] font-medium text-slate-500">
          {{ direction === 'ts2date' ? 'Unix 时间戳' : '日期时间' }}
        </span>
      </div>
      <input
        :value="modelValue"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        :placeholder="direction === 'ts2date' ? (unit === 'ms' ? '1717670400000' : '1717670400') : '2024-06-06 12:00:00'"
        spellcheck="false"
        class="w-full rounded-lg bg-slate-950/80 border border-white/5 px-3 py-2.5 text-[13px] font-mono text-slate-200 placeholder:text-slate-600 outline-none focus:border-indigo-500/30 focus:ring-2 focus:ring-indigo-500/10 transition-all"
      />
    </div>

    <div v-if="result" class="space-y-1.5 pt-1">
      <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/40 border border-white/5">
        <span class="text-[10px] text-slate-500">本地</span>
        <span class="text-[12px] font-mono text-slate-200">{{ result.formatted }}</span>
      </div>
      <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/40 border border-white/5">
        <span class="text-[10px] text-slate-500">戳 (ms)</span>
        <span class="text-[12px] font-mono text-cyan-300">{{ result.timestampMs }}</span>
      </div>
      <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-800/40 border border-white/5">
        <span class="text-[10px] text-slate-500">戳 (s)</span>
        <span class="text-[12px] font-mono text-cyan-300">{{ result.timestampSec }}</span>
      </div>
    </div>
  </div>
</template>
