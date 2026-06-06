<script setup lang="ts">import { computed } from 'vue';
import draggable from 'vuedraggable';
import { useLayout } from '@/composables/useLayout';
import { tools, getToolById } from '@/tools';
import ToolCard from './ToolCard.vue';
import type { ToolMeta } from '@/types';
const props = defineProps<{
 keyword: string;
}>();
const { order, isHidden } = useLayout();
const orderedTools = computed<ToolMeta[]>(() => {
 const ids = order.value.length ? order.value : tools.map((t) => t.id);
 return ids
 .map((id) => getToolById(id))
 .filter((t): t is ToolMeta => !!t)
 .filter((t) => !isHidden(t.id));
});
const filteredTools = computed(() => {
 if (!props.keyword.trim())
 return orderedTools.value;
 const kw = props.keyword.trim().toLowerCase();
 return orderedTools.value.filter((t) => t.name.toLowerCase().includes(kw) ||
 t.description.toLowerCase().includes(kw) ||
 t.id.toLowerCase().includes(kw));
});
const list = computed({
 get: () => filteredTools.value.map((t) => t.id),
 set: (val: string[]) => {
 const hiddenSet = new Set(order.value.filter((id) => isHidden(id)));
 const filteredSet = new Set(filteredTools.value.map((t) => t.id));
 const newOrder: string[] = [];
 let filterIdx = 0;
 for (const id of order.value) {
 if (hiddenSet.has(id)) {
 newOrder.push(id);
 }
 else if (filteredSet.has(id)) {
 while (filterIdx < val.length && !filteredSet.has(val[filterIdx])) {
 filterIdx++;
 }
 if (filterIdx < val.length) {
 newOrder.push(val[filterIdx]);
 filterIdx++;
 }
 }
 }
 for (const id of val) {
 if (!newOrder.includes(id))
 newOrder.push(id);
 }
 order.value = newOrder;
 },
});
function getMeta(id: string) {
 return getToolById(id);
}
</script>

<template>
  <div class="w-full">
    <div v-if="filteredTools.length === 0" class="py-20 text-center">
      <div class="text-5xl mb-4 opacity-40">🔍</div>
      <div class="text-slate-400 text-sm font-medium">未找到匹配的工具</div>
      <div class="text-slate-600 text-xs mt-1">尝试其他关键词</div>
    </div>

    <draggable
      v-else
      v-model="list"
      item-key="id"
      handle=".cursor-grab"
      :animation="200"
      ghost-class="drag-ghost"
      chosen-class="drag-chosen"
      drag-class="drag-dragging"
      class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5"
    >
      <template #item="{ element, index }">
        <ToolCard
          v-if="getMeta(element)"
          :key="element"
          :tool="getMeta(element)!"
          :index="index"
        />
      </template>
    </draggable>
  </div>
</template>

<style scoped>
.drag-ghost {
  opacity: 0.3;
  background: rgba(99, 102, 241, 0.15) !important;
  border: 2px dashed rgba(99, 102, 241, 0.4) !important;
  border-radius: 12px !important;
}
.drag-chosen {
  transform: scale(1.02);
}
.drag-dragging {
  opacity: 0.85;
  transform: scale(1.03) rotate(-1deg);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
}
</style>
