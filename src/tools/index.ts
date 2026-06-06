import type { ToolMeta } from '@/types'
import JsonFormatter from './JsonFormatter.vue'
import Base64Codec from './Base64Codec.vue'
import UrlCodec from './UrlCodec.vue'
import ColorConverter from './ColorConverter.vue'
import TimestampConverter from './TimestampConverter.vue'

export const tools: ToolMeta[] = [
  {
    id: 'json-formatter',
    name: 'JSON 格式化',
    description: '格式化、压缩、校验 JSON 数据',
    icon: '{ }',
    component: JsonFormatter,
    defaultVisible: true,
  },
  {
    id: 'base64-codec',
    name: 'Base64 编解码',
    description: '字符串与 Base64 互相转换',
    icon: '⇄ B64',
    component: Base64Codec,
    defaultVisible: true,
  },
  {
    id: 'url-codec',
    name: 'URL 编解码',
    description: 'URL encode / decode 编码转换',
    icon: '% URL',
    component: UrlCodec,
    defaultVisible: true,
  },
  {
    id: 'color-converter',
    name: '颜色转换',
    description: 'HEX、RGB、HSL 颜色格式互转',
    icon: '◐',
    component: ColorConverter,
    defaultVisible: true,
  },
  {
    id: 'timestamp-converter',
    name: '时间戳转换',
    description: 'Unix 时间戳与日期时间互转',
    icon: '⏱',
    component: TimestampConverter,
    defaultVisible: true,
  },
]

export function getToolById(id: string): ToolMeta | undefined {
  return tools.find((t) => t.id === id)
}
