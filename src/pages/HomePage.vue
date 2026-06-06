<script setup lang="ts">import { ref } from 'vue'
import { Wrench, Sparkles } from 'lucide-vue-next'
import SearchBar from '@/components/SearchBar.vue'
import ToolManager from '@/components/ToolManager.vue'
import ToolContainer from '@/components/ToolContainer.vue'
import { BRAND_NAME, BRAND_TAGLINE } from '@/utils/constants'

const keyword = ref('')
</script>

<template>
  <div class="relative z-10 min-h-screen">
    <header class="sticky top-0 z-40 backdrop-blur-xl bg-slate-950/40 border-b border-white/5">
      <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex flex-col lg:flex-row lg:items-center gap-4">
          <div class="flex items-center gap-3 flex-shrink-0">
            <div
              class="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/30"
            >
              <Wrench class="w-5 h-5 text-white" />
              <Sparkles
                class="absolute -top-1 -right-1 w-3.5 h-3.5 text-yellow-300 drop-shadow"
              />
            </div>
            <div>
              <div
                class="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-300 via-white to-cyan-300 bg-clip-text text-transparent"
              >
                {{ BRAND_NAME }}
              </div>
              <div class="text-[11px] text-slate-500 font-medium">{{ BRAND_TAGLINE }}</div>
            </div>
          </div>

          <div class="flex-1 flex justify-center lg:justify-center">
            <SearchBar v-model="keyword" />
          </div>

          <div class="flex justify-end">
            <ToolManager />
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ToolContainer :keyword="keyword" />
    </main>

    <footer class="relative z-10 py-8 mt-12 text-center">
      <div class="text-[11px] text-slate-600 font-mono">
        ⚡ 纯本地运行 · 数据不离开浏览器 · localStorage 持久化
      </div>
    </footer>
  </div>
</template>
