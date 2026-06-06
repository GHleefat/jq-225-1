<script setup lang="ts">import { ref, watch } from 'vue';
import { ArrowRightLeft } from 'lucide-vue-next';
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
const direction = ref<'encode' | 'decode'>('encode');
const full = ref(true);
function convert() {
 const input = props.modelValue;
 if (!input) {
 emit('error', '');
 return;
 }
 try {
 let output = '';
 if (direction.value === 'encode') {
 output = full.value ? encodeURIComponent(input) : encodeURI(input);
 }
 else {
 output = full.value ? decodeURIComponent(input) : decodeURI(input);
 }
 emit('error', '');
 emit('convert', { input, output });
 }
 catch (err) {
 emit('error', (err as Error).message || '转换失败');
 }
}
watch([() => props.modelValue, direction, full], convert, { immediate: true });
function toggleDirection() {
 direction.value = direction.value === 'encode' ? 'decode' : 'encode';
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <div class="flex items-center gap-1 rounded-lg bg-slate-800/60 border border-white/5 p-0.5">
        <button
          @click="direction = 'encode'"
          :class="[
            'px-3 py-1 rounded-md text-[11px] font-medium transition-colors',
            direction === 'encode'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Encode
        </button>
        <button
          @click="toggleDirection"
          aria-label="切换方向"
          class="flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors"
        >
          <ArrowRightLeft class="w-3 h-3" />
        </button>
        <button
          @click="direction = 'decode'"
          :class="[
            'px-3 py-1 rounded-md text-[11px] font-medium transition-colors',
            direction === 'decode'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          Decode
        </button>
      </div>

      <label class="flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer select-none">
        <input
          type="checkbox"
          v-model="full"
          class="w-3.5 h-3.5 rounded border-white/20 bg-slate-800 text-indigo-500 focus:ring-indigo-500/30"
        />
        完整编码 (包含 : / ? = &)
      </label>
    </div>

    <div>
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[11px] font-medium text-slate-500">
          {{ direction === 'encode' ? '原始 URL / 文本' : '已编码 URL' }}
        </span>
        <span class="text-[10px] text-slate-600 font-mono">{{ modelValue.length }} 字符</span>
      </div>
      <textarea
        :value="modelValue"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
        :placeholder="direction === 'encode' ? 'https://example.com/path?name=张三&tag=前端' : 'https%3A%2F%2Fexample.com%2F...'"
        spellcheck="false"
        class="w-full h-32 resize-none rounded-lg bg-slate-950/80 border border-white/5 p-3 text-[12px] leading-relaxed font-mono text-slate-200 placeholder:text-slate-600 outline-none focus:border-indigo-500/30 focus:ring-2 focus:ring-indigo-500/10 transition-all"
      />
    </div>
  </div>
</template>
