/**
 * GET /api/docs
 * Swagger API 文档页面：返回内嵌 OpenAPI 3.1.0 规范的 Swagger UI HTML 页面
 *
 * 响应：text/html; charset=utf-8
 */
export async function GET() {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>小红书笔记智能生成助手 API 文档</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({
      spec: ${JSON.stringify(openApiSpec)},
      dom_id: '#swagger-ui',
    });
  </script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

const openApiSpec = {
  openapi: '3.1.0',
  info: { title: '小红书笔记智能生成助手 API', version: '1.0.0', description: '本地单机版 REST + SSE 接口' },
  servers: [{ url: 'http://localhost:3000/api' }],
  paths: {
    '/generate': {
      post: {
        summary: 'SSE 主流程：识别 → 抽取 → 生成',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  input: { type: 'string' },
                  options: {
                    type: 'object',
                    properties: {
                      regenerate: { type: 'string', enum: ['all', 'title', 'body', 'tags', 'none'] },
                      noteId: { type: 'string' },
                      imageCount: { type: 'number' },
                      skipAiImage: { type: 'boolean' },
                    },
                  },
                },
                required: ['input'],
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'SSE stream',
            content: {
              'text/event-stream': {
                schema: {
                  type: 'string',
                  example: 'event: progress\ndata: {"phase":"detect","sourceType":"topic"}\n\n',
                },
              },
            },
          },
        },
      },
    },
    '/generate/rewrite': {
      post: {
        summary: 'SSE 段落局部重写',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  noteId: { type: 'string' },
                  selectedText: { type: 'string' },
                  surroundingContext: { type: 'string' },
                  prompt: { type: 'string' },
                },
                required: ['noteId', 'selectedText'],
              },
            },
          },
        },
        responses: { '200': { description: 'SSE stream' } },
      },
    },
    '/notes': {
      get: {
        summary: '历史笔记列表',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
          { name: 'sourceType', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: '笔记列表' } },
      },
      delete: {
        summary: '清空所有历史笔记',
        responses: { '200': { description: '删除数量' } },
      },
    },
    '/notes/{id}': {
      get: {
        summary: '单条笔记详情',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: '笔记详情' }, '404': { description: '笔记不存在' } },
      },
      patch: {
        summary: '更新笔记',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  body: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  coverImage: { type: 'string', nullable: true },
                  images: { type: 'array', items: { type: 'string' } },
                  status: { type: 'string', enum: ['draft', 'finalized'] },
                },
              },
            },
          },
        },
        responses: { '200': { description: '更新后的笔记' } },
      },
      delete: {
        summary: '删除单条笔记',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: '删除成功' } },
      },
    },
    '/notes/{id}/export': {
      get: {
        summary: '导出单条笔记 zip',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'application/zip' } },
      },
    },
    '/export-all': {
      get: {
        summary: '导出全部数据 zip',
        responses: { '200': { description: 'application/zip' } },
      },
    },
    '/healthz': {
      get: {
        summary: '系统健康检查',
        responses: { '200': { description: '健康状态' } },
      },
    },
    '/healthz/platforms': {
      get: {
        summary: '各平台登录态检查',
        responses: { '200': { description: '登录状态' } },
      },
    },
    '/stats': {
      get: {
        summary: '使用统计',
        responses: { '200': { description: '统计数据' } },
      },
    },
    '/settings': {
      get: {
        summary: '获取当前配置',
        responses: { '200': { description: '配置对象' } },
      },
      put: {
        summary: '更新配置',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  llm: {
                    type: 'object',
                    properties: {
                      provider: { type: 'string' },
                      baseUrl: { type: 'string' },
                      model: { type: 'string' },
                      apiKey: { type: 'string' },
                    },
                  },
                  paths: { type: 'object', properties: { dataDir: { type: 'string' } } },
                },
              },
            },
          },
        },
        responses: { '200': { description: '更新后的配置' } },
      },
    },
    '/settings/test-llm': {
      post: {
        summary: '测试 LLM 连通性',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  provider: { type: 'string' },
                  baseUrl: { type: 'string' },
                  model: { type: 'string' },
                  apiKey: { type: 'string' },
                },
                required: ['provider', 'baseUrl', 'model', 'apiKey'],
              },
            },
          },
        },
        responses: { '200': { description: '连通测试结果' } },
      },
    },
    '/images/{path}': {
      get: {
        summary: '图片静态文件代理',
        parameters: [{ name: 'path', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: '图片二进制' } },
      },
    },
  },
};
