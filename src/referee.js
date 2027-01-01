export const MATCH_STATES = Object.freeze({
  PRE_MATCH: 'PRE_MATCH',
  PLAYING: 'PLAYING',
  STOPPED: 'STOPPED',
  HALF_TIME: 'HALF_TIME',
  SECOND_HALF: 'SECOND_HALF',
  FULL_TIME: 'FULL_TIME'
});

export function createReferee() {
  let state = MATCH_STATES.PRE_MATCH;
  let lastDecision = 'لم تبدأ المباراة';
  let stoppageReason = null;
  let half = 1;
let firstHalfAddedTime = 0;
let secondHalfAddedTime = 0;

let stoppageStartedAt = null;
let firstHalfStoppageSeconds = 0;
let secondHalfStoppageSeconds = 0;
let stoppageCount = 0;


  function reset() {
    state = MATCH_STATES.PRE_MATCH;
    lastDecision = 'لم تبدأ المباراة';
    stoppageReason = null;
    half = 1;

    firstHalfAddedTime = 0;
    secondHalfAddedTime = 0;

    stoppageStartedAt = null;
    firstHalfStoppageSeconds = 0;
    secondHalfStoppageSeconds = 0;
    stoppageCount = 0;

    return true;
  }

  function startMatch() {
    if (state !== MATCH_STATES.PRE_MATCH) return false;

    state = MATCH_STATES.PLAYING;
    lastDecision = 'صافرة بداية المباراة';
    return true;
  }

  function stopPlay(reason) {
    if (
      state !== MATCH_STATES.PLAYING &&
      state !== MATCH_STATES.SECOND_HALF
    ) return false;

    if (stoppageStartedAt === null) {
      stoppageStartedAt = performance.now();
    }

    state = MATCH_STATES.STOPPED;
    stoppageReason = reason;
    lastDecision = reason;
    return true;
  }

  function startStoppage() {
  if (
    state !== MATCH_STATES.PLAYING &&
    state !== MATCH_STATES.SECOND_HALF
  ) return false;

  if (stoppageStartedAt !== null) return false;

  stoppageStartedAt = performance.now();
  return true;
}

function endStoppage() {
  if (stoppageStartedAt === null) return false;

  const elapsed = Math.max(
    0,
    (performance.now() - stoppageStartedAt) / 1000
  );

  if (half === 1) {
    firstHalfStoppageSeconds += elapsed;
  } else {
    secondHalfStoppageSeconds += elapsed;
  }

  stoppageStartedAt = null;
  stoppageCount++;
  return elapsed;
}

function getStoppageStats() {
  return {
    firstHalfSeconds: firstHalfStoppageSeconds,
    secondHalfSeconds: secondHalfStoppageSeconds,
    totalSeconds:
      firstHalfStoppageSeconds + secondHalfStoppageSeconds,
    count: stoppageCount,
    isStoppageActive: stoppageStartedAt !== null
  };
}

function resumePlay(decision = 'استئناف اللعب') {
    if (state !== MATCH_STATES.STOPPED) return false;

  endStoppage();

    state = half === 1
      ? MATCH_STATES.PLAYING
      : MATCH_STATES.SECOND_HALF;

    stoppageReason = null;
    lastDecision = decision;
    return true;
  }

  function beginHalfTime() {
    if (state !== MATCH_STATES.PLAYING) return false;

    state = MATCH_STATES.HALF_TIME;
    lastDecision = 'صافرة نهاية الشوط الأول';
    return true;
  }

  function startSecondHalf() {
    if (state !== MATCH_STATES.HALF_TIME) return false;

    half = 2;
    state = MATCH_STATES.SECOND_HALF;
    lastDecision = 'صافرة بداية الشوط الثاني';
    return true;
  }

  function finishMatch() {
    if (
      state !== MATCH_STATES.SECOND_HALF &&
      state !== MATCH_STATES.PLAYING
    ) return false;

    state = MATCH_STATES.FULL_TIME;
    lastDecision = 'صافرة نهاية المباراة';
    return true;
  }

  function setAddedTime(minutes) {
    if (!Number.isFinite(minutes) || minutes < 0) return false;

    if (half === 1) {
      firstHalfAddedTime = Math.floor(minutes);
    } else {
      secondHalfAddedTime = Math.floor(minutes);
    }

    return true;
  }

  function getStatus() {
    return {
      state,
      lastDecision,
      stoppageReason,
      half,
      firstHalfAddedTime,
      secondHalfAddedTime,
      addedTime: half === 1
        ? firstHalfAddedTime
        : secondHalfAddedTime,
      isPlaying:
        state === MATCH_STATES.PLAYING ||
        state === MATCH_STATES.SECOND_HALF,
      isFinished: state === MATCH_STATES.FULL_TIME
    };
  }

  return {
    reset,
    startMatch,
    stopPlay,
    startStoppage,
    endStoppage,
    getStoppageStats,
    resumePlay,
    beginHalfTime,
    startSecondHalf,
    finishMatch,
    setAddedTime,
    getStatus
  };
}
