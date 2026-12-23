import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';

const portArg = process.argv.indexOf('--port');
const port = portArg === -1 ? 3100 : Number(process.argv[portArg + 1]);
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').trim().replace(/\/+$/, '');
const root = resolve('out');

const types = new Map<string, string>([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.webmanifest', 'application/manifest+json; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.woff2', 'font/woff2'],
  ['.wasm', 'application/wasm'],
  ['.pagefind', 'application/octet-stream'],
  ['.pf_meta', 'application/octet-stream'],
  ['.pf_index', 'application/octet-stream'],
  ['.pf_filter', 'application/octet-stream'],
  ['.pf_fragment', 'application/octet-stream'],
]);

function contentTypeOf(file: string): string {
  return types.get(extname(file)) ?? 'application/octet-stream';
}

function resolveFile(pathname: string): string | null {
  let relative = pathname;
  if (basePath) {
    if (relative === basePath) relative = '/';
    else if (relative.startsWith(`${basePath}/`)) {
      relative = relative.slice(basePath.length);
    } else {
      return null;
    }
  }
  let file = join(root, normalize(relative.replace(/^[\\/]+/, '')));
  if (file !== root && !file.startsWith(`${root}${sep}`)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) {
    file = join(file, 'index.html');
  }
  if (!existsSync(file) && !relative.endsWith('/')) {
    if (existsSync(`${file}.html`)) file = `${file}.html`;
    else if (existsSync(join(file, 'index.html'))) file = join(file, 'index.html');
  }
  return existsSync(file) ? file : null;
}

async function sendFile(response: ServerResponse, file: string): Promise<void> {
  response.writeHead(200, { 'Content-Type': contentTypeOf(file) });
  try {
    await pipeline(createReadStream(file), response);
  } catch {
    response.destroy();
  }
}

async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
  let url: URL;
  try {
    url = new URL(request.url ?? '/', 'http://localhost');
  } catch {
    response.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Bad Request');
    return;
  }
  let pathname: string;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    pathname = url.pathname;
  }
  const file = resolveFile(pathname);
  if (file) {
    if (request.method === 'HEAD') {
      response.writeHead(200, { 'Content-Type': contentTypeOf(file) });
      response.end();
      return;
    }
    await sendFile(response, file);
    return;
  }
  const notFound = join(root, '404.html');
  response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  if (request.method === 'HEAD' || !existsSync(notFound)) {
    response.end();
    return;
  }
  try {
    await pipeline(createReadStream(notFound), response);
  } catch {
    response.destroy();
  }
}

const server = createServer((request, response) => {
  void handle(request, response).catch(() => response.destroy());
});

server.listen(port, '127.0.0.1', () => {
  const address = server.address();
  const actualPort = address !== null && typeof address === 'object' ? address.port : port;
  console.log(`serving out/ at http://127.0.0.1:${actualPort}${basePath || ''}/`);
});
