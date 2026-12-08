// backend/utils/leaderboard.js
// IIUC leaderboard built from the Codeforces rated list, cached in memory.

const IIUC_ORGANIZATIONS = new Set([
  "iiuc",
  "internation islamic university chittagong",
  "international islamic university chittagong,71",
  "international islamic university chittagong",
]);

const ONE_HOUR_MS = 60 * 60 * 1000;

const isIiuc = (organization) =>
  typeof organization === "string" &&
  IIUC_ORGANIZATIONS.has(organization.trim().toLowerCase());

const toRow = (coder) => ({
  handle: coder.handle,
  name: coder.firstName ?? "",
  rating: coder.rating,
  maxRating: coder.maxRating,
  rank: coder.rank ?? "unrated",
  maxRank: coder.maxRank ?? "unrated",
});

const toLeaderboard = (ratedList) =>
  ratedList.filter((coder) => isIiuc(coder.organization)).map(toRow);

// Fail fast at the boundary: Codeforces must answer with status OK and a list.
const parseRatedList = (body) => {
  if (body?.status !== "OK" || !Array.isArray(body.result)) {
    throw new Error("Unexpected Codeforces response");
  }
  return body.result;
};

const fetchCodeforcesRatedList = async () => {
  const res = await fetch("https://codeforces.com/api/user.ratedList", {
    signal: AbortSignal.timeout(30000),
  });
  return parseRatedList(await res.json());
};

// Serves the cached rows while they are fresh. If a refresh fails, it serves
// the last good rows. It throws only when it has never loaded anything.
const createLeaderboard = ({
  fetchRatedList = fetchCodeforcesRatedList,
  ttlMs = ONE_HOUR_MS,
  now = Date.now,
} = {}) => {
  let rows = null;
  let loadedAt = 0;
  let inFlight = null;

  const refresh = async () => {
    try {
      rows = toLeaderboard(await fetchRatedList());
      loadedAt = now();
    } catch (err) {
      if (rows === null) throw err;
      console.error("Leaderboard refresh failed, serving stale data:", err.message);
    } finally {
      inFlight = null;
    }
  };

  const get = async () => {
    const fresh = rows !== null && now() - loadedAt < ttlMs;
    if (!fresh) {
      inFlight ??= refresh();
      await inFlight;
    }
    return { updatedAt: new Date(loadedAt).toISOString(), rows };
  };

  return { get };
};

module.exports = { isIiuc, toLeaderboard, parseRatedList, createLeaderboard };
