/* Defensive tests for the card codec.  Run:  node tests/card.test.js  */
'use strict';
const assert = require('node:assert/strict');
const C = require('../card.js');
const SEP = '\u001f';
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok  ' + name); }
const hex = s => 'c-' + Buffer.from(s, 'utf8').toString('hex');
const b64 = s => 'b-' + Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const round = c => C.readCard('#' + C.encodeCard(c));

t('Korean round-trips', () => {
  const r = round({ to: '할머니', from: '손녀 민지', msg: '보고싶어요\n건강하세요', theme: 'evergreen' });
  assert.deepEqual(r, { status: 'ok', card: { to: '할머니', from: '손녀 민지', msg: '보고싶어요\n건강하세요', theme: 'evergreen' } });
});
t('English round-trips', () => {
  assert.equal(round({ to: 'Sam', from: 'Alex', msg: 'Merry Christmas', theme: 'ember' }).card.msg, 'Merry Christmas');
});
t('emoji round-trip, including joined sequences and flags', () => {
  const msg = '🎄 메리 크리스마스 👨‍👩‍👧‍👦 🇰🇷 ❤️';
  assert.equal(round({ to: '', from: '', msg, theme: 'candle' }).card.msg, msg);
});
t('decomposed Hangul is composed (NFC)', () => {
  const nfd = '한글'.normalize('NFD');
  assert.equal(round({ to: nfd, from: '', msg: nfd, theme: 'ember' }).card.msg, '한글');
});
t('empty message produces no link', () => {
  assert.equal(C.encodeCard({ to: 'a', from: 'b', msg: '', theme: 'ember' }), '');
  assert.equal(C.encodeCard({ to: 'a', from: 'b', msg: ' \n ', theme: 'ember' }), '');
});
t('a link whose message is empty is refused', () => {
  assert.equal(C.readCard(hex(['a', 'b', '   ', '0'].join(SEP))).status, 'bad');
});
t('maximum length is accepted, one more is refused', () => {
  const max = '가'.repeat(C.MAXLEN);
  assert.equal(round({ to: '가'.repeat(20), from: '나'.repeat(20), msg: max, theme: 'crimson' }).card.msg, max);
  assert.equal(C.readCard(hex(['', '', max + '가', '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(hex(['가'.repeat(C.NAMELEN + 1), '', 'hi', '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(hex(['', '나'.repeat(C.NAMELEN + 1), 'hi', '0'].join(SEP))).status, 'bad');
});
t('writing more than the limit is cut on whole characters', () => {
  const c = round({ to: '👨‍👩‍👧‍👦'.repeat(3), from: 'x'.repeat(40), msg: '한'.repeat(119) + '👨‍👩‍👧‍👦', theme: 'ember' }).card;
  assert.equal(c.to, '👨‍👩‍👧‍👦'.repeat(2));               // 7 code points each: two fit in 20, none is split
  assert.equal(c.from, 'x'.repeat(20));
  assert.equal(c.msg, '한'.repeat(119));                 // the family emoji would not fit whole, so it is left out
  assert.ok(C.wellFormed(c.msg));
  assert.equal(C.clip('🎄'.repeat(200), 120), '🎄'.repeat(120));
  assert.equal(C.clip('e\u0301'.repeat(10), 3), 'ééé'); // composed first, then counted
});
t('the separator and other control characters cannot be typed in', () => {
  assert.equal(C.clean('a\u001fb\u0000c\u007fd\u0085e', true), 'abcde');
  assert.equal(C.clean('a\u202eb\u2066c\ufeffd', true), 'abcd');
  assert.equal(C.clean('a\u200eb\u200fc\u061cd', true), 'abcd');
  assert.equal(C.decodeCard(C.encodeCard({ to: 'a'.repeat(C.NAMELEN - 1) + '  z', from: '', msg: 'hi', theme: 'ember' })).to, 'a'.repeat(C.NAMELEN - 1));
  assert.equal(C.clean('line1\r\nline2\rline3', true), 'line1\nline2\nline3');
  assert.equal(C.clean('one\ntwo', false), 'one two');
  assert.equal(C.clean('x\ud83dy', true), 'xy');        // lone surrogate
  const r = round({ to: 'a' + SEP + 'b', from: '', msg: 'hi' + SEP + '3', theme: 'ember' });
  assert.deepEqual(r.card, { to: 'ab', from: '', msg: 'hi3', theme: 'ember' });
});
t('theme is an allowlist', () => {
  assert.equal(C.encodeCard({ to: '', from: '', msg: 'hi', theme: 'constructor' }), '');
  for (const bad of ['4', '-1', '', '00', 'ember', '1e0', ' 1', '__proto__']) assert.equal(C.readCard(hex(['', '', 'hi', bad].join(SEP))).status, 'bad', bad);
  C.THEME_KEYS.forEach((k, i) => assert.equal(C.readCard(hex(['', '', 'hi', String(i)].join(SEP))).card.theme, k));
});
t('field count must be exactly four', () => {
  assert.equal(C.readCard(hex(['', '', 'hi'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(hex(['', '', 'hi', '0', 'x'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(hex('hi')).status, 'bad');
});
t('control characters inside a link are refused, not cleaned', () => {
  assert.equal(C.readCard(hex(['a\u0000', '', 'hi', '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(hex(['', 'a\nb', 'hi', '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(hex(['', '', 'hi\u202e', '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(hex(['', '', 'hi\u0007', '0'].join(SEP))).status, 'bad');
  for (const ch of ['\u061c', '\u200e', '\u200f']) assert.equal(C.readCard(hex(['', '', 'hi' + ch, '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard('c-efbbbf78' + '1f1f6869' + '1f30').status, 'bad');   // leading BOM is refused, not stripped
});
t('malformed encodings are refused', () => {
  for (const h of ['c-', 'b-', 'c-abc', 'c-zz', 'c-ABCD', 'c-41 42', 'b-!!!!', 'b-a', 'b-a+b/', 'c-' + 'ff'.repeat(10), 'c-c328', 'c-eda080', 'b-_w', 'c-%41'])
    assert.equal(C.readCard(h).status, 'bad', h);
});
t('oversized input is refused before decoding', () => {
  const huge = 'c-' + '41'.repeat(5e6);
  const t0 = process.hrtime.bigint(); assert.equal(C.readCard(huge).status, 'bad');
  assert.ok(Number(process.hrtime.bigint() - t0) < 5e6, 'must be constant time');
  assert.equal(C.readCard('b-' + 'A'.repeat(C.MAX_HASH)).status, 'bad');
  assert.equal(C.readCard('c-' + '41'.repeat(C.MAX_BYTES + 1)).status, 'bad');
});
t('things that are not cards are ignored, not errors', () => {
  for (const h of ['', '#', '#about', 'top', '#:~:text=hi']) assert.equal(C.readCard(h).status, 'none', h);
  for (const h of [null, undefined, 42, {}, []]) assert.equal(C.readCard(h).status, 'none');
});
t('markup and URLs come back as plain text', () => {
  const msg = '<img src=x onerror=alert(1)> https://evil.example/?a=1 javascript:alert(1)';
  assert.equal(round({ to: '<b>', from: '"><script>', msg, theme: 'ember' }).card.msg, msg);
});
t('links made by earlier versions still open', () => {
  const old = { to: '할머니', from: '손녀 민지', msg: '보고싶어요\n건강하세요 🎄', theme: 'evergreen' };
  assert.deepEqual(C.readCard(C.encodeCardHex(old)).card, old);                       // hex form used on claude.ai
  assert.deepEqual(C.readCard(b64([old.to, old.from, old.msg, '0'].join(SEP))).card, old);   // base64 form used on GitHub Pages
  assert.deepEqual(C.readCard('#c-1f1f4d6572727920436872697374 6d6173'.replace(' ', '') + '1f33').card, { to: '', from: '', msg: 'Merry Christmas', theme: 'ember' });
  ['0', '1', '2', '3'].forEach(i => assert.equal(C.readCard(hex(['', '', 'x', i].join(SEP))).status, 'ok'));
});
t('fuzz: random input never throws and never yields an out-of-range card', () => {
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = 0; i < 20000; i++) {
    const len = Math.floor(rnd() * 80), bytes = Buffer.alloc(len); for (let k = 0; k < len; k++) bytes[k] = rnd() < 0.15 ? 0x1f : Math.floor(rnd() * 256);
    const h = (rnd() < 0.5 ? 'c-' + bytes.toString('hex') : 'b-' + bytes.toString('base64url'));
    const r = C.readCard(rnd() < 0.2 ? h.slice(0, Math.floor(rnd() * h.length)) : h);
    if (r.status === 'ok') { assert.ok(C.cpLen(r.card.msg) <= C.MAXLEN && C.cpLen(r.card.to) <= C.NAMELEN && C.cpLen(r.card.from) <= C.NAMELEN); assert.ok(C.THEME_KEYS.includes(r.card.theme)); assert.ok(C.wellFormed(r.card.msg)); }
  }
});
console.log('\n' + n + ' groups passed');
