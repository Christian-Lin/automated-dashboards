// Precompile the Alexa dashboard: Tailwind Play CDN -> inlined static CSS, in-browser Babel -> compiled JS.
// Usage: node build.js <input.html> <output.html>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const babel = require('@babel/core');

const [src, out] = process.argv.slice(2);
let html = fs.readFileSync(src, 'utf8');

// 1. Compile the JSX block (classic runtime, same as Babel standalone's "react" preset).
const jsxRe = /<script type="text\/babel" data-presets="react">([\s\S]*?)<\/script>/;
const jsx = html.match(jsxRe);
if (!jsx) throw new Error('text/babel block not found');
const compiled = babel.transformSync(jsx[1], {
  presets: [[require.resolve('@babel/preset-react'), { runtime: 'classic' }]],
  babelrc: false, configFile: false, compact: false, comments: false,
}).code;
html = html.replace(jsxRe, () => '<script>\n' + compiled.replace(/<\/script/gi, '<\\/script') + '\n</script>');

// 2. Drop the Babel standalone script.
const babelTag = /<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/babel-standalone\/[^"]+"[^>]*><\/script>\r?\n?/;
if (!babelTag.test(html)) throw new Error('babel tag not found');
html = html.replace(babelTag, '');

// 3. Build Tailwind with the page's own config, scanning the original page (markup + JSX class names).
const cdnTag = /<script src="https:\/\/cdn\.tailwindcss\.com\/[^"]+"><\/script>\r?\n<script>\r?\n\s*tailwind\.config = ([\s\S]*?);\r?\n<\/script>\r?\n/;
const cfg = html.match(cdnTag);
if (!cfg) throw new Error('tailwind cdn/config not found');
const dir = __dirname;
fs.writeFileSync(path.join(dir, 'tw.config.js'),
  `module.exports = Object.assign(${cfg[1]}, { content: [${JSON.stringify(path.resolve(src))}] });\n`);
fs.writeFileSync(path.join(dir, 'tw.in.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
execFileSync(process.execPath, [require.resolve('tailwindcss/lib/cli.js'), '-c', 'tw.config.js', '-i', 'tw.in.css', '-o', 'tw.out.css', '--minify'], { cwd: dir, stdio: 'inherit' });
const css = fs.readFileSync(path.join(dir, 'tw.out.css'), 'utf8');
html = html.replace(cdnTag, '');
// The Play CDN appends its <style> at the end of <head>, after the page's own styles; keep that order.
html = html.replace('</head>', () => '<style>/* Tailwind CSS v3.4.17, precompiled | MIT License | https://tailwindcss.com */\n' + css + '\n</style>\n</head>');

fs.writeFileSync(out, html);
console.log('ok', { jsxIn: jsx[1].length, jsOut: compiled.length, css: css.length });
