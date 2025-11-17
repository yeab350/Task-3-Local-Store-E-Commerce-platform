const express = require('express');
const router = express.Router();
const http = require('http');
const https = require('https');
const { URL } = require('url');

// very small image proxy to avoid hotlink restrictions
const ALLOWED_HOSTS = new Set([
  'source.unsplash.com',
  'images.unsplash.com',
  'upload.wikimedia.org',
  'picsum.photos',
  'images.pexels.com',
  'i.ibb.co',
  'img.freepik.com',
  'www.freepik.com',
  'cdn.pixabay.com',
  'images.unsplash.com',
  'source.unsplash.com'
]);

router.get('/', async (req, res) => {
  try {
    const u = req.query.u;
    if (!u) return res.status(400).json({ message: 'Missing url parameter ?u=' });

    // Follow up to 3 redirects
    proxyFetch(u, 0, res);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

function proxyFetch(targetUrl, depth, res) {
  if (depth > 3) return res.status(508).json({ message: 'Too many redirects' });
  let parsed;
  try {
    parsed = new URL(targetUrl);
  } catch {
    return res.status(400).json({ message: 'Invalid URL' });
  }
  if (!ALLOWED_HOSTS.has(parsed.hostname)) {
    return res.status(403).json({ message: 'Host not allowed' });
  }
  const client = parsed.protocol === 'http:' ? http : https;
  const req = client.request(
    parsed,
    { method: 'GET', headers: { 'User-Agent': 'LocalStoreImageProxy/1.0 (+https://localhost)' } },
    (upstream) => {
      if (
        upstream.statusCode &&
        upstream.statusCode >= 300 &&
        upstream.statusCode < 400 &&
        upstream.headers.location
      ) {
        const redirected = new URL(upstream.headers.location, parsed);
        return proxyFetch(redirected.toString(), depth + 1, res);
      }
      streamResponse(upstream, res);
    }
  );
  req.on('error', () => res.status(502).json({ message: 'Upstream fetch failed' }));
  req.end();
}

function streamResponse(upstream, res) {
  if (upstream.statusCode && upstream.statusCode >= 400) {
    res.status(upstream.statusCode).end();
    return;
  }
  const ct = upstream.headers['content-type'] || 'image/jpeg';
  res.setHeader('Content-Type', ct);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  upstream.pipe(res);
}

module.exports = router;
