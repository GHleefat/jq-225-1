<script setup lang="ts">import { ref, watch } from 'vue';
import { Wand2, Minimize2, CheckCircle2, XCircle } from 'lucide-vue-next';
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
const mode = ref<'format' | 'minify'>('format');
const indent = ref<2 | 4>(2);
const debounceTimer = ref<number | null>(null);
function validateJson(str: string): {
 valid: boolean;
 error?: string;
 parsed?: unknown;
} {
 if (!str.trim())
 return { valid: false, error: '' };
 try {
 const parsed = JSON.parse(str);
 return { valid: true, parsed };
 }
 catch (err) {
 return { valid: false, error: (err as Error).message };
 }
}
function convert() {
 const input = props.modelValue;
 if (!input.trim()) {
 emit('error', '');
 return;
 }
 const result = validateJson(input);
 if (!result.valid) {
 emit('error', result.error || '无效的 JSON');
 return;
 }
 let output = '';
 if (mode.value === 'format') {
 output = JSON.stringify(result.parsed, null, indent.value);
 }
 else {
 output = JSON.stringify(result.parsed);
 }
 emit('error', '');
 emit('convert', { input, output });
}
watch(() => props.modelValue, () => {
 if (debounceTimer.value)
 clearTimeout(debounceTimer.value);
 debounceTimer.value = window.setTimeout(convert, 200);
}, { immediate: true });
watch([mode, indent], convert);
const validation = ref<{
 valid: boolean;
 message: string;
}>({ valid: false, message: '' });
watch(() => props.modelValue, (val) => {
 if (!val.trim()) {
 validation.value = { valid: false, message: '' };
 return;
 }
 const r = validateJson(val);
 validation.value = r.valid
 ? { valid: true, message: 'JSON 有效' }
 : { valid: false, message: r.error || '无效 JSON' };
});
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <div class="flex items-center gap-1 rounded-lg bg-slate-800/60 border border-white/5 p-0.5">
        <button
          @click="mode = 'format'"
          :class="[
            'flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors',
            mode === 'format'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          <Wand2 class="w-3 h-3" />
          格式化
        </button>
        <button
          @click="mode = 'minify'"
          :class="[
            'flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors',
            mode === 'minify'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          <Minimize2 class="w-3 h-3" />
          压缩
        </button>
      </div>

      <div v-if="mode === 'format'" class="flex items-center gap-1 rounded-lg bg-slate-800/60 border border-white/5 p-0.5">
        <button
          v-for="n in [2, 4]"
          :key="n"
          @click="indent = n as 2 | 4"
          :class="[
            'px-2.5 py-1 rounded-md text-[11px] font-mono font-medium transition-colors',
            indent === n
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ n }}空格
        </button>
      </div>

      <div
        v-if="validation.message"
        :class="[
          'flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium ml-auto',
          validation.valid
            ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
            : 'text-rose-400 bg-rose-500/10 border border-rose-500/20',
        ]"
      >
        <CheckCircle2 v-if="validation.valid" class="w-3 h-3" />
        <XCircle v-else class="w-3 h-3" />
        {{ validation.message }}
      </div>
    </div>

    <div>
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[11px] font-medium text-slate-500">输入 JSON</span>
        <span class="text-[10px] text-slate-600 font-mono">{{ modelValue.length }} 字符</span>
      </div>
      <textarea
        :value="modelValue"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
        placeholder='{"name": "devtoolbox", "version": "1.0.0"}'
        spellcheck="false"
        class="w-full h-32 resize-none rounded-lg bg-slate-950/80 border border-white/5 p-3 text-[12px] leading-relaxed font-mono text-slate-200 placeholder:text-slate-600 outline-none focus:border-indigo-500/30 focus:ring-2 focus:ring-indigo-500/10 transition-all"
      />
    </div>
  </div>
</template>
