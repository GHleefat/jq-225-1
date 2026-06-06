import type { Component } from 'vue'

export interface ToolMeta {
  id: string
  name: string
  description: string
  icon: string
  component: Component | (() => Promise<{ default: Component }>)
  defaultVisible: boolean
}

export interface HistoryItem {
  id: string
  input: string
  output: string
  timestamp: number
}

export interface LayoutState {
  order: string[]
  hidden: string[]
  collapsed: string[]
  version: number
}

export interface ConvertPayload {
  input: string
  output: string
}
