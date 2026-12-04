// Run from a checkout with: node tests/ai-cue-ids.cjs
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const script = new vm.Script(fs.readFileSync(path.join(__dirname, "../yt_autotrans_ios.js"), "utf8"));

function run(count, reply) {
  const cues = Array.from({ length: count }, (_, i) => "Cue " + i);
  const calls = [];
  const cache = new Map();
  let output;
  const context = vm.createContext({
    URL, Intl, console: { log() {} }, setTimeout() {},
    $argument: { thirdPartyAPI: "true", serviceNumber: "4", aiModel: "mock", aiBaseUrl: "https://mock.invalid", aiKey: "mock", bilingual: "false" },
    $request: { url: "https://www.youtube.com/api/timedtext?v=test&lang=en" },
    $response: { headers: {}, body: "<timedtext><body>" + cues.map((text, i) => '<p t="' + i * 1000 + '" d="900">' + text + '</p>').join("") + "</body></timedtext>" },
    $persistentStore: {
      read: key => key.startsWith("yt_tt_meta_") ? JSON.stringify({ sourceLang: "en", targetLang: "zh-Hans", expiresAt: Date.now() + 60000 }) : cache.get(key),
      write: (value, key) => cache.set(key, value)
    },
    $httpClient: { post(req, cb) {
      const input = JSON.parse(JSON.parse(req.body).messages[1].content);
      calls.push(input);
      const rows = input.map(({id, text}) => ({id, text: "T-" + text}));
      const content = JSON.stringify({translations: reply(rows, calls.length).reverse()});
      cb(null, {status: 200}, JSON.stringify({choices: [{finish_reason: "stop", message: {content}}]}));
    } },
    $done(result) { output = result; }
  });
  script.runInContext(context);
  assert(output);
  return { calls, context, output };
}

// Enumerate ordinary typing errors, including an adjacent transposition.
function mutations(id) {
  const results = new Set();
  for (let i = 0; i <= id.length; i++) {
    const before = id.slice(0, i), after = id.slice(i);
    for (const ch of "0123456789X") {
      results.add(before + ch + after);
      if (after) results.add(before + ch + after.slice(1));
    }
    if (after) results.add(before + after.slice(1));
    if (after.length > 1) results.add(before + after[1] + after[0] + after.slice(2));
  }
  results.delete(id);
  return results;
}

const clean = run(32, rows => rows);
assert.equal(clean.calls.length, 1);
const ids = clean.calls[0].map(row => row.id);
assert.equal(new Set(ids).size, 32);
const resolve = vm.runInContext("resolveAiCue", clean.context);
for (const [index, id] of ids.entries()) {
  assert.equal(resolve(Number(id), 32), index);
  const correctable = mutations(id);
  for (const damaged of correctable) {
    assert.equal(resolve(damaged, 32), index, id + " -> " + damaged);
    // No two errors may turn this cue into an accepted translation for another.
    for (const twice of mutations(damaged)) {
      const resolved = resolve(twice, 32);
      if (resolved !== -1) assert.equal(resolved, index, id + " -> " + twice);
    }
  }
}
assert.equal(resolve(ids[1], 1), -1);
assert.equal(resolve(null, 32), -1);

const repaired = run(32, rows => rows.map((row, index) => ({
  ...row, id: [...mutations(row.id)][index]
})));
assert.equal(repaired.calls.length, 1);
assert.equal(repaired.output.body, clean.output.body);

const partial = run(5, (rows, attempt) => {
  if (attempt > 1) return rows;
  const [first, second, third, , fifth] = rows;
  return [first, {...first, id: first.id.slice(1)}, // Identical translation.
    second, {...second, id: second.id.slice(1), text: "conflict"},
    {...third, id: third.id.slice(1)}, fifth]; // Fourth cue omitted.
});
assert.deepEqual(partial.calls.map(batch => batch.map(row => row.text)),
  [["Cue 0","Cue 1","Cue 2","Cue 3","Cue 4"], ["Cue 1","Cue 3"]]);
assert.equal(partial.output.body, run(5, rows => rows).output.body);
console.log("PASS: all 32 IDs recover one edit, no two-edit misattribution, local recovery, selective repair");
