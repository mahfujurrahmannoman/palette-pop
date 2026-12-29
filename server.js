import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/palette.js', ['palette.js', 'text/javascript; charset=utf-8']],
  ['/mark.svg', ['mark.svg', 'image/svg+xml']]
].map(([path, [filename, type]]) => [path, {type, data: readFileSync(new URL(filename, import.meta.url))}]));
files.set('/health', {type:'text/plain', data:Buffer.from('ok')});

export function makeServer() {
  return createServer({maxHeaderSize: 8192, requestTimeout: 15000}, (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
    if (!['GET','HEAD'].includes(req.method)) {
      res.writeHead(405, {Allow:'GET, HEAD'}).end();
      return;
    }
    const item = files.get(req.url.split('?', 1)[0]);
    if (!item) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, {'Content-Type':item.type, 'Content-Length':item.data.length, 'Cache-Control':'no-cache'});
    res.end(req.method === 'HEAD' ? undefined : item.data);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port');
  makeServer().listen(port, '0.0.0.0', () => console.info('Palette Pop listening on port', port));
}
