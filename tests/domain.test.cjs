const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');

test('production domain is consistent across hosting and SEO discovery', () => {
  const origin = 'https://ramot-getaway.com';
  const html = fs.readFileSync('index.html', 'utf8');
  const d = new JSDOM(html).window.document;
  assert.equal(fs.readFileSync('CNAME', 'utf8').trim(), 'ramot-getaway.com');
  assert.equal(d.querySelector('link[rel="canonical"]').href, origin + '/');
  assert.equal(d.querySelector('meta[property="og:url"]').content, origin + '/');
  for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]'])
    assert.ok(d.querySelector(selector).content.startsWith(origin + '/images/'));
  const structured = d.querySelector('script[type="application/ld+json"]').textContent;
  JSON.parse(structured);
  assert.ok(structured.includes(origin + '/#website'));
  assert.ok(structured.includes(origin + '/#lodging'));
  for (const file of ['index.html', 'sitemap.xml', 'robots.txt'])
    assert.ok(!fs.readFileSync(file, 'utf8').includes('https://ramot-getaway.cohen.network'), file + ' must not advertise old origin');
  assert.ok(fs.readFileSync('robots.txt', 'utf8').includes('Sitemap: ' + origin + '/sitemap.xml'));
  assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes('<loc>' + origin + '/</loc>'));
  assert.ok(html.includes('mailto:ramot-getaway@cohen.network'), 'preserve working email until mail-domain setup is authorized');
});
