<script setup lang="ts">import { ref, computed, watch } from 'vue';
import { Pipette } from 'lucide-vue-next';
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
const inputMode = ref<'hex' | 'rgb' | 'hsl'>('hex');
function normalizeHex(s: string): string {
 let v = s.trim().replace(/^#/, '');
 if (v.length === 3) {
 v = v.split('').map((c) => c + c).join('');
 }
 if (/^[0-9a-fA-F]{6}$/.test(v))
 return '#' + v.toLowerCase();
 return '';
}
function parseRgb(s: string): [
 number,
 number,
 number
] | null {
 const m = s.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i) ||
 s.match(/^\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)\s*$/);
 if (!m)
 return null;
 const r = parseInt(m[1]);
 const g = parseInt(m[2]);
 const b = parseInt(m[3]);
 if ([r, g, b].some((n) => n < 0 || n > 255))
 return null;
 return [r, g, b];
}
function parseHsl(s: string): [
 number,
 number,
 number
] | null {
 const m = s.match(/hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?/i) ||
 s.match(/^\s*(\d+)\s*[, ]\s*(\d+)%?\s*[, ]\s*(\d+)%?\s*$/);
 if (!m)
 return null;
 const h = parseInt(m[1]);
 const sl = parseInt(m[2]);
 const l = parseInt(m[3]);
 if (h < 0 || h > 360 || sl < 0 || sl > 100 || l < 0 || l > 100)
 return null;
 return [h, sl, l];
}
function rgbToHex(r: number, g: number, b: number): string {
 const toHex = (n: number) => n.toString(16).padStart(2, '0');
 return '#' + toHex(r) + toHex(g) + toHex(b);
}
function hexToRgb(hex: string): [
 number,
 number,
 number
] {
 const v = hex.replace(/^#/, '');
 return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
function rgbToHsl(r: number, g: number, b: number): [
 number,
 number,
 number
] {
 r /= 255;
 g /= 255;
 b /= 255;
 const max = Math.max(r, g, b);
 const min = Math.min(r, g, b);
 let h = 0;
 let s = 0;
 const l = (max + min) / 2;
 if (max !== min) {
 const d = max - min;
 s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
 switch (max) {
 case r:
 h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
 break;
 case g:
 h = ((b - r) / d + 2) / 6;
 break;
 case b:
 h = ((r - g) / d + 4) / 6;
 break;
 }
 }
 return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}
function hslToRgb(h: number, s: number, l: number): [
 number,
 number,
 number
] {
 h /= 360;
 s /= 100;
 l /= 100;
 let r: number, g: number, b: number;
 if (s === 0) {
 r = g = b = l;
 }
 else {
 const hue2rgb = (p: number, q: number, t: number) => {
 if (t < 0)
 t += 1;
 if (t > 1)
 t -= 1;
 if (t < 1 / 6)
 return p + (q - p) * 6 * t;
 if (t < 1 / 2)
 return q;
 if (t < 2 / 3)
 return p + (q - p) * (2 / 3 - t) * 6;
 return p;
 };
 const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
 const p = 2 * l - q;
 r = hue2rgb(p, q, h + 1 / 3);
 g = hue2rgb(p, q, h);
 b = hue2rgb(p, q, h - 1 / 3);
 }
 return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}
const parsedColor = computed(() => {
 const input = props.modelValue.trim();
 if (!input)
 return null;
 try {
 if (inputMode.value === 'hex') {
 const hex = normalizeHex(input);
 if (!hex)
 throw new Error('无效 HEX，例: #6366f1 或 6366f1');
 const [r, g, b] = hexToRgb(hex);
 const [h, s, l] = rgbToHsl(r, g, b);
 return { hex, rgb: [r, g, b] as [
 number,
 number,
 number
 ], hsl: [h, s, l] as [
 number,
 number,
 number
 ] };
 }
 if (inputMode.value === 'rgb') {
 const parsed = parseRgb(input);
 if (!parsed)
 throw new Error('无效 RGB，例: rgb(99,102,241) 或 99,102,241');
 const [r, g, b] = parsed;
 const hex = rgbToHex(r, g, b);
 const [h, s, l] = rgbToHsl(r, g, b);
 return { hex, rgb: [r, g, b] as [
 number,
 number,
 number
 ], hsl: [h, s, l] as [
 number,
 number,
 number
 ] };
 }
 const parsed = parseHsl(input);
 if (!parsed)
 throw new Error('无效 HSL，例: hsl(239,84%,67%)');
 const [h, s, l] = parsed;
 const [r, g, b] = hslToRgb(h, s, l);
 const hex = rgbToHex(r, g, b);
 return { hex, rgb: [r, g, b] as [
 number,
 number,
 number
 ], hsl: [h, s, l] as [
 number,
 number,
 number
 ] };
 }
 catch (err) {
 emit('error', (err as Error).message);
 return null;
 }
});
watch(parsedColor, (c) => {
 if (!c)
 return;
 const output = [
 `HEX: ${c.hex.toUpperCase()}`,
 `RGB: rgb(${c.rgb.join(', ')})`,
 `HSL: hsl(${c.hsl[0]}, ${c.hsl[1]}%, ${c.hsl[2]}%)`,
 ].join('\n');
 emit('error', '');
 emit('convert', { input: props.modelValue, output });
}, { immediate: true });
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center gap-2">
      <div class="flex items-center gap-0.5 rounded-lg bg-slate-800/60 border border-white/5 p-0.5">
        <button
          v-for="m in (['hex', 'rgb', 'hsl'] as const)"
          :key="m"
          @click="inputMode = m"
          :class="[
            'px-3 py-1 rounded-md text-[11px] font-mono font-bold uppercase transition-colors',
            inputMode === m
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-slate-200',
          ]"
        >
          {{ m }}
        </button>
      </div>

      <div v-if="parsedColor" class="flex items-center gap-2 ml-auto">
        <div
          class="w-7 h-7 rounded-md border border-white/20 shadow-inner"
          :style="{ background: parsedColor.hex }"
        />
        <Pipette class="w-3.5 h-3.5 text-slate-500" />
      </div>
    </div>

    <div>
      <div class="flex items-center justify-between mb-1.5">
        <span class="text-[11px] font-medium text-slate-500">输入颜色</span>
      </div>
      <div class="flex gap-2">
        <input
          v-if="inputMode === 'hex'"
          type="color"
          :value="parsedColor?.hex || '#6366f1'"
          @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
          class="w-10 h-10 rounded-lg bg-slate-950/80 border border-white/5 cursor-pointer flex-shrink-0"
        />
        <input
          :value="modelValue"
          @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
          :placeholder="inputMode === 'hex' ? '#6366f1' : inputMode === 'rgb' ? 'rgb(99,102,241)' : 'hsl(239,84%,67%)'"
          spellcheck="false"
          class="flex-1 rounded-lg bg-slate-950/80 border border-white/5 px-3 py-2.5 text-[13px] font-mono text-slate-200 placeholder:text-slate-600 outline-none focus:border-indigo-500/30 focus:ring-2 focus:ring-indigo-500/10 transition-all"
        />
      </div>
    </div>

    <div v-if="parsedColor" class="grid grid-cols-3 gap-2 pt-1">
      <div class="px-2.5 py-2 rounded-lg bg-slate-800/40 border border-white/5">
        <div class="text-[9px] text-slate-500 font-mono uppercase mb-0.5">HEX</div>
        <div class="text-[12px] text-slate-200 font-mono font-bold">{{ parsedColor.hex.toUpperCase() }}</div>
      </div>
      <div class="px-2.5 py-2 rounded-lg bg-slate-800/40 border border-white/5">
        <div class="text-[9px] text-slate-500 font-mono uppercase mb-0.5">RGB</div>
        <div class="text-[12px] text-slate-200 font-mono font-bold">{{ parsedColor.rgb.join(', ') }}</div>
      </div>
      <div class="px-2.5 py-2 rounded-lg bg-slate-800/40 border border-white/5">
        <div class="text-[9px] text-slate-500 font-mono uppercase mb-0.5">HSL</div>
        <div class="text-[12px] text-slate-200 font-mono font-bold">{{ parsedColor.hsl[0] }}, {{ parsedColor.hsl[1] }}%, {{ parsedColor.hsl[2] }}%</div>
      </div>
    </div>
  </div>
</template>
