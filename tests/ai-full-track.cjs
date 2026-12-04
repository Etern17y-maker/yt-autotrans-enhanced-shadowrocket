const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const script = new vm.Script(fs.readFileSync(path.join(__dirname, "../yt_autotrans_ios.js"), "utf8"));

function play(count, { drop, stall, store = new Map(), bilingual = false } = {}) {
  const calls = [], notices = [], timers = [], seen = new Set();
  const active = { fresh: 0, repair: 0 }, peak = { fresh: 0, repair: 0, total: 0 };
  let now = 1000000, output, doneCount = 0;
  class Clock extends Date { static now() { return now; } }
  function schedule(fn, ms) { timers.push({ at: now + ms, fn }); }
  const cues = Array.from({length: count}, (_, i) => '<p t="' + i * 1000 + '" d="900">Cue ' + i + '</p>');
  script.runInNewContext({
    URL, Intl, Date: Clock, console: { log() {} }, setTimeout: schedule,
    $request: { url: "https://www.youtube.com/api/timedtext?v=fixture&lang=en" },
    $response: { headers: {}, body: "<timedtext><body>" + cues.join("") + "</body></timedtext>" },
    $argument: { thirdPartyAPI: "true", serviceNumber: "4", aiModel: "mock", aiKey: "mock",
      aiBaseUrl: "https://mock.invalid", bilingual: String(bilingual), notify: "false", notifyErrors: "true" },
    $persistentStore: {
      read: key => key.startsWith("yt_tt_meta_") ? JSON.stringify({sourceLang: "en", targetLang: "zh-Hans", expiresAt: now + 120000}) : store.get(key),
      write: (value, key) => store.set(key, value)
    },
    $notification: { post: (...args) => notices.push(args) },
    $done: value => { doneCount++; output = value; },
    $httpClient: { post(req, cb) {
      const rows = JSON.parse(JSON.parse(req.body).messages[1].content);
      const repair = seen.has(rows[0].text), slot = repair ? "repair" : "fresh";
      assert(rows.length <= 32 && rows.length > 0);
      assert(rows.every(row => seen.has(row.text) === repair));
      rows.forEach(row => seen.add(row.text));
      calls.push({repair, rows});
      active[slot]++;
      peak[slot] = Math.max(peak[slot], active[slot]);
      peak.total = Math.max(peak.total, active.fresh + active.repair);
      if (stall && stall(rows)) return;
      schedule(() => {
        active[slot]--;
        const translations = rows.filter(row => !(drop && drop(row.text, repair)))
          .map(row => ({id: row.id, text: "译" + row.text.slice(4)})).reverse();
        cb(null, {status: 200}, JSON.stringify({choices: [{finish_reason: "stop", message: {content: JSON.stringify({translations})}}]}));
      }, repair ? 9000 : 8000);
    }}
  });
  while (!output && timers.length) {
    timers.sort((a,b) => a.at - b.at);
    const event = timers.shift();
    now = event.at;
    event.fn();
  }
  assert.equal(doneCount, 1);
  return {output, calls, peak, notices, store};
}

// More than 24 fresh batches, with callbacks later than the former response budget.
const complete = play(1025, {drop: (text, repair) => text === "Cue 5" && !repair});
assert.equal(complete.calls.filter(c => !c.repair).length, 33);
assert.deepEqual(complete.calls.filter(c => c.repair).flatMap(c => c.rows.map(r => r.text)), ["Cue 5"]);
assert.deepEqual(complete.peak, {fresh: 3, repair: 1, total: 4});
assert.deepEqual([...complete.output.body.matchAll(/译(\d+)/g)].map(m => Number(m[1])), Array.from({length: 1025}, (_, i) => i));
assert(!complete.output.body.includes("Cue "));
const warm = play(1025, {store: complete.store, bilingual: true});
assert.equal(warm.calls.length, 0);
assert(warm.output.body.includes("译1024") && warm.output.body.includes("Cue 1024"));

const failed = play(65, {drop: text => text === "Cue 4"});
assert.equal(failed.calls.filter(c => c.repair).length, 1);
assert(!failed.output.body.includes("<p") && !failed.output.body.includes("Cue "));
assert.match(failed.output.headers["X-YT-AutoTrans"], /missing=1\b/);
assert(failed.notices.some(n => n[1] === "字幕翻译未完成"));
assert(!failed.notices.some(n => n[1] === "翻译接口已返回译文"));
const timedOut = play(100, {stall: rows => rows[0].text === "Cue 0"});
assert(!timedOut.output.body.includes("<p"));
assert.match(timedOut.output.headers["X-YT-AutoTrans"], /status=translate timeout/);
assert.match(timedOut.output.headers["X-YT-AutoTrans"], /cached=68\b/);
console.log("PASS: single response, complete ordered captions, 3+1 concurrency, targeted repair, cache, failure and timeout");
