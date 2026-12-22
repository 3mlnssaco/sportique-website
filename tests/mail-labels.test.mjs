// The subject label of every contact mail link, written out as handed over on 2026-12-22 (not read from scripts/site/mail.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { read, block, count, koreanFiles, englishFiles, fileOf } from './support.mjs';

const ko = '%5B%ED%99%88%ED%8E%98%EC%9D%B4%EC%A7%80%5D%20%EC%8A%A4%ED%8F%AC%ED%8B%B0%ED%81%90%20';
const en = '%5BWebsite%5D%20SportiQue%20';
const ask = '%EB%AC%B8%EC%9D%98';
// null: no subject. The founder's own address has none, and no English label was given for the institution link.
const places = {
  '': { footer: ko + ask, 'contact/': [`${ko}%ED%98%91%EC%97%85%20${ask}`, `${ko}%EC%A0%9C%ED%92%88%20%EC%9D%B4%EC%9A%A9%20${ask}`], 'institutions/': [`${ko}%EA%B8%B0%EA%B4%80%20%EA%B3%84%EC%A0%95%20${ask}`], 'founder/': [null] },
  'en/': { footer: `${en}inquiry`, 'contact/': [`${en}partnership%20inquiry`, `${en}product%20support`], 'institutions/': [null], 'founder/': [null] },
};
const labels = html => [...html.matchAll(/href="mailto:[^"?]+(?:\?subject=([^"]*))?"/g)].map(match => match[1] ?? null);

test('every page carries exactly the mail labels of its place', () => {
  for (const [prefix, files] of [['', koreanFiles], ['en/', englishFiles]]) for (const file of files) {
    const page = read(file), footer = block(page, '<footer');
    assert.equal(labels(page).length, count(page, /mailto:/g), `${file}: every mail link is read`);
    assert.deepEqual(labels(footer), [places[prefix].footer], `${file} footer`);
    const place = ['contact/', 'institutions/', 'founder/'].find(path => file === fileOf(prefix, path));
    assert.deepEqual(labels(page.replace(footer, '')), place ? places[prefix][place] : [], file);
  }
});

test('the Gmail button of each way opens with the same subject as the mail app button', () => {
  for (const prefix of ['', 'en/']) {
    const subjects = [...read(`${prefix}contact/index.html`).matchAll(/href="https:\/\/mail\.google\.com[^"]*&amp;su=([^"]*)"/g)].map(match => match[1]);
    assert.deepEqual(subjects, places[prefix]['contact/'], prefix);
  }
});

test('the institution account link writes to the same mailbox as the product support way', () => {
  for (const prefix of ['', 'en/']) {
    const support = [...read(`${prefix}contact/index.html`).matchAll(/class="way-address">([^<]+)</g)].map(match => match[1])[1];
    assert.match(support, /^[a-z]+@sportique\.biz$/);
    const page = read(`${prefix}institutions/index.html`).replace(block(read(`${prefix}institutions/index.html`), '<footer'), '');
    assert.deepEqual([...page.matchAll(/href="mailto:([^"?]+)/g)].map(match => match[1]), [support], prefix);
  }
});
