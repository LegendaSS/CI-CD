import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createTaskStore } from './database.js'

const rootDirectory = fileURLToPath(new URL('../', import.meta.url))
const distDirectory = resolve(rootDirectory, 'dist')
const maxRequestSize = 1024 * 1024
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(body))
}

async function readJson(request) {
  let body = ''

  for await (const chunk of request) {
    body += chunk
    if (Buffer.byteLength(body) > maxRequestSize) {
      throw new HttpError(413, 'Запит завеликий')
    }
  }

  try {
    return JSON.parse(body)
  } catch {
    throw new HttpError(400, 'Некоректний JSON')
  }
}

async function handleApi(request, response, url, tasks) {
  if (url.pathname === '/health' && request.method === 'GET') {
    await tasks.health()
    sendJson(response, 200, { status: 'ok' })
    return
  }

  if (url.pathname === '/api/tasks' && request.method === 'GET') {
    sendJson(response, 200, await tasks.list())
    return
  }

  if (url.pathname === '/api/tasks' && request.method === 'POST') {
    const body = await readJson(request)
    const title = typeof body?.title === 'string' ? body.title.trim() : ''

    if (!title || title.length > 200) {
      throw new HttpError(400, 'Назва завдання має містити від 1 до 200 символів')
    }

    sendJson(response, 201, await tasks.create(title))
    return
  }

  const taskMatch = url.pathname.match(/^\/api\/tasks\/(\d+)$/)
  if (taskMatch && request.method === 'PATCH') {
    const body = await readJson(request)
    if (typeof body?.done !== 'boolean') {
      throw new HttpError(400, 'Поле done має бути логічним значенням')
    }

    const task = await tasks.setDone(Number(taskMatch[1]), body.done)
    if (!task) {
      throw new HttpError(404, 'Завдання не знайдено')
    }

    sendJson(response, 200, task)
    return
  }

  throw new HttpError(404, 'Маршрут не знайдено')
}

async function serveBuiltFile(request, response, url) {
  let requestedPath
  try {
    requestedPath = decodeURIComponent(url.pathname)
  } catch {
    response.writeHead(400).end()
    return
  }

  const filePath = resolve(distDirectory, `.${requestedPath}`)
  if (!filePath.startsWith(`${distDirectory}${sep}`) && filePath !== distDirectory) {
    response.writeHead(404).end()
    return
  }

  let targetPath = filePath
  try {
    if (!(await stat(targetPath)).isFile()) {
      targetPath = resolve(distDirectory, 'index.html')
    }
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error
    if (extname(requestedPath)) {
      response.writeHead(404).end()
      return
    }
    targetPath = resolve(distDirectory, 'index.html')
  }

  const contentType = mimeTypes[extname(targetPath)] ?? 'application/octet-stream'
  response.writeHead(200, { 'Content-Type': contentType })
  if (request.method === 'HEAD') {
    response.end()
    return
  }
  createReadStream(targetPath).pipe(response)
}

function getArgument(name, fallback) {
  const index = process.argv.indexOf(name)
  return index === -1 ? fallback : process.argv[index + 1] ?? fallback
}

async function start() {
  const tasks = await createTaskStore()
  const isProduction = process.env.NODE_ENV === 'production'
    || process.argv.includes('--production')
  let vite

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`)

    try {
      if (url.pathname === '/health' || url.pathname.startsWith('/api/')) {
        await handleApi(request, response, url, tasks)
      } else if (isProduction) {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          response.writeHead(405).end()
          return
        }
        await serveBuiltFile(request, response, url)
      } else {
        vite.middlewares(request, response, (error) => {
          if (error) {
            console.error(error)
            if (!response.headersSent) response.writeHead(500)
            response.end('Внутрішня помилка сервера')
          } else if (!response.writableEnded) {
            response.writeHead(404).end()
          }
        })
      }
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500
      if (status === 500) console.error(error)
      if (!response.headersSent) {
        sendJson(response, status, {
          error: status === 500 ? 'Внутрішня помилка сервера' : error.message,
        })
      } else {
        response.end()
      }
    }
  })

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite')
    vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server },
      },
      appType: 'spa',
    })
    server.on('close', () => vite.close())
  }

  const host = getArgument('--host', process.env.HOST ?? '127.0.0.1')
  const port = Number(getArgument('--port', process.env.PORT ?? '5173'))
  server.listen(port, host, () => {
    console.log(`Focus dashboard running at http://${host}:${port}`)
  })

  server.on('close', () => {
    tasks.close().catch((error) => console.error('Failed to close PostgreSQL pool', error))
  })
}

start().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
