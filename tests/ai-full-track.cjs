const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const script = new vm.Script(fs.readFileSync(path.join(__dirname, "../yt_autotrans_ios.js"), "utf8"));

function requestRows(provider, body) {
  switch (provider) {
    case "0": return new URLSearchParams(body).get("q").split("\n").map(line => {
      const [, id, text] = /^@@YT(\d+)@@ (.*)$/.exec(line);
      return {id, text: text.replace(/中+$/, "")};
    });
    case "1": return JSON.parse(body).map(row => ({text: row.Text}));
    case "2": return JSON.parse(body).text.map(text => ({text}));
    case "3": return new URLSearchParams(body).getAll("q").map(text => ({text}));
    case "4": return JSON.parse(JSON.parse(body).messages[1].content);
    default: throw Error("Unknown provider");
  }
}

function providerReply(provider, rows, translate) {
  switch (provider) {
    case "0": return [[[rows.filter(translate).map(row => "@@YT" + row.id + "@@ " + translate(row)).join("\n")]]];
    case "1": return rows.map(row => ({translations: [{text: translate(row)}]}));
    case "2": return {translations: rows.map(row => ({text: translate(row)}))};
    case "3": return {translateResults: rows.filter(translate).map(row => ({query: row.text, translation: translate(row)})).reverse()};
    case "4": {
      const translations = rows.filter(translate).map(row => ({id: row.id, text: translate(row)})).reverse();
      return {choices: [{finish_reason: "stop", message: {content: JSON.stringify({translations})}}]};
    }
  }
}

let redirectTime = 1000000;
// Multi-wave scheduler tests need enough encoded text to fill their batches.
function fixtureCues(count, padGoogle) {
  const padding = padGoogle ? "中".repeat(count >= 900 ? 51 : 38) : "";
  return Array.from({length: count}, (_, i) =>
    '<p t="' + i * 1000 + '" d="900">Cue ' + i + padding + '</p>');
}

function play(count, provider, { drop, stall, store = new Map(), bilingual = false, batchDelay = 1400, repairDelay = 1200,
  alterRows, writeCache, asr = false, httpStatus, padGoogle = provider === "0" } = {}) {
  const calls = [], notices = [], logs = [], timers = [], seen = new Set();
  const active = { fresh: 0, repair: 0 }, peak = { fresh: 0, repair: 0, total: 0 };
  const createdAt = ++redirectTime;
  let now = createdAt, output, doneCount = 0;
  class Clock extends Date { static now() { return now; } }
  function schedule(fn, ms) { timers.push({ at: now + ms, fn }); }
  const cues = fixtureCues(count, padGoogle);
  script.runInNewContext({
    URL, Intl, Date: Clock, console: { log: line => logs.push(line) }, setTimeout: schedule,
    $request: { url: "https://www.youtube.com/api/timedtext?v=fixture&lang=en" + (asr ? "&kind=asr" : "") },
    $response: { headers: {}, body: "<timedtext><body>" + cues.join("") + "</body></timedtext>" },
    $argument: { thirdPartyAPI: String(provider !== "0"), serviceNumber: provider,
      azureKey: "mock", deeplKey: "mock", youdaoId: "mock", youdaoSecret: "mock", aiModel: "mock", aiKey: "mock",
      aiBaseUrl: "https://mock.invalid", bilingual: String(bilingual), notify: "false", notifyErrors: "true" },
    $persistentStore: {
      read: key => key.startsWith("yt_tt_meta_") ? JSON.stringify({sourceLang: "en", targetLang: "zh-Hans", createdAt, expiresAt: createdAt + 120000}) : store.get(key),
      write: (value, key) => writeCache && key.startsWith("yt_tt_resume_") && !key.endsWith("_owner")
        ? writeCache(store, value, key) : store.set(key, value)
    },
    $notification: { post: (...args) => notices.push(args) },
    $done: value => { doneCount++; output = value; },
    $httpClient: { get(req, cb) {
      assert.equal(provider, "0");
      const rows = requestRows("0", new URL(req.url).searchParams.toString());
      const reply = providerReply("0", rows, row => drop && drop(row.text, true) ? "" : "译" + row.text.slice(4));
      cb(null, {status: 200}, JSON.stringify(reply));
    }, post(req, cb) {
      const rows = requestRows(provider, req.body);
      const repair = seen.has(rows[0].text), slot = repair ? "repair" : "fresh";
      assert(rows.length > 0);
      if (provider !== "0") assert(rows.length <= 32);
      assert(rows.every(row => seen.has(row.text) === repair));
      rows.forEach(row => seen.add(row.text));
      if (provider === "4") {
        const prompt = JSON.parse(req.body).messages[0].content;
        assert(prompt.includes("Return exactly " + rows.length + " translations."));
        assert(prompt.includes("Output each input ID exactly once."));
      }
      calls.push({repair, rows});
      active[slot]++;
      peak[slot] = Math.max(peak[slot], active[slot]);
      peak.total = Math.max(peak.total, active.fresh + active.repair);
      if (stall && stall(rows)) return;
      schedule(() => {
        active[slot]--;
        if (httpStatus) { cb(null, {status: httpStatus}, ""); return; }
        const reply = providerReply(provider, rows, row => drop && drop(row.text, repair) ? "" : "译" + row.text.slice(4));
        if (alterRows && provider === "4" && !repair) {
          const message = reply.choices[0].message;
          message.content = JSON.stringify({translations: alterRows(JSON.parse(message.content).translations.reverse())});
        }
        cb(null, {status: 200}, JSON.stringify(reply));
      }, repair ? repairDelay : typeof batchDelay === "function" ? batchDelay(rows) : batchDelay);
    }}
  });
  while (!output && timers.length) {
    timers.sort((a,b) => a.at - b.at);
    const event = timers.shift();
    now = event.at;
    event.fn();
  }
  assert.equal(doneCount, 1);
  assert(now - createdAt <= 6500);
  return {output, calls, peak, notices, logs, store, elapsed: now - createdAt};
}

const shortGoogle = play(185, "0", {padGoogle: false, drop: (text, repair) => !repair && Number(text.slice(4)) < 40});
assert.deepEqual(shortGoogle.calls.map(c => [c.repair, c.rows.length]), [[false, 185], [true, 40]]);
assert.match(shortGoogle.output.headers["X-YT-AutoTrans"], /;missing=0;/);
for (const [count, limit] of [[700, 12000], [1700, 16000]]) {
  const run = play(count, "0", {padGoogle: false});
  const batches = run.calls.map(call => call.rows.map(row => "@@YT" + row.id + "@@ " + row.text));
  assert(batches.length > 1);
  assert.equal(batches.flat().length, count);
  batches.forEach((lines, index) => {
    assert(encodeURIComponent(lines.join("\n")).length <= limit);
    if (index + 1 < batches.length) {
      assert(encodeURIComponent([...lines, batches[index + 1][0]].join("\n")).length > limit);
    }
  });
  assert.match(run.output.headers["X-YT-AutoTrans"], /;missing=0;/);
}

for (const provider of ["0", "1", "2", "3", "4"]) {
  const count = provider === "0" ? 3261 : 1994;
  const asr = {asr: true, batchDelay: 100};
  const cold = play(count, provider, asr);
  assert.match(cold.output.headers["X-YT-AutoTrans"], /;missing=0;/);
  const [key, raw] = [...cold.store].find(([k]) => k.startsWith("yt_tt_resume_") && !k.endsWith("_owner"));
  const snapshot = JSON.parse(raw);
  delete snapshot.cueRetries;
  delete snapshot.items[7];
  cold.store.set(key, JSON.stringify(snapshot));
  const resumed = play(count, provider, {...asr, store: cold.store});
  assert.deepEqual(resumed.calls.flatMap(c => c.rows.map(r => r.text)), ["Cue 7"]);
  assert.match(resumed.output.headers["X-YT-AutoTrans"], /;missing=0;/);
}
console.log("PASS: long automatic captions on all providers and resume from a snapshot without retry counters");

const longTrack = play(6400, "4", {batchDelay: 1000});
assert.equal(longTrack.peak.fresh, 32);
assert(longTrack.peak.repair <= 1);
const limited = play(1994, "4", {httpStatus: 429});
const retried = play(1994, "4", {store: limited.store, batchDelay: 150});
assert(retried.peak.fresh > 0 && retried.peak.fresh <= limited.peak.fresh / 2);
assert.match(retried.output.headers["X-YT-AutoTrans"], /;missing=0;/);

// More than 24 fresh batches, including one cue that requires repair.
for (const provider of ["0", "1", "2", "3", "4"]) {
  const google = provider === "0";
  const complete = play(1025, provider, {batchDelay: google ? 400 : 1400, drop: (text, repair) => text === "Cue 5" && !repair});
  assert.equal(complete.calls.filter(c => !c.repair).length, 33);
  assert.deepEqual(complete.calls.filter(c => c.repair).flatMap(c => c.rows.map(r => r.text)), ["Cue 5"]);
  if (google) assert.equal(complete.peak.fresh, 4);
  else assert(complete.peak.fresh >= 16 && complete.peak.fresh <= 32);
  assert(complete.peak.total <= (google ? 4 : 33));
  assert.equal(complete.peak.repair, 1);
  assert.deepEqual([...complete.output.body.matchAll(/译(\d+)/g)].map(m => Number(m[1])), Array.from({length: 1025}, (_, i) => i));
  assert(!complete.output.body.includes("Cue "));
  const fast = play(859, provider, {batchDelay: google ? 500 : 2400});
  assert(fast.elapsed <= 7500 && fast.output.body.includes("译858"));
  if (google) assert.equal(fast.peak.total, 4);
  else assert(fast.peak.fresh > 4 && fast.peak.fresh <= 32);
  assert.equal(play(20, provider).peak.fresh, 1);
  const warm = play(1025, provider, {store: complete.store, bilingual: true});
  assert.equal(warm.calls.length, 0);
  assert(warm.output.body.includes("译1024") && warm.output.body.includes("Cue 1024"));

  const failed = play(65, provider, {drop: text => text === "Cue 4"});
  assert.equal(failed.calls.filter(c => c.repair).length, 1);
  assert(!failed.output.body.includes("<p") && !failed.output.body.includes("Cue "));
  assert.match(failed.output.headers["X-YT-AutoTrans"], /missing=1\b/);
  assert(failed.notices.some(n => n[1] === "字幕翻译未完成"));
  assert(!failed.notices.some(n => n[1] === "翻译接口已返回译文"));
  const timedOut = play(100, provider, {stall: rows => rows[0].text === "Cue 0"});
  assert(!timedOut.output.body.includes("<p"));
  assert.equal(timedOut.output.status, 503);
  assert.equal(timedOut.output.headers["Retry-After"], "1");
  assert.equal(timedOut.elapsed, 6500);
  assert.match(timedOut.output.headers["X-YT-AutoTrans"], /status=translate timeout/);
  assert.match(timedOut.output.headers["X-YT-AutoTrans"], /cached=68\b/);
}
console.log("PASS: all five providers return complete tracks after one player request, with selective repair, caching and no partial output");

function interruptedPlayback(provider, twice = false, overlap = false, hardDeadline = false) {
  const store = new Map(), events = [], calls = [], results = [];
  let now = 100000, peak = 0;
  const count = twice ? 32 : provider === "0" ? 223 : 859;
  const body = "<timedtext><body>" + fixtureCues(count, provider === "0").join("") + "</body></timedtext>";
  function later(ms, fn) { events.push({at: now + ms, fn}); }
  function start(name) {
    const player = {alive: true, name, start: now};
    const held = (ms, fn) => later(ms, () => { if (player.alive) fn(); });
    class Clock extends Date { static now() { return now; } }
    script.runInNewContext({
      Date: Clock, URL, Intl, console: {log() {}}, setTimeout: (fn, ms) => held(ms, fn),
      $argument: {thirdPartyAPI: String(provider !== "0"), serviceNumber: provider, aiModel: "mock",
        aiKey: "mock", aiBaseUrl: "https://mock.invalid", azureKey: "mock", deeplKey: "mock",
        youdaoId: "mock", youdaoSecret: "mock", bilingual: "false", notify: "false"},
      $request: {url: "https://www.youtube.com/api/timedtext?v=retry&lang=en&sig=" + name},
      $response: {headers: {}, body},
      $persistentStore: {
        read: k => k.startsWith("yt_tt_meta_") ? JSON.stringify({targetLang:"zh-Hans",sourceLang:"en",expiresAt:now+120000}) : store.get(k),
        write: (v,k) => { store.set(k,v); return true; }
      },
      $done: result => {
        assert(now - player.start <= 6500);
        player.alive = false;
        results.push({name,result});
      },
      $httpClient: {post(req, cb) {
        const rows = requestRows(provider, req.body);
        const call = {player, rows, accepted: [], done: false};
        for (const row of rows) {
          assert(!calls.some(old => old.accepted.includes(row.text)), "resubmitting cached " + row.text);
          assert(!calls.some(old => !old.done && old.player.alive && old.rows.some(r => r.text === row.text)), "duplicate live request");
        }
        calls.push(call);
        const live = calls.filter(c => c.player.alive && !c.done);
        if (provider === "0") assert(live.length <= 4);
        assert(live.filter(c => c.rows.length > 1).length <= 32);
        assert(live.filter(c => c.rows.length === 1).length <= 1);
        peak = Math.max(peak, live.length);
        // A repair and fresh batches are in flight when the original player request closes.
        const delay = rows.length === 1 && name === "first" ? (overlap ? 1000 : 9000) : 2400;
        held(delay, () => {
          call.done = true;
          const reply = providerReply(provider, rows, row => {
            if (row.text === "Cue 5" && name === "first" && rows.length > 1) return "";
            if (!call.accepted.includes(row.text)) call.accepted.push(row.text);
            return "译" + row.text.slice(4);
          });
          cb(null, {status:200}, JSON.stringify(reply));
        });
      }}
    });
    return player;
  }
  const first = start("first");
  if (overlap) later(600, () => start("overlap"));
  else if (hardDeadline) later(7500, () => start("retry"));
  else if (twice) {
    later(1000, () => { first.alive = false; });
    later(3000, () => {
      const second = start("second");
      later(1600, () => { second.alive = false; });
    });
    later(7500, () => start("last"));
  } else {
    later(3300, () => { first.alive = false; });
    later(6000, () => start("retry"));
  }
  while (events.length) {
    events.sort((a,b) => a.at - b.at);
    const event = events.shift();
    now = event.at;
    event.fn();
  }
  assert(peak <= 33);
  if (twice) {
    assert.equal(calls.length, 2, "at most one replay after an unknown result");
    assert.equal(results.length, 1);
    assert(!results[0].result.body.includes("<p"));
  } else {
    if (hardDeadline) {
      const firstResponse = results.shift();
      assert.equal(firstResponse.result.status, 503);
      assert(!firstResponse.result.body.includes("<p"));
    }
    assert.equal(results.length, overlap ? 2 : 1);
    for (const {result} of results) {
      assert.deepEqual([...result.body.matchAll(/译(\d+)/g)].map(m => Number(m[1])), Array.from({length:count}, (_, i) => i));
    }
    assert(calls.some(c => c.rows.length === 1 && c.accepted.includes("Cue 5")));
    if (overlap) assert(calls.every(c => c.player.name === "first"));
    else assert(calls.some(c => c.player.name === "retry"));
  }
}

for (const provider of ["0","1","2","3","4"]) {
  interruptedPlayback(provider);
  interruptedPlayback(provider, false, true);
  interruptedPlayback(provider, true);
  interruptedPlayback(provider, false, false, true);
}
console.log("PASS: all providers resume cancelled requests, reuse cached cues, scale fresh slots toward 7.5s and reserve one repair slot, and bound uncertain resubmissions");

function dropFirst(n) {
  return (text, repair) => !repair && Number(text.slice(4)) < n;
}
for (const provider of ["0","1","2","3","4"]) {
  const small = play(32, provider, {batchDelay: 5700, repairDelay: 436, drop: dropFirst(2)});
  assert.equal(small.calls.length, 2);
  assert.equal(small.elapsed, 6136);
  assert(small.output.body.includes("译0"));
  const large = play(32, provider, {batchDelay: 5700, repairDelay: 1256, drop: dropFirst(9)});
  assert.equal(large.calls.length, 1, "defer nine missing cues rather than spend on a late repair");
  assert.equal(large.output.status, 503);
  const resumed = play(32, provider, {store: large.store});
  assert.equal(resumed.calls.length, 1);
  assert.equal(resumed.calls[0].rows.length, 9);
  assert(resumed.output.body.includes("译31"));

  const learned = play(64, provider, {batchDelay: rows => rows[0].text === "Cue 0" ? 1000 : 5700,
    repairDelay: 1300, drop: (text, repair) => !repair && (text === "Cue 0" || text === "Cue 32")});
  assert.equal(learned.calls.filter(c => c.repair).length, 1, "allow for measured slow one-cue repairs");
  assert.equal(learned.output.status, 503);
}

const issues = play(7, "4", {alterRows: rows => [
  {...rows[0],id:rows[0].id.slice(1)}, {...rows[1],text:" "},
  rows[3], {...rows[3],text:"conflicting sensitive text"}, rows[4], rows[4],
  {...rows[5],id:"invalid"}, rows[6]
]});
const counted = issues.logs.find(s => s.includes(" counts="));
assert.deepEqual(JSON.parse(counted.split(" counts=")[1]), {
  absentIds:2, emptyIds:1, unknownRows:1, conflictIds:1, duplicateRows:2, correctedIds:1
});
assert(!issues.logs.some(s => s.includes("conflicting sensitive text") || s.includes("Cue 0")));
assert.deepEqual(issues.calls[1].rows.map(row => row.text), ["Cue 1","Cue 2","Cue 3","Cue 5"]);
assert(issues.output.body.includes("译6"));

function cacheFault(mode, persistent) {
  let failures = 0;
  return (store, value, key) => {
    if (Object.keys(JSON.parse(value).items).length && (persistent || failures === 0)) {
      failures++;
      if (mode === "exception") throw Error("storage write failed");
      return mode === "silent"; // false explicitly fails, true simulates a lost write.
    }
    store.set(key, value);
    return true;
  };
}
for (const mode of ["false", "silent", "exception"]) {
  const transient = play(32, "4", {writeCache: cacheFault(mode, false)});
  assert.equal(transient.calls.length, 1);
  assert(transient.output.body.includes("译31"));
  assert.equal(play(32, "4", {store: transient.store}).calls.length, 0);
  const broken = play(32, "4", {writeCache: cacheFault(mode, true)});
  assert.equal(broken.calls.length, 1);
  assert(!broken.output.body.includes("<p"));
  assert.match(broken.output.headers["X-YT-AutoTrans"], /cached=0;requested=0;ok=0/);
  assert.match(broken.output.headers["X-YT-AutoTrans"], /status=storage unavailable/);
  const snapshot = [...broken.store].find(([k]) => k.startsWith("yt_tt_resume_") && !k.endsWith("_owner"))[1];
  assert.equal(Object.keys(JSON.parse(snapshot).flights).length, 1);
}
console.log("PASS: repair cost by size and latency, deferred repair on retry, AI counts and prompt, verified cache writes and storage faults");
