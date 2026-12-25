// Cloudflare static assets ignore Range requests, but iPhone needs them to play and seek audio.
// Only /music/* runs this (see wrangler.jsonc). Everything else is served as plain files.
export default {
  async fetch(request, env) {
    const range = request.headers.get('Range');
    const headers = new Headers(request.headers);
    headers.delete('Range');
    const asset = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers }));
    const type = asset.headers.get('Content-Type') ?? '';
    if (!asset.ok || !type.startsWith('audio/')) return asset;

    const out = new Headers(asset.headers);
    out.set('Accept-Ranges', 'bytes');
    // Set here, not in _headers: /music/* there would also cache the song pages.
    out.set('Cache-Control', 'public, max-age=86400');
    const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
    if (request.method !== 'GET' || !match || (!match[1] && !match[2])) {
      return new Response(asset.body, { status: asset.status, headers: out });
    }

    const data = await asset.arrayBuffer();
    const size = data.byteLength;
    const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    }
    out.set('Content-Range', `bytes ${start}-${end}/${size}`);
    out.set('Content-Length', String(end - start + 1));
    return new Response(data.slice(start, end + 1), { status: 206, headers: out });
  },
};
