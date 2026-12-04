/* KOTOBA Feed v2 — experimental client-side ranker
 * Works only with already-hydrated posts. No database calls or writes.
 * Expected fields: id, user_id, created_at, likeCount, replyCount, followedByMe
 */
(function (root) {
  "use strict";

  const CONFIG = Object.freeze({
    weights: { recency: 40, relationship: 30, interactions: 20, discovery: 10 },
    recencyHalfLifeHours: 24,
    maxConsecutiveByAuthor: 2
  });

  function timestamp(value) {
    const n = typeof value === "number" ? value : Date.parse(value);
    return Number.isFinite(n) ? n : 0;
  }

  function recencyScore(createdAt, now) {
    const ageHours = Math.max(0, (now - timestamp(createdAt)) / 3600000);
    return CONFIG.weights.recency * Math.pow(0.5, ageHours / CONFIG.recencyHalfLifeHours);
  }

  function interactionScore(post) {
    const likes = Math.max(0, Number(post.likeCount) || 0);
    const replies = Math.max(0, Number(post.replyCount) || 0);
    const likeSignal = Math.min(likes / 100, 1) * 0.4;
    const replySignal = Math.min(replies / 25, 1) * 0.6;
    return CONFIG.weights.interactions * (likeSignal + replySignal);
  }

  function discoveryScore(authorPostCount) {
    if (authorPostCount <= 1) return CONFIG.weights.discovery;
    if (authorPostCount === 2) return CONFIG.weights.discovery / 2;
    return 0;
  }

  function calculateFeedScore(post, authorPostCount, now) {
    const relationship = post.followedByMe ? CONFIG.weights.relationship : 0;
    return Number((
      recencyScore(post.created_at, now) +
      relationship +
      interactionScore(post) +
      discoveryScore(authorPostCount)
    ).toFixed(3));
  }

  function chronological(a, b) {
    const timeDiff = timestamp(b.created_at) - timestamp(a.created_at);
    if (timeDiff !== 0) return timeDiff;
    return String(b.id).localeCompare(String(a.id));
  }

  function applyAuthorDiversity(posts, maxConsecutive) {
    const remaining = posts.slice();
    const result = [];
    while (remaining.length) {
      const lastAuthor = result.length ? result[result.length - 1].user_id : null;
      let run = 0;
      for (let i = result.length - 1; i >= 0 && result[i].user_id === lastAuthor; i--) run++;
      let nextIndex = 0;
      if (run >= maxConsecutive) {
        const alternative = remaining.findIndex(p => p.user_id !== lastAuthor);
        if (alternative !== -1) nextIndex = alternative;
      }
      result.push(remaining.splice(nextIndex, 1)[0]);
    }
    return result;
  }

  function fallbackChronological(posts) {
    const seen = new Set();
    return posts
      .filter(p => p && p.id != null && !seen.has(String(p.id)) && seen.add(String(p.id)))
      .slice()
      .sort(chronological);
  }

  function rankFeedPosts(posts, options) {
    const input = Array.isArray(posts) ? posts : [];
    const now = options && Number.isFinite(options.now) ? options.now : Date.now();
    const seen = new Set();
    const unique = input.filter(p => {
      if (!p || p.id == null || seen.has(String(p.id))) return false;
      seen.add(String(p.id));
      return true;
    });

    try {
      const authorCounts = new Map();
      for (const post of unique) {
        const key = String(post.user_id ?? "");
        authorCounts.set(key, (authorCounts.get(key) || 0) + 1);
      }
      const scored = unique.map(post => ({
        ...post,
        _kotobaFeedScore: calculateFeedScore(
          post,
          authorCounts.get(String(post.user_id ?? "")) || 1,
          now
        )
      }));
      scored.sort((a, b) =>
        (b._kotobaFeedScore - a._kotobaFeedScore) || chronological(a, b)
      );
      return applyAuthorDiversity(scored, CONFIG.maxConsecutiveByAuthor);
    } catch (_error) {
      return fallbackChronological(unique);
    }
  }

  root.KotobaFeedRanker = Object.freeze({
    CONFIG,
    calculateFeedScore,
    rankFeedPosts,
    applyAuthorDiversity,
    fallbackChronological
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
