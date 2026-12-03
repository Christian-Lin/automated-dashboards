#!/usr/bin/env node
// Adds or refreshes the Content-Security-Policy <meta> tag in each dashboard page.
// Inline <script> blocks are allowed by their SHA-256 hash, so re-run this after editing any
// inline script (the Alexa build runs it automatically):
//
//   node tools/update-csp.js            # every published page
//   node tools/update-csp.js path.html  # specific pages
//
// No dependencies; needs Node 16+.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const pages = process.argv.slice(2).length
  ? process.argv.slice(2).map((p) => path.resolve(p))
  : ['index.html', 'alexa-review-insights/index.html', 'sales-performance-2025/index.html', 'walmart-store-review/index.html']
      .map((p) => path.join(root, p));

const META_RE = /[ \t]*<meta http-equiv="Content-Security-Policy" content="[^"]*">\r?\n/;
// Inline scripts the browser executes. JSON data blocks (type="application/json") are not
// executed, so CSP doesn't apply to them and they need no hash.
const SCRIPT_RE = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;

for (const file of pages) {
  let html = fs.readFileSync(file, 'utf8').replace(META_RE, '');
  const hashes = [];
  for (const m of html.matchAll(SCRIPT_RE)) {
    const type = (m[1].match(/\btype="([^"]*)"/) || [])[1];
    if (type && !/^(text|application)\/(javascript|ecmascript)$|^module$/.test(type)) continue;
    // Hash the LF form: Git stores (and GitHub Pages serves) LF even when a Windows checkout has CRLF.
    const body = m[2].replace(/\r\n/g, '\n');
    hashes.push(`'sha256-${crypto.createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  const usesCdn = /<script[^>]+src="https:\/\/cdnjs\.cloudflare\.com\//.test(html);
  const usesFonts = html.includes('https://fonts.googleapis.com/');
  const policy = [
    "default-src 'none'",
    `script-src ${["'self'", usesCdn && 'https://cdnjs.cloudflare.com/ajax/libs/', ...hashes].filter(Boolean).join(' ')}`,
    // Charts set inline style attributes from script, so inline styles stay allowed.
    `style-src 'self' 'unsafe-inline'${usesFonts ? ' https://fonts.googleapis.com' : ''}`,
    `font-src 'self'${usesFonts ? ' https://fonts.gstatic.com' : ''}`,
    "img-src 'self' data:",
    "base-uri 'none'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">\n`;
  // Right after the viewport meta, so it sits before every script and stylesheet.
  const anchor = html.match(/<meta name="viewport"[^>]*>\r?\n/);
  if (!anchor) throw new Error(`${file}: no viewport <meta> to anchor the policy`);
  html = html.replace(anchor[0], anchor[0] + meta);
  fs.writeFileSync(file, html);
  console.log(`${path.relative(root, file)}: ${hashes.length} inline script hash(es)`);
}
