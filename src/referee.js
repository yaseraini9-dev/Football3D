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
  let addedTime = 0;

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

    state = MATCH_STATES.STOPPED;
    stoppageReason = reason;
    lastDecision = reason;
    return true;
  }

  function resumePlay(decision = 'استئناف اللعب') {
    if (state !== MATCH_STATES.STOPPED) return false;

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

    addedTime = Math.floor(minutes);
    return true;
  }

  function getStatus() {
    return {
      state,
      lastDecision,
      stoppageReason,
      half,
      addedTime,
      isPlaying:
        state === MATCH_STATES.PLAYING ||
        state === MATCH_STATES.SECOND_HALF,
      isFinished: state === MATCH_STATES.FULL_TIME
    };
  }

  return {
    startMatch,
    stopPlay,
    resumePlay,
    beginHalfTime,
    startSecondHalf,
    finishMatch,
    setAddedTime,
    getStatus
  };
}
