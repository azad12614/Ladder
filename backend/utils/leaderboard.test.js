// backend/utils/leaderboard.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const {
  isIiuc,
  toLeaderboard,
  parseRatedList,
  createLeaderboard,
} = require("./leaderboard");

const coder = (handle, organization) => ({
  handle,
  organization,
  firstName: "A",
  rating: 1200,
  maxRating: 1300,
  rank: "pupil",
  maxRank: "specialist",
});

test("isIiuc accepts the four known spellings, ignoring case and spaces", () => {
  for (const name of [
    "IIUC",
    " iiuc ",
    "Internation islamic university chittagong",
    "International Islamic University Chittagong,71",
    "International Islamic University Chittagong",
  ]) {
    assert.equal(isIiuc(name), true, name);
  }
});

test("isIiuc rejects other schools and missing values", () => {
  for (const name of ["MIT", "", undefined, null, 42]) {
    assert.equal(isIiuc(name), false, String(name));
  }
});

test("toLeaderboard keeps only IIUC coders and fills missing fields", () => {
  const rows = toLeaderboard([
    coder("keep", "IIUC"),
    coder("drop", "MIT"),
    { handle: "bare", organization: "IIUC", rating: 900, maxRating: 900 },
  ]);
  assert.deepEqual(rows.map((r) => r.handle), ["keep", "bare"]);
  assert.equal(rows[1].name, "");
  assert.equal(rows[1].rank, "unrated");
});

test("parseRatedList rejects a failed or malformed response", () => {
  assert.throws(() => parseRatedList({ status: "FAILED" }));
  assert.throws(() => parseRatedList({ status: "OK", result: "x" }));
  assert.throws(() => parseRatedList(undefined));
  assert.deepEqual(parseRatedList({ status: "OK", result: [] }), []);
});

test("cache calls Codeforces once while fresh, again after the ttl", async () => {
  let calls = 0;
  let time = 0;
  const lb = createLeaderboard({
    fetchRatedList: async () => (calls++, [coder("a", "IIUC")]),
    ttlMs: 1000,
    now: () => time,
  });
  await lb.get();
  await lb.get();
  assert.equal(calls, 1);
  time = 1001;
  await lb.get();
  assert.equal(calls, 2);
});

test("cache shares one request between concurrent callers", async () => {
  let calls = 0;
  const lb = createLeaderboard({
    fetchRatedList: async () => (calls++, [coder("a", "IIUC")]),
  });
  await Promise.all([lb.get(), lb.get(), lb.get()]);
  assert.equal(calls, 1);
});

test("cache serves stale rows when a refresh fails", async () => {
  let fail = false;
  let time = 0;
  const lb = createLeaderboard({
    fetchRatedList: async () => {
      if (fail) throw new Error("down");
      return [coder("a", "IIUC")];
    },
    ttlMs: 1000,
    now: () => time,
  });
  await lb.get();
  fail = true;
  time = 5000;
  const result = await lb.get();
  assert.equal(result.rows.length, 1);
});

test("cache throws when the first load fails", async () => {
  const lb = createLeaderboard({
    fetchRatedList: async () => {
      throw new Error("down");
    },
  });
  await assert.rejects(lb.get(), /down/);
});
