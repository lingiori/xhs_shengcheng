import { SourceType } from '../types'

const URL_PATTERNS: { type: SourceType; patterns: RegExp[] }[] = [
  {
    type: 'xiaohongshu',
    patterns: [
      /^https?:\/\/www\.xiaohongshu\.com\/explore\/\w+/,
      /^https?:\/\/xhslink\.com\/\w+/,
      /^https?:\/\/www\.xiaohongshu\.com\/discovery\/item\/\w+/,
    ],
  },
  {
    type: 'ali1688',
    patterns: [
      /^https?:\/\/detail\.1688\.com\/offer\/\d+/,
      /^https?:\/\/m\.1688\.com\/offer\/\d+/,
      /^https?:\/\/1688\.com\/offer\/\d+/,
    ],
  },
  {
    type: 'douyin',
    patterns: [
      /^https?:\/\/www\.douyin\.com\/video\/\w+/,
      /^https?:\/\/v\.douyin\.com\/\w+/,
    ],
  },
  {
    type: 'taobao',
    patterns: [
      /^https?:\/\/item\.taobao\.com\/item\.htm/,
      /^https?:\/\/detail\.tmall\.com\/item\.htm/,
      /^https?:\/\/m\.tb\.cn\/\w+/,
    ],
  },
]

export function detectSourceType(input: string): SourceType {
  const trimmed = input.trim()
  if (!trimmed) return 'topic'

  for (const { type, patterns } of URL_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(trimmed)) return type
    }
  }

  return 'topic'
}
