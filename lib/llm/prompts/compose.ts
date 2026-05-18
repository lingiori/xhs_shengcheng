import { MaterialPack } from '../../types'
import { SYSTEM_PROMPT } from './system'
import { FEW_SHOTS } from './few-shots'

export function composeMessages(pack: MaterialPack) {
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...FEW_SHOTS,
  ]

  if (pack.sourceType === 'topic') {
    messages.push({
      role: 'user',
      content: `请根据以下主题创作一篇小红书笔记：\n主题：${pack.rawInput}`,
    })
  } else if (pack.sourceType === 'xiaohongshu') {
    messages.push({
      role: 'user',
      content: `请参考以下小红书笔记，改写出一篇风格相近但不雷同的新笔记：\n原标题：${pack.title ?? ''}\n原文：${pack.body ?? ''}\n原标签：${(pack.tags ?? []).join(' ')}`,
    })
  } else if (pack.sourceType === 'ali1688' && pack.productInfo) {
    messages.push({
      role: 'user',
      content: `请根据以下商品信息，创作一篇种草向小红书笔记：\n商品名：${pack.productInfo.name}\n价格：${pack.productInfo.price ?? '未知'}\n卖点：${(pack.productInfo.sellingPoints ?? []).join('、')}\nSKU：${(pack.productInfo.skus ?? []).join('、')}`,
    })
  } else {
    messages.push({
      role: 'user',
      content: `请根据以下素材创作一篇小红书笔记：\n${pack.rawInput}`,
    })
  }

  return messages
}
