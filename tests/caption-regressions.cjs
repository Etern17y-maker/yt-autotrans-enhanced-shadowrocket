const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const script = new vm.Script(fs.readFileSync(path.join(__dirname, "../yt_autotrans_ios.js"), "utf8"));
const values = new Map();
const options = {thirdPartyAPI: "true", serviceNumber: "4", aiModel: "mock", aiKey: "mock",
  aiBaseUrl: "https://mock.invalid", mode: "reverse", bilingual: "true", notify: "false"};
const source = ["we", "can", "go"];
const xml = "<timedtext><head/><body>" + source.map((text, i) =>
  '<p t="' + i * 1200 + '" d="1000">' + text + "</p>").join("") + "</body></timedtext>";
let clock = 100000;
class Clock extends Date { static now() { return clock; } }

function response(url) {
  const calls = [];
  let output;
  const context = vm.createContext({
    URL, Intl, Date: Clock, console: {log() {}}, setTimeout() {},
    $persistentStore: {read: key => values.get(key), write: (value, key) => values.set(key, value)},
    $request: {url}, $response: {body: xml, headers: {}}, $argument: options,
    $httpClient: {post(request, cb) {
      const rows = JSON.parse(JSON.parse(request.body).messages[1].content);
      calls.push({rows, reply() {
        const translations = rows.map(({id, text}) => ({id, text: "T-" + text}));
        cb(null, {status: 200}, JSON.stringify({choices: [{message: {content: JSON.stringify({translations})}}]}));
      }});
    }}, $done: value => { output = value; }
  });
  script.runInContext(context);
  return {context, calls, result: () => output};
}

const url = "https://www.youtube.com/api/timedtext?v=fixture&kind=asr&lang=en";
const api = response(url).context;
function redirect(cleanUrl, targetLang) {
  const sourceLang = new URL(cleanUrl).searchParams.get("lang");
  const meta = JSON.stringify({sourceLang, targetLang, cleanUrl, createdAt: ++clock, expiresAt: clock + 120000});
  for (const alias of [cleanUrl, api.canonicalTimedtextUrl(cleanUrl)]) values.set(api.metaKey(alias), meta);
}

redirect(url, "zh-Hans");
const first = response(url);
assert.deepEqual(first.calls[0].rows.map(r => r.text), source);
redirect(url, "zh-Hant");
first.calls[0].reply();
for (const [i, text] of source.entries()) {
  assert(first.result().body.includes('<p t="' + i * 1200 + '" d="1000"><s ac="0">T-' + text + '&#x000A;' + text + '</s></p>'));
}
const second = response(url);
assert.equal(second.calls.length, 1);
second.calls[0].reply();
assert.match(response(url).result().headers["X-YT-AutoTrans"], /skipped=no-meta/);
redirect(url, "zh-Hans");
const cached = response(url);
assert.equal(cached.calls.length, 0);
assert.equal(cached.result().body, first.result().body);

// A reordered redirect updates the canonical key while the original exact key is still older.
const alias = new URL(url);
alias.searchParams.sort();
redirect(alias.toString(), "fr");
const newer = response(url);
assert.equal(newer.calls.length, 1);
newer.calls[0].reply();

for (const [from, to, translate] of [
  ["zh-Hans", "zh-Hant", true], ["zh-TW", "zh-CN", true], ["zh", "zh-Hant", true],
  ["zh-Hant", "zh_HK", false], ["zh-SG", "zh-Hans", false], ["en-US", "en", false]
]) {
  const clean = url.replace("lang=en", "lang=" + from);
  redirect(clean, to);
  const run = response(clean);
  if (translate) {
    assert.equal(run.calls.length, 1);
    run.calls[0].reply();
    assert.match(run.result().headers["X-YT-AutoTrans"], /missing=0/);
  } else assert.match(run.result().headers["X-YT-AutoTrans"], /skipped=same-language/);
}

const texts = Array.from({length: 66}, (_, i) => ({text: " 字🎬+% " + i}));
const pairSize = encodeURIComponent(api.makeMarkedText(texts.slice(0, 2).map((x, index) => ({...x, index})))).length;
for (const limit of [pairSize - 1, pairSize, 90, 12000]) {
  const chunks = Array.from(api.buildChunks(texts, limit), chunk => Array.from(chunk, row => row.index));
  const expected = [];
  let batch = [];
  for (const [index, row] of texts.entries()) {
    const marked = {index, text: row.text};
    if (batch.length && (batch.length === 32 || encodeURIComponent(api.makeMarkedText([...batch, marked])).length > limit)) {
      expected.push(batch);
      batch = [];
    }
    batch.push(marked);
  }
  expected.push(batch);
  assert.deepEqual(chunks, expected.map(chunk => chunk.map(row => row.index)));
}
for (const n of [4996, 4997]) {
  const text = "a".repeat(n) + "\n" + "b";
  assert.equal(api.splitMarkedTextForGet(text).length, n === 4996 ? 1 : 2);
}

const attrs = {translated: "译文", text: "we", get attrs() { throw Error("unexpected pen lookup"); }};
const style = {showOnly: false, position: "Reverse", targetLimit: 0, sourceLimit: 0, targetSize: 100, sourceSize: 100};
assert.equal(api.captionLayout(xml, style).format(attrs), '<s ac="0">译文&#x000A;we</s>');
const custom = api.captionLayout('<head><pen id="3" b="1"/></head>', {...style, targetSize: 125});
assert.match(custom.format({translated: "译文", text: "we", attrs: ' p="3"'}), /<s ac="0" p="4">译文/);
assert.match(custom.apply(xml), /<pen[^>]*b="1"[^>]*sz="200"/);
console.log("PASS: ASR originals, overlapping language redirects, script variants, encoded batch boundaries and caption pens");
