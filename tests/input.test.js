/* Characterization tests: how the card codec treats unusual input, in Korean and English.  Run:  node tests/input.test.js
   t()     pins current behaviour; a failure fails the run.
   known() states the behaviour we believe is right but card.js does not have yet; it prints KNOWN ISSUE and never fails the run.
   The UI path is mirrored by typed(): app.js cleans a field with clip(Card.clean(v, multi), max) while typing, and encodeCard trims on build. */
'use strict';
const assert = require('node:assert/strict');
const C = require('../card.js');
const SEP = '\u001f';
let n = 0, issues = 0;
function t(name, fn) { fn(); n++; console.log('ok  ' + name); }
function known(name, fn) {
  try { fn(); console.log('ok  ' + name + '  (known issue is fixed: turn this into t())'); }
  catch (e) { issues++; console.log('KNOWN ISSUE  ' + name + '\n      ' + String(e.message).split('\n')[0]); }
}
const hex = s => 'c-' + Buffer.from(s, 'utf8').toString('hex');
const b64 = s => 'b-' + Buffer.from(s, 'utf8').toString('base64url');
const join = c => [c.to, c.from, c.msg, String(C.THEME_KEYS.indexOf(c.theme))].join(SEP);
const typed = (v, multi) => C.clip(C.clean(v, multi), multi ? C.MAXLEN : C.NAMELEN);
const card = (msg, to = '', from = '', theme = 'ember') => ({ to, from, msg, theme });

/* encode, check the link shape, read it back; also prove the two older encodings of the expected card still open */
function round(input, expected) {
  const link = C.encodeCard(input);
  assert.match(link, /^b-[A-Za-z0-9_-]+$/, 'encodeCard gave no link');
  assert.ok(link.length <= C.MAX_HASH);
  const r = C.readCard('#' + link);
  assert.equal(r.status, 'ok');
  if (expected) {
    assert.deepEqual(r.card, expected);
    assert.deepEqual(C.readCard('#' + C.encodeCardHex(expected)).card, expected, 'hex (#c-) form');
    assert.deepEqual(C.readCard('#' + b64(join(expected))).card, expected, 'base64url (#b-) form');
  }
  return r.card;
}
const same = c => round(c, c);

/* ---------- 1–3: empty, blank, surrounding whitespace ---------- */
t('1. empty message gives no link (ko/en, with or without names)', () => {
  for (const c of [card(''), card('', '엄마', '민지'), card('', 'Mom', 'Sam'), card(null), card(undefined), {}, null, undefined])
    assert.equal(C.encodeCard(c), '');
  assert.equal(C.readCard(hex(['엄마', '민지', '', '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(b64(['Mom', 'Sam', '', '0'].join(SEP))).status, 'bad');
});
t('2. whitespace- or newline-only message counts as empty', () => {
  const blanks = ['   ', '\t\t', '\n', '\n\n\n', ' \n \n ', '\r\n\r\n', '\u3000\u3000', '\u00a0\u00a0', ' \u3000\u00a0\t\n', '\u2028\u2029', '\u200e\u202e'];
  for (const m of blanks) assert.equal(C.encodeCard(card(m, '엄마', 'Sam')), '', JSON.stringify(m));
  for (const m of ['   ', '\u3000', '\u00a0', ' \u3000 '])                            // a link carrying a blank message is refused
    assert.equal(C.readCard(hex(['', '', m, '0'].join(SEP))).status, 'bad', JSON.stringify(m));
  assert.equal(C.readCard(hex(['', '', '\n\n', '0'].join(SEP))).status, 'bad');
});
t('3. leading/trailing spaces and blank lines are trimmed; blank lines in the middle are kept as typed', () => {
  assert.equal(round(card('  \n\n 메리 크리스마스 \n\n  ')).msg, '메리 크리스마스');
  assert.equal(round(card('\u3000\u00a0Merry Christmas\u00a0\u3000\n')).msg, 'Merry Christmas');
  assert.equal(round(card('\n\n안녕\n\n\n\n잘 지내?\n\n')).msg, '안녕\n\n\n\n잘 지내?');   // not collapsed
  assert.equal(round(card('Hi\n\n\n\nthere')).msg, 'Hi\n\n\n\nthere');
  assert.equal(round(card('  들여쓰기\n  둘째 줄  ')).msg, '들여쓰기\n  둘째 줄');      // inner indentation kept
  assert.equal(round(card('a   b')).msg, 'a   b');                                       // inner runs of spaces kept
});
t('3b. a tab is removed by clean(), so words around it are glued (current behaviour)', () => {
  assert.equal(C.clean('메리\t크리스마스', true), '메리크리스마스');
  assert.equal(round(card('Merry\tChristmas')).msg, 'MerryChristmas');
});

/* ---------- 4–8: length ---------- */
t('4. exactly 120 characters (Hangul, Latin, mixed) is accepted and round-trips', () => {
  for (const m of ['가'.repeat(120), 'a'.repeat(120), '메리 크리스마스 Merry Christmas '.repeat(5).slice(0, 120).replace(/ $/, '!')]) {
    assert.equal(C.cpLen(m), 120);
    same(card(m, '엄마', 'Sam'));
  }
});
t('5. pasting 121+ characters keeps 120 whole characters', () => {
  assert.equal(typed('가'.repeat(121), true), '가'.repeat(120));
  assert.equal(typed('a'.repeat(500), true), 'a'.repeat(120));
  assert.equal(typed('한'.normalize('NFD').repeat(200), true), '한'.repeat(120));        // NFD paste: composed first, then 120 syllables
  assert.equal(typed('가'.repeat(119) + '🎄🎄', true), '가'.repeat(119) + '🎄');
  assert.equal(typed('가'.repeat(119) + '👍🏽', true), '가'.repeat(119));                // skin-tone emoji is 2 code points: left out, not split
  assert.equal(typed('a'.repeat(118) + '👨‍👩‍👧‍👦', true), 'a'.repeat(118));               // family is 7 code points
  assert.equal(round(card('가'.repeat(300))).msg, '가'.repeat(120));                   // encodeCard clips too
  assert.equal(round(card('  ' + 'b'.repeat(200))).msg, 'b'.repeat(120));             // trimmed before clipping
});
t('6. one long word with no spaces round-trips unchanged', () => {
  const url = 'https://example.com/' + 'x'.repeat(100);
  for (const m of [url, 'a'.repeat(120), '가나다라마바사아자차카타파하'.repeat(10).slice(0, 120)]) { assert.equal(C.cpLen(m), 120); same(card(m)); }
});
t('7. one character per line (many lines) keeps every line break', () => {
  same(card('메\n리\n크\n리\n스\n마\n스'));
  same(card('M\ne\nr\nr\ny'));
  const many = Array.from({ length: 60 }, (_, i) => String.fromCharCode(0xac00 + i)).join('\n');   // 60 syllables + 59 breaks = 119
  assert.equal(same(card(many)).msg.split('\n').length, 60);
  assert.equal(typed('가\n'.repeat(100), true), '가\n'.repeat(60));                     // the break counts as a character
});
t('8. a one-character message round-trips', () => {
  for (const m of ['안', 'a', '🎄', '.', '0']) same(card(m, 'To', 'From'));
});

/* ---------- 9–11: names ---------- */
t('9. empty To, empty From, or both: a valid card with empty names', () => {
  same(card('메리 크리스마스', '', '민지'));
  same(card('Merry Christmas', 'Mom', ''));
  same(card('안녕', '', ''));
  assert.deepEqual(round({ msg: 'hi', theme: 'candle' }), card('hi', '', '', 'candle'));   // missing fields are empty, not "undefined"
});
t('10. names: 20 characters accepted, 21 clipped by the input path, a 21-character name in a link refused', () => {
  for (const nm of ['가'.repeat(20), 'a'.repeat(20), '김'.repeat(10) + 'Kim Minji!'.slice(0, 10)]) {
    assert.equal(C.cpLen(nm), 20);
    same(card('hi', nm, nm));
    assert.equal(typed(nm + 'x', false), nm);
  }
  assert.equal(round(card('hi', 'a'.repeat(21), '나'.repeat(25))).to, 'a'.repeat(20));
  for (const nm of ['가'.repeat(21), 'a'.repeat(21)]) {
    assert.equal(C.readCard(hex([nm, '', 'hi', '0'].join(SEP))).status, 'bad');
    assert.equal(C.readCard(b64(['', nm, 'hi', '0'].join(SEP))).status, 'bad');
  }
});
t('11. names: spaces only → empty, outer spaces trimmed, a pasted newline becomes a space', () => {
  assert.deepEqual(round(card('hi', '   ', '\u3000\u00a0')), card('hi', '', ''));
  assert.deepEqual(round(card('hi', '  할머니  ', ' Grandma ')), card('hi', '할머니', 'Grandma'));
  assert.deepEqual(round(card('hi', '사랑하는\n엄마', 'Kim\r\nMinji')), card('hi', '사랑하는 엄마', 'Kim Minji'));
  assert.equal(typed('a\nb', false), 'a b');
  assert.equal(round(card('hi', '\n엄마\n')).to, '엄마');                                // newline → space → trimmed
  assert.equal(C.readCard(hex(['a\nb', '', 'hi', '0'].join(SEP))).status, 'bad');          // a name with a newline in a link is refused
});

/* ---------- 12–17: kinds of characters ---------- */
t('12. emoji (skin tones, ZWJ family, flags, keycaps) round-trip and are never split by clip', () => {
  same(card('👍🏻👍🏽👍🏿 👨‍👩‍👧‍👦 👩🏽‍💻 🇰🇷🇺🇸 1️⃣#️⃣ ❤️', '👵🏼', '🎅'));
  const groups = { '👍🏽': 2, '👨‍👩‍👧‍👦': 7, '🇰🇷': 2, '1️⃣': 3, '❤️': 2, '👩🏽‍💻': 4 };
  for (const [g, k] of Object.entries(groups)) {
    assert.equal(C.cpLen(g), k);
    for (const lim of [C.MAXLEN, C.NAMELEN]) {
      const out = C.clip(g.repeat(100), lim);
      assert.equal(out, g.repeat(Math.floor(lim / k)), g + ' @' + lim);
      assert.ok(C.wellFormed(out));
    }
  }
  assert.equal(C.clip('가🇰🇷', 2), '가');                                                 // half a flag is never kept
});
t('13. CJK and RTL text round-trips unchanged', () => {
  for (const m of ['聖誕快樂 漢字', 'メリークリスマス 日本語', 'عيد ميلاد مجيد', 'חג מולד שמח', 'Merry עברית mixed عربي 한국어'])
    same(card(m, m.slice(0, 5).trim(), ''));
});
t('14. heavy combining marks (Zalgo): kept, counted by code points, clipped per whole grapheme', () => {
  const z = 'Z\u0336\u0317\u0353';                                                      // one grapheme, 4 code points, nothing NFC composes
  same(card(z.repeat(30)));                                                             // 120 code points
  assert.equal(C.clip(z.repeat(31), 120), z.repeat(30));
  const huge = 'Z' + '\u0336\u0317\u0353'.repeat(50);                                   // one grapheme of 151 code points
  assert.equal(C.clip(huge, 120), '');                                                  // too big to keep whole: dropped entirely
  assert.equal(C.clip('하이' + huge, 120), '하이');
  assert.equal(C.encodeCard(card(huge)), '');                                           // so a message of only that gives no link
  assert.equal(C.clip('e\u0301', 1), 'é');                                              // composable marks are composed first (NFC)
  assert.equal(round(card('Z\u0336\u0301')).msg, '\u0179\u0336');                     // …and reordered: Z+stroke+acute comes back as Ź+stroke
});
t('15. markup, scripts and URLs come back as the same plain text', () => {
  for (const s of ['<b>굵게</b>', '<script>alert(1)</script>', 'javascript:alert(1)', '"\' onerror=alert(1) x="', '&lt;&amp;', '${1+1} {{7*7}}', '<img src=x onerror=alert(1)>'])
    same(card(s, s.slice(0, 20).trim(), s.slice(0, 20).trim()));
});
t('16. clean() removes controls, bidi marks, BOM and the separator; keeps zero-width (non-)joiners', () => {
  const removed = ['\u0000', '\u0007', '\u0009', '\u000b', '\u000c', '\u001b', SEP, '\u007f', '\u0080', '\u0085', '\u009f',
    '\u061c', '\u200e', '\u200f', '\u2028', '\u2029', '\u202a', '\u202b', '\u202c', '\u202d', '\u202e',
    '\u2066', '\u2067', '\u2068', '\u2069', '\ufeff', '\ufff9', '\ufffa', '\ufffb'];
  for (const ch of removed) {
    assert.equal(C.clean('가' + ch + 'b', true), '가b', 'U+' + ch.charCodeAt(0).toString(16));
    assert.equal(C.readCard(hex(['', '', '가' + ch + 'b', '0'].join(SEP))).status, 'bad', 'link U+' + ch.charCodeAt(0).toString(16));
  }
  const kept = ['\u200b', '\u200c', '\u200d', '\u2060', '\u00ad', '\u034f', '\ufe0f', '\u3164'];
  for (const ch of kept) assert.equal(C.clean('가' + ch + 'b', true), '가' + ch + 'b', 'U+' + ch.charCodeAt(0).toString(16));
  assert.deepEqual(round(card('a\u202eb', '\u202e엄마', 'Sam\u2066')), card('ab', '엄마', 'Sam'));   // spoofing direction marks are gone
  same(card('zero\u200bwidth', '엄\u200c마', ''));                                     // zero-width characters survive the round trip
});
t('17. mixed Korean/English message round-trips', () => {
  same(card('Merry Christmas, 할머니! 🎄\n건강하세요 & Happy New Year 2027', 'Grandma 할머니', '민지 Minji'));
});

/* ---------- 18–19: links ---------- */
const good = C.encodeCard(card('메리 크리스마스 Merry Christmas', '엄마', 'Sam', 'crimson'));
const goodHex = C.encodeCardHex(card('메리 크리스마스 Merry Christmas', '엄마', 'Sam', 'crimson'));
const inRange = r => { if (r.status === 'ok') { const c = r.card;
  assert.ok(C.cpLen(c.msg) <= C.MAXLEN && C.cpLen(c.to) <= C.NAMELEN && C.cpLen(c.from) <= C.NAMELEN && c.msg.trim() && C.THEME_KEYS.includes(c.theme));
  assert.ok(C.wellFormed(c.msg) && C.wellFormed(c.to) && C.wellFormed(c.from)); } };
t('18a. a truncated link is refused at every length, never throws', () => {
  for (const L of [good, goodHex]) for (let i = 3; i < L.length; i++) assert.equal(C.readCard('#' + L.slice(0, i)).status, 'bad', L.slice(0, i));
  assert.equal(C.readCard('#b-').status, 'bad');
  assert.equal(C.readCard('#c-').status, 'bad');
});
t('18b. one character changed: either refused or a card within every limit, never throws', () => {
  const alpha = 'AZaz09-_!=+/ %.';
  for (const L of [good, goodHex]) for (let i = 2; i < L.length; i++) for (const ch of alpha) inRange(C.readCard('#' + L.slice(0, i) + ch + L.slice(i + 1)));
  assert.equal(C.readCard('#' + good.slice(0, 5) + '!' + good.slice(6)).status, 'bad');
  assert.equal(C.readCard('#' + goodHex.slice(0, 5) + 'g' + goodHex.slice(6)).status, 'bad');
});
t('18c. wrong prefix is ignored as "not a card"; padding or standard base64 is refused', () => {
  const body = good.slice(2);
  for (const p of ['x-', 'B-', 'C-', 'b_', 'b', '-', 'bb-', ' b-']) assert.equal(C.readCard('#' + p + body).status, 'none', p);
  assert.equal(C.readCard('#' + good + '==').status, 'bad');
  assert.equal(C.readCard('#b-' + Buffer.from(join(card('??>>', '', ''))).toString('base64')).status, 'bad');   // '+' '/' from plain base64
  assert.equal(C.readCard('#' + good + '%20').status, 'bad');
  assert.equal(C.readCard('##' + good).status, 'none');
});
t('18d. extra or missing fields, and oversized fields, are refused', () => {
  for (const f of [['', '', 'hi'], ['', '', 'hi', '0', ''], ['', '', 'hi', '0', 'x', 'y'], ['hi', '0']]) {
    assert.equal(C.readCard(hex(f.join(SEP))).status, 'bad');
    assert.equal(C.readCard(b64(f.join(SEP))).status, 'bad');
  }
  assert.equal(C.readCard(b64(['', '', '가'.repeat(121), '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard(b64(['', '', 'a'.repeat(121), '0'].join(SEP))).status, 'bad');
  assert.equal(C.readCard('#b-' + 'A'.repeat(C.MAX_HASH + 10)).status, 'bad');
});
t('19. old #c- (hex) and #b- (base64url) links open for the cases above', () => {
  const cases = [card('안'), card('a'), card('가'.repeat(120), '가'.repeat(20), 'a'.repeat(20)), card('메\n리\n\n\n스'),
    card('<script>alert(1)</script>', '<b>', 'javascript:'), card('👨‍👩‍👧‍👦🇰🇷1️⃣', '👍🏽', ''), card('עברית عربي 漢字'), card('Merry 크리스마스', '', '', 'evergreen')];
  for (const c of cases) {
    assert.deepEqual(C.readCard('#' + C.encodeCardHex(c)).card, c);
    assert.deepEqual(C.readCard('#' + b64(join(c))).card, c);
  }
});
t('NFC: decomposed Hangul is stored composed, from the input path and from a link', () => {
  const d = '메리 크리스마스'.normalize('NFD');
  assert.notEqual(d, '메리 크리스마스');
  assert.deepEqual(round(card(d, '할머니'.normalize('NFD'), '')), card('메리 크리스마스', '할머니', ''));
  assert.equal(C.readCard(hex(['', '', d, '0'].join(SEP))).card.msg, '메리 크리스마스');
  assert.equal(C.readCard(hex(['', '', '\u1112\u1161\u11ab', '0'].join(SEP))).card.msg, '한');   // conjoining jamo
});
t('CRLF and lone CR become LF', () => {
  assert.equal(round(card('첫 줄\r\n둘째 줄\r셋째 줄')).msg, '첫 줄\n둘째 줄\n셋째 줄');
  assert.equal(round(card('one\r\ntwo')).msg, 'one\ntwo');
  assert.equal(C.readCard(hex(['', '', 'a\r\nb', '0'].join(SEP))).status, 'bad');        // a raw CR inside a link is refused
});

/* ---------- known issues: the behaviour we want, not what card.js does today ---------- */
const invisible = ['\u200b', '\u200b\u200b\u200b', '\u200c', '\u200d', '\u2060', '\u00ad', '\u3164', '\u115f\u1160', '\ufe0f', '\u034f'];
known('a message of only invisible characters (ZWSP, joiners, Hangul filler…) should give no link', () => {
  for (const m of invisible) assert.equal(C.encodeCard(card(m)), '', 'encodeCard accepts ' + JSON.stringify(m));
});
known('a link whose message is only invisible characters should be refused', () => {
  for (const m of invisible) assert.equal(C.readCard(hex(['', '', m, '0'].join(SEP))).status, 'bad', 'readCard accepts ' + JSON.stringify(m));
});
known('an invisible-only name should become empty (otherwise "To ⁠" shows a blank name)', () => {
  for (const m of invisible) assert.equal(C.decodeCard(C.encodeCard(card('hi', m))).to, '', 'name kept as ' + JSON.stringify(m));
});
known('zero-width space should not survive in names (엄마 vs 엄\\u200b마 look identical)', () => {
  assert.equal(C.decodeCard(C.encodeCard(card('hi', '엄\u200b마'))).to, '엄마');
});

console.log('\n' + n + ' groups passed' + (issues ? ', ' + issues + ' known issues (not failures)' : ''));
