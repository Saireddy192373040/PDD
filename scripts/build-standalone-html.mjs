import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist-single');
const assetsDir = path.join(distDir, 'assets');

const files = fs.readdirSync(assetsDir);
const cssFile = files.find((f) => f.endsWith('.css'));
const jsFile = files.find((f) => f.endsWith('.js'));

if (!jsFile) {
  throw new Error('Standalone JS bundle not found in dist-single/assets');
}

const cssContent = cssFile ? fs.readFileSync(path.join(assetsDir, cssFile), 'utf8') : '';
const jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8').replace(/<\/script>/gi, '<\\/script>');

function buildHtml(isMobileShell) {
  const bootFlag = isMobileShell ? '<script>window.__FARM2FORK_MOBILE_SHELL__ = true;</script>' : '';
  const titleSuffix = isMobileShell ? 'Mobile App (Royal Indigo Edition)' : 'Web & Mobile Platform (Royal Indigo Edition)';
  return `<!doctype html>
<html lang="en" data-theme="royal-indigo" data-mode="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Farm2Fork 🇮🇳 — ${titleSuffix}</title>
    <meta name="description" content="Farm2Fork — National AI Agriculture, IoT Telemetry, Seasonal Demand Map & Digital Mandi" />
    <meta name="theme-color" content="#4f46e5" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap"
      rel="stylesheet"
    />
    <style>${cssContent}</style>
  </head>
  <body>
    <div id="root"></div>
    ${bootFlag}
    <script>${jsContent}</script>
  </body>
</html>
`;
}

const webOut = path.resolve('Farm2Fork_App.html');
const mobileOut = path.resolve('Farm2Fork_Mobile_App.html');

const webHtml = buildHtml(false);
const mobileHtml = buildHtml(true);

fs.writeFileSync(webOut, webHtml, 'utf8');
fs.writeFileSync(mobileOut, mobileHtml, 'utf8');

console.log(`✅ Built Web HTML: ${webOut} (${(Buffer.byteLength(webHtml) / 1024).toFixed(1)} KB)`);
console.log(`✅ Built Mobile HTML: ${mobileOut} (${(Buffer.byteLength(mobileHtml) / 1024).toFixed(1)} KB)`);
