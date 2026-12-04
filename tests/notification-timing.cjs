const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const script = new vm.Script(fs.readFileSync(path.join(__dirname, "../yt_autotrans_ios.js"), "utf8"));

function run(mode, enabled) {
  let now = 100000, orders = 0;
  const epoch = now, events = [], notices = [], completions = [], store = new Map();
  class Clock extends Date { static now() { return now; } }
  function later(callback, delay) { events.push({at: now + delay, callback}); }
  const xml = "<timedtext><body>" + Array.from({length: 65}, (_, i) =>
    '<p t="' + i * 1000 + '" d="900">Cue ' + i + "</p>").join("") + "</body></timedtext>";
  const options = {thirdPartyAPI: "true", serviceNumber: "4", aiModel: "test", aiBaseUrl: "https://mock.invalid",
    aiKey: "private-test-key", notify: "false", notifyErrors: String(enabled)};
  script.runInNewContext({
    URL, Intl, Date: Clock, console: {log() {}}, setTimeout: later,
    $request: {url: "https://www.youtube.com/api/timedtext?v=fixture&lang=en"},
    $response: {headers: {}, get body() {
      if (mode === "startup") throw new TypeError("private-test-key");
      return xml;
    }},
    $argument: mode === "argument" ? "aiKey=%ZZ&notifyErrors=" + enabled : options,
    $persistentStore: {
      read: k => k.startsWith("yt_tt_meta_") ? JSON.stringify({sourceLang:"en", targetLang:"zh-Hant", createdAt:epoch, expiresAt:epoch+60000}) : store.get(k),
      write: (value, key) => store.set(key, value)
    },
    $notification: {post: (title, subtitle, message) => notices.push({at: now-epoch, subtitle, message})},
    $done: result => completions.push({at: now-epoch, result}),
    $httpClient: {post(req, cb) {
      const n = orders++;
      const result = mode === "callback" ? {get status() { throw new RangeError("private-test-key"); }} : {status: 401};
      // In the HTTP-error case, two other in-flight requests never answer.
      if (mode === "callback" || (mode === "http" && n === 0)) later(() => cb(null, result, ""), 125+n);
    }}
  });
  // Drive only this response's timers, including callbacks after it already finished.
  while (events.length) {
    events.sort((a,b) => a.at-b.at);
    const next = events.shift();
    now = next.at;
    next.callback();
  }
  assert.equal(completions.length, 1, mode);
  assert.equal(notices.length, Number(enabled), mode);
  if (enabled) {
    const [notice] = notices;
    assert.equal(notice.at, {startup:0, argument:0, callback:125, http:125, timeout:6500}[mode]);
    assert.match(notice.message, {startup:/TypeError/, argument:/URIError/, callback:/RangeError/, http:/401/, timeout:/等待时间/}[mode]);
    assert(!notice.message.includes("private-test-key"));
  }
  assert(completions[0].at <= 6500);
  if (mode !== "http") assert.equal(completions[0].result.status, 503);
  if (mode === "http") assert(orders > 1);
}
for (const mode of ["startup", "argument", "callback", "http", "timeout"]) {
  run(mode, true);
  run(mode, false);
}
console.log("PASS: immediate startup, argument, callback and provider errors, 6500ms timeout, opt-out, and no late duplicates");
