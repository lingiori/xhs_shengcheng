import { z } from 'zod'

export const sourceTypeSchema = z.enum([
  'topic',
  'xiaohongshu',
  'ali1688',
  'douyin',
  'taobao',
])
export type SourceType = z.infer<typeof sourceTypeSchema>

export const noteStatusSchema = z.enum(['draft', 'finalized'])
export type NoteStatus = z.infer<typeof noteStatusSchema>

export const materialPackSchema = z.object({
  sourceType: sourceTypeSchema,
  rawInput: z.string(),
  title: z.string().optional(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
  imageLocalPaths: z.array(z.string()).default([]),
  productInfo: z
    .object({
      name: z.string(),
      price: z.string().optional(),
      sellingPoints: z.array(z.string()).optional(),
      skus: z.array(z.string()).optional(),
    })
    .optional(),
  meta: z.record(z.unknown()).optional(),
})
export type MaterialPack = z.infer<typeof materialPackSchema>

export const generatedNoteSchema = z.object({
  title: z.string(),
  body: z.string(),
  tags: z.array(z.string()),
  coverSuggestion: z
    .object({
      imageIndex: z.number(),
      reason: z.string(),
    })
    .optional(),
})
export type GeneratedNote = z.infer<typeof generatedNoteSchema>

export const noteRecordSchema = z.object({
  id: z.string(),
  sourceType: sourceTypeSchema,
  sourceInput: z.string(),
  title: z.string().default(''),
  body: z.string().default(''),
  tags: z.string().default('[]'),
  coverImage: z.string().nullable().optional(),
  images: z.string().default('[]'),
  materialPack: z.string().nullable().optional(),
  imagePrompts: z.string().nullable().optional(),
  llmProvider: z.string().nullable().optional(),
  llmModel: z.string().nullable().optional(),
  status: noteStatusSchema.default('draft'),
  createdAt: z.number(),
  updatedAt: z.number(),
})
export type NoteRecord = z.infer<typeof noteRecordSchema>

export const noteListItemSchema = z.object({
  id: z.string(),
  sourceType: sourceTypeSchema,
  title: z.string(),
  status: noteStatusSchema,
  createdAt: z.number(),
})
export type NoteListItem = z.infer<typeof noteListItemSchema>

export const sseEventSchema = z.discriminatedUnion('phase', [
  z.object({ phase: z.literal('detect'), sourceType: sourceTypeSchema }),
  z.object({
    phase: z.literal('extract'),
    status: z.enum(['start', 'progress', 'done']),
    pack: materialPackSchema.optional(),
    downloaded: z.number().optional(),
    total: z.number().optional(),
  }),
  z.object({ phase: z.literal('generate'), chunk: z.string() }),
  z.object({ phase: z.literal('final'), note: generatedNoteSchema, noteId: z.string() }),
  z.object({
    phase: z.literal('error'),
    code: z.string(),
    message: z.string(),
    recoverable: z.boolean(),
  }),
])
export type SseEvent = z.infer<typeof sseEventSchema>

export const settingsSchema = z.object({
  llm: z
    .object({
      provider: z.string().optional(),
      baseUrl: z.string().url().optional(),
      model: z.string().optional(),
      apiKey: z.string().optional(),
    })
    .optional(),
  paths: z
    .object({
      dataDir: z.string().optional(),
    })
    .optional(),
})
export type Settings = z.infer<typeof settingsSchema>
