// Cloudflare Worker in front of the static site.
//
// Requests to /files/* are served from the R2 bucket bound as FILES (PDFs, posters, slides...),
// so large binaries stay out of git and out of the site build. wrangler.jsonc routes only
// /files/* here (assets.run_worker_first); everything else is served straight from ./dist.
//
// Upload a file:  npx wrangler r2 object put personal-website-files/<key> --file <path> --remote
// It is then at   /files/<key>

const FILES_PREFIX = '/files/';

export default {
  /**
   * @param {Request} request
   * @param {{ FILES: any, ASSETS: { fetch: (request: Request) => Promise<Response> } }} env
   */
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith(FILES_PREFIX)) {
      return serveFile(request, env.FILES, decodeURIComponent(url.pathname.slice(FILES_PREFIX.length)));
    }
    return env.ASSETS.fetch(request);
  },
};

/**
 * Serves one R2 object, with caching headers, conditional requests (ETag) and byte ranges
 * (PDF viewers fetch large files in ranges).
 */
async function serveFile(request, bucket, key) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  if (!key) return notFound();

  const object =
    request.method === 'HEAD'
      ? await bucket.head(key)
      : await bucket.get(key, { range: request.headers, onlyIf: request.headers });
  if (!object) return notFound();

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('accept-ranges', 'bytes');
  headers.set('cache-control', 'public, max-age=3600');
  // Open in the browser (e.g. the PDF viewer) rather than forcing a download.
  if (!headers.has('content-disposition')) headers.set('content-disposition', 'inline');

  if (request.method === 'HEAD') {
    headers.set('content-length', String(object.size));
    return new Response(null, { headers });
  }

  // A failed precondition (e.g. If-None-Match matched) returns the object without a body.
  if (!('body' in object) || !object.body) {
    return new Response(null, { status: 304, headers });
  }

  const range = request.headers.has('range') ? byteRange(object) : null;
  if (range) {
    headers.set('content-range', `bytes ${range.start}-${range.end}/${object.size}`);
    headers.set('content-length', String(range.end - range.start + 1));
    return new Response(object.body, { status: 206, headers });
  }

  headers.set('content-length', String(object.size));
  return new Response(object.body, { headers });
}

/** The byte range R2 actually returned, if the request asked for one. */
function byteRange(object) {
  const r = object.range;
  if (!r) return null;
  if (r.suffix !== undefined) return { start: Math.max(0, object.size - r.suffix), end: object.size - 1 };
  const start = r.offset ?? 0;
  const end = r.length !== undefined ? start + r.length - 1 : object.size - 1;
  if (start === 0 && end === object.size - 1) return null; // whole file
  return { start, end };
}

function notFound() {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
}
