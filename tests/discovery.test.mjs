// robots.txt, sitemap.xml and llms.txt: what search engines and AI services read. Public pages only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { read, exists, routes, languages, fileOf, visibleText, publicRecords } from './support.mjs';

const site = 'https://www.sportique.biz/';
// The institution portal is a sign-in entrance: people reach it from the menu, it is not listed for search.
const listed = routes.filter(route => route !== 'institutions/');
const urls = text => [...text.matchAll(/https?:\/\/[^\s<>")]+/g)].map(match => match[0]);
const privatePlaces = /org\.sportique|admin\.|auth\.|login|workspace|onboarding|invite|join|institutions|yakson|약손|404|scripts\/|tests\/|public-records/i;

test('robots.txt lets crawlers in, names the sitemap and gives no private path away', () => {
  assert.deepEqual(read('robots.txt').split('\n').filter(line => line && !line.startsWith('#')), ['User-agent: *', 'Allow: /', `Sitemap: ${site}sitemap.xml`]);
});

test('sitemap.xml lists exactly the public pages in both languages', () => {
  const xml = read('sitemap.xml');
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset '));
  const found = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual([...found].sort(), languages.flatMap(({ prefix }) => listed.map(route => `${site}${prefix}${route}`)).sort());
  assert.equal(new Set(found).size, found.length);
  assert.doesNotMatch(xml, privatePlaces);
  assert.doesNotMatch(xml, /<lastmod>/, 'no made-up dates');
  for (const url of found) {
    const path = url.slice(site.length);
    const page = read(fileOf('', path));
    assert.ok(page.includes(`<link rel="canonical" href="${url}">`), `${url} is its own canonical`);
    assert.doesNotMatch(page, /name="robots" content="noindex/, url);
  }
  // Each page names both languages, so a search engine can pair them.
  assert.equal([...xml.matchAll(/hreflang="ko"/g)].length, found.length);
  assert.equal([...xml.matchAll(/hreflang="en"/g)].length, found.length);
});

test('llms.txt says what the company does and matches the status each product page shows', () => {
  const text = read('llms.txt');
  assert.match(text, /^# SportiQue\n\n> SportiQue는 UniQdata를 통해 흩어진 개인 건강기록을 한곳에 모아 정리하고, 개인이 그 기록을 일상에서 활용하고 동의한 용도로 공유할 수 있게 합니다\.\n/);
  for (const product of publicRecords.products) {
    const line = text.split('\n').find(row => row.startsWith(`- [${product.name}](${site}products/${product.id}/)`));
    assert.ok(line, product.name);
    const status = line.match(/\((서비스 중|개발 중|준비 중)\)/)?.[1];
    assert.ok(status, `${product.name} has a status`);
    assert.ok(visibleText(read(`products/${product.id}/index.html`)).includes(`${product.name} ${status} `), `${product.name}: ${status}`);
  }
  assert.doesNotMatch(text, privatePlaces);
  assert.doesNotMatch(text, /[₩$]\s?\d|\d\s?원|가격|요금|price/i, 'no price');
  for (const url of urls(text).filter(url => url.startsWith(site))) assert.ok(exists(fileOf('', url.slice(site.length))), `${url} exists`);
});
