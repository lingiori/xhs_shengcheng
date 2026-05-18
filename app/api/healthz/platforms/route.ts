import { callOpenCli } from '@/lib/opencli'

export async function GET() {
  const platforms = { xiaohongshu: false, ali1688: false, doubao: false }

  try {
    const list = await callOpenCli(['list'])
    if (list.includes('xiaohongshu')) platforms.xiaohongshu = true
    if (list.includes('1688')) platforms.ali1688 = true
    if (list.includes('doubao')) platforms.doubao = true
  } catch {
    // ignore
  }

  return Response.json({
    ok: true,
    data: {
      xiaohongshu: { loggedIn: platforms.xiaohongshu },
      ali1688: { loggedIn: platforms.ali1688 },
      doubao: { loggedIn: platforms.doubao },
    },
  })
}
