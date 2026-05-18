import { MaterialPack, SourceType } from '../types'

export interface ParseContext {
  input: string
  sourceType: SourceType
}

export interface Parser {
  type: SourceType
  extract(ctx: ParseContext): Promise<MaterialPack>
}
