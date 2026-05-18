export const AppErrorCode = [
  'E_BAD_REQUEST',
  'E_NOT_FOUND',
  'E_INTERNAL',
  'E_OPENCLI_NOT_INSTALLED',
  'E_BROWSER_BRIDGE_OFFLINE',
  'E_NOT_LOGGED_IN',
  'E_PLATFORM_CAPTCHA',
  'E_INVALID_URL',
  'E_TIMEOUT',
  'E_UNKNOWN_PARSE',
  'E_VIDEO_NOT_SUPPORTED',
  'E_LLM_RATE_LIMITED',
  'E_LLM_AUTH',
  'E_LLM_PARSE',
  'E_LLM_TIMEOUT',
  'E_DOUBAO_NOT_LOGGED_IN',
  'E_DOUBAO_RATE_LIMITED',
  'E_DISK_FULL',
] as const

export type AppErrorCode = (typeof AppErrorCode)[number]

export const USER_FACING_MESSAGES: Record<AppErrorCode, string> = {
  E_BAD_REQUEST: '请求参数有误',
  E_NOT_FOUND: '笔记不存在',
  E_INTERNAL: '系统错误，请稍后重试',
  E_OPENCLI_NOT_INSTALLED: '未检测到 OpenCLI，请先安装',
  E_BROWSER_BRIDGE_OFFLINE: 'Chrome 扩展未连接',
  E_NOT_LOGGED_IN: '请先在 Chrome 登录目标平台',
  E_PLATFORM_CAPTCHA: '目标页面有验证，请手动通过后重试',
  E_INVALID_URL: '链接格式不对或已失效',
  E_TIMEOUT: '操作超时，请重试',
  E_UNKNOWN_PARSE: '抽取失败',
  E_VIDEO_NOT_SUPPORTED: '暂不支持视频笔记',
  E_LLM_RATE_LIMITED: 'LLM 限流，稍后重试或切换模型',
  E_LLM_AUTH: 'API Key 无效',
  E_LLM_PARSE: '生成结果异常，请重试',
  E_LLM_TIMEOUT: '生成超时，请重试',
  E_DOUBAO_NOT_LOGGED_IN: '请在 Chrome 登录 doubao.com',
  E_DOUBAO_RATE_LIMITED: '豆包生成限流，建议自配图',
  E_DISK_FULL: '磁盘空间不足',
}

export class AppError extends Error {
  code: AppErrorCode
  recoverable: boolean
  constructor(code: AppErrorCode, message?: string, recoverable = false) {
    super(message ?? USER_FACING_MESSAGES[code])
    this.code = code
    this.recoverable = recoverable
    this.name = 'AppError'
  }
}

export function isAppError(err: unknown): err is AppError {
  return err instanceof AppError
}

export function toUserMessage(err: unknown): { code: string; message: string; recoverable: boolean } {
  if (isAppError(err)) {
    return { code: err.code, message: err.message, recoverable: err.recoverable }
  }
  if (err instanceof Error) {
    return { code: 'E_INTERNAL', message: USER_FACING_MESSAGES.E_INTERNAL, recoverable: false }
  }
  return { code: 'E_INTERNAL', message: USER_FACING_MESSAGES.E_INTERNAL, recoverable: false }
}
