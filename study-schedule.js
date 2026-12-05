import {senseKey} from './word-bank.js';
// 第一次答對排一天後；到期答對才延長間隔，避免同一天重複刷題跳級。
const day = 86_400_000;
const days = [1, 3, 7, 14, 30];
const retry = 10 * 60_000;

export function restoreReview(value, now = Date.now()) {
  return {
    stage: Number.isInteger(value?.stage) && value.stage >= 0 && value.stage <= days.length ? value.stage : 0,
    dueAt: Number.isSafeInteger(value?.dueAt) && value.dueAt >= 0 && value.dueAt <= now + 31 * day
      ? value.dueAt : now,
  };
}

export function recordReview(previous, correct, now = Date.now()) {
  if (!correct) return {stage: 0, dueAt: now + retry};
  const review = restoreReview(previous, now);
  if (review.stage > 0 && review.dueAt > now) return review;
  const stage = Math.min(review.stage + 1, days.length);
  return {stage, dueAt: now + days[stage - 1] * day};
}

export function dueWords(words, progress, now = Date.now()) {
  return words.filter(w => progress[senseKey(w)]?.review?.dueAt <= now)
    .sort((a,b) => progress[senseKey(a)].review.dueAt - progress[senseKey(b)].review.dueAt);
}
