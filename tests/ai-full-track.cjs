const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const script = new vm.Script(fs.readFileSync(path.join(__dirname, "../yt_autotrans_ios.js"), "utf8"));

function requestRows(provider, body) {
  switch (provider) {
    case "0": return new URLSearchParams(body).get("q").split("\n").map(line => {
      const [, id, text] = /^@@YT(\d+)@@ (.*)$/.exec(line);
      return {id, text};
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

function play(count, provider, { drop, stall, store = new Map(), bilingual = false, batchDelay = 1400 } = {}) {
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
    $argument: { thirdPartyAPI: String(provider !== "0"), serviceNumber: provider,
      azureKey: "mock", deeplKey: "mock", youdaoId: "mock", youdaoSecret: "mock", aiModel: "mock", aiKey: "mock",
      aiBaseUrl: "https://mock.invalid", bilingual: String(bilingual), notify: "false", notifyErrors: "true" },
    $persistentStore: {
      read: key => key.startsWith("yt_tt_meta_") ? JSON.stringify({sourceLang: "en", targetLang: "zh-Hans", expiresAt: now + 120000}) : store.get(key),
      write: (value, key) => store.set(key, value)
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
        const reply = providerReply(provider, rows, row => drop && drop(row.text, repair) ? "" : "译" + row.text.slice(4));
        cb(null, {status: 200}, JSON.stringify(reply));
      }, repair ? 1200 : batchDelay);
    }}
  });
  while (!output && timers.length) {
    timers.sort((a,b) => a.at - b.at);
    const event = timers.shift();
    now = event.at;
    event.fn();
  }
  assert.equal(doneCount, 1);
  assert(now - 1000000 <= 6500);
  return {output, calls, peak, notices, store, elapsed: now - 1000000};
}

// More than 24 fresh batches, including one cue that requires repair.
for (const provider of ["0", "1", "2", "3", "4"]) {
  const complete = play(1025, provider, {drop: (text, repair) => text === "Cue 5" && !repair});
  assert.equal(complete.calls.filter(c => !c.repair).length, 33);
  assert.deepEqual(complete.calls.filter(c => c.repair).flatMap(c => c.rows.map(r => r.text)), ["Cue 5"]);
  assert.equal(complete.peak.fresh, 16);
  assert(complete.peak.total <= 17);
  assert.equal(complete.peak.repair, 1);
  assert.deepEqual([...complete.output.body.matchAll(/译(\d+)/g)].map(m => Number(m[1])), Array.from({length: 1025}, (_, i) => i));
  assert(!complete.output.body.includes("Cue "));
  const fast = play(859, provider, {batchDelay: 2400});
  assert(fast.elapsed <= 7500 && fast.output.body.includes("译858"));
  assert(fast.peak.fresh > 4 && fast.peak.fresh <= 16);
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
  const count = twice ? 32 : 859;
  const body = "<timedtext><body>" + Array.from({length: count}, (_, i) =>
    '<p t="' + i * 1000 + '" d="900">Cue ' + i + '</p>').join("") + "</body></timedtext>";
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
        assert(live.filter(c => c.rows.length > 1).length <= 16);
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
  assert(peak <= 17);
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
