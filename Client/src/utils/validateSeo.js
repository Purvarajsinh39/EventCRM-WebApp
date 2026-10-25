/**
 * Automated SEO and Sitemap Validation Test Suite for EventCRM
 * Verifies robots.txt rules, sitemap.xml structure, canonical URLs,
 * and structured data schema integrity.
 */

const fs = require('fs');
const path = require('path');

const CLIENT_DIR = path.resolve(__dirname, '..', '..');
const PUBLIC_DIR = path.join(CLIENT_DIR, 'public');
const BUILD_DIR = path.join(CLIENT_DIR, 'build');

const CANONICAL_ORIGIN = 'https://event-crm-web-app.vercel.app';

const INDEXABLE_PUBLIC_ROUTES = [
  '/',
  '/about',
  '/contact',
  '/help',
  '/api-docs',
  '/privacy',
  '/terms'
];

const PRIVATE_DISALLOWED_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/verify-otp',
  '/book',
  '/dashboard',
  '/events',
  '/attendees',
  '/subscription',
  '/settings',
  '/scanners',
  '/announcements',
  '/scanner-waiting',
  '/scanner-dashboard'
];

let errors = [];
let passed = 0;

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
    console.error(`❌ FAIL: ${message}`);
  } else {
    passed++;
    console.log(`✅ PASS: ${message}`);
  }
}

console.log('\n--- Running EventCRM Technical SEO Verification Suite ---\n');

// 1. Robots.txt Validation
const robotsPath = path.join(PUBLIC_DIR, 'robots.txt');
assert(fs.existsSync(robotsPath), 'Client/public/robots.txt must exist');
if (fs.existsSync(robotsPath)) {
  const robotsContent = fs.readFileSync(robotsPath, 'utf8');
  assert(robotsContent.includes('User-agent: *'), 'robots.txt specifies User-agent: *');
  assert(robotsContent.includes(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`), 'robots.txt specifies canonical sitemap declaration');
  assert(robotsContent.includes('Disallow: /dashboard'), 'robots.txt disallows /dashboard');
  assert(robotsContent.includes('Disallow: /login'), 'robots.txt disallows /login');
  assert(robotsContent.includes('Disallow: /book'), 'robots.txt disallows /book');
  assert(!robotsContent.includes('Disallow: / \n') && !robotsContent.includes('Disallow: /\r\n'), 'robots.txt does not have blanket Disallow: /');
}

// 2. Sitemap.xml Validation
const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'Client/public/sitemap.xml must exist');
if (fs.existsSync(sitemapPath)) {
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
  assert(sitemapContent.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'sitemap.xml has valid XML declaration');
  assert(sitemapContent.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), 'sitemap.xml has valid urlset namespace');

  // Verify all indexable routes are listed
  INDEXABLE_PUBLIC_ROUTES.forEach(route => {
    const expectedLoc = `<loc>${CANONICAL_ORIGIN}${route === '/' ? '/' : route}</loc>`;
    assert(sitemapContent.includes(expectedLoc), `sitemap.xml includes indexable route: ${expectedLoc}`);
  });

  // Verify no private or auth routes are listed
  PRIVATE_DISALLOWED_ROUTES.forEach(route => {
    assert(!sitemapContent.includes(`<loc>${CANONICAL_ORIGIN}${route}</loc>`), `sitemap.xml excludes private route: ${route}`);
  });
}

// 3. Vercel Configuration Validation
const vercelPath = path.join(CLIENT_DIR, 'vercel.json');
assert(fs.existsSync(vercelPath), 'Client/vercel.json must exist');
if (fs.existsSync(vercelPath)) {
  const vercelContent = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  assert(vercelContent.cleanUrls === true, 'vercel.json enables cleanUrls');
  assert(vercelContent.trailingSlash === false, 'vercel.json normalizes trailingSlash to false');
  assert(Array.isArray(vercelContent.rewrites), 'vercel.json contains SPA rewrites');
}

// 4. Client/public/index.html Static Metadata Validation
const indexPath = path.join(PUBLIC_DIR, 'index.html');
assert(fs.existsSync(indexPath), 'Client/public/index.html must exist');
if (fs.existsSync(indexPath)) {
  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  assert(indexHtml.includes('lang="en"'), 'index.html sets lang="en"');
  assert(indexHtml.includes(`<link rel="canonical" href="${CANONICAL_ORIGIN}/" />`), 'index.html has canonical tag for homepage');
  assert(indexHtml.includes('property="og:title"'), 'index.html contains Open Graph title');
  assert(indexHtml.includes('name="twitter:card"'), 'index.html contains Twitter card');
  assert(indexHtml.includes('"@type": "WebSite"'), 'index.html contains Schema.org WebSite JSON-LD');
  assert(indexHtml.includes('"@type": "SoftwareApplication"'), 'index.html contains Schema.org SoftwareApplication JSON-LD');
}

// 5. Build Verification (if build exists)
if (fs.existsSync(BUILD_DIR)) {
  assert(fs.existsSync(path.join(BUILD_DIR, 'robots.txt')), 'build directory contains robots.txt');
  assert(fs.existsSync(path.join(BUILD_DIR, 'sitemap.xml')), 'build directory contains sitemap.xml');
  assert(fs.existsSync(path.join(BUILD_DIR, 'index.html')), 'build directory contains index.html');
}

console.log(`\nResults: ${passed} assertions passed, ${errors.length} failed.\n`);

if (errors.length > 0) {
  process.exit(1);
} else {
  console.log('🎉 All technical SEO verifications passed successfully!\n');
  process.exit(0);
}
