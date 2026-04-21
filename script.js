const insertButton = document.getElementById("insertButton");
const flushButton = document.getElementById("flushButton");
const visualLever = document.getElementById("visualLever");
const insertZone = document.getElementById("insertZone");
const toilet = document.getElementById("toilet");
const personFrame = document.getElementById("personFrame");
const personImage = document.getElementById("personImage");
const photoFallback = document.getElementById("photoFallback");
const countdownTimer = document.getElementById("countdownTimer");
// Rollback switch: set this back to 1 to restore single-flush behavior.
const flushCycles = 4;
const singleFlushDuration = 1320;
const flushCycleGap = 40;
const flushDuration = singleFlushDuration * flushCycles + flushCycleGap * (flushCycles - 1);
const countdownTarget = new Date("2026-05-02T09:00:00+09:00").getTime();
const videoId = "qJzRsQ_6i6k";
const videoStart = 91;
const videoEnd = 101;

let isInserted = false;
let isFlushing = false;
let youtubePlayer;
let youtubeReady = false;
let pendingVideoPlayback = false;

personImage.addEventListener("error", () => {
  personImage.style.display = "none";
  photoFallback.style.display = "grid";
});

function playMiniVideo() {
  if (!youtubeReady || !youtubePlayer) {
    pendingVideoPlayback = true;
    return;
  }

  pendingVideoPlayback = false;
  youtubePlayer.unMute();
  youtubePlayer.setVolume(100);
  youtubePlayer.seekTo(videoStart, true);
  youtubePlayer.playVideo();
}

function stopMiniVideo() {
  pendingVideoPlayback = false;

  if (youtubePlayer && youtubeReady) {
    youtubePlayer.pauseVideo();
    youtubePlayer.seekTo(videoStart, true);
  }
}

function updateCountdown() {
  const now = Date.now();
  const distance = countdownTarget - now;

  if (distance <= 0) {
    countdownTimer.textContent = "D-DAY";
    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((distance / (1000 * 60)) % 60);
  const seconds = Math.floor((distance / 1000) % 60);

  countdownTimer.textContent = `${days}일 ${hours}시간 ${minutes}분 ${seconds}초`;
}

function insertPerson() {
  if (isInserted || isFlushing) return;

  isInserted = true;
  personFrame.classList.remove("inserted");
  void personFrame.offsetWidth;
  personFrame.classList.add("inserted");

  flushButton.disabled = false;
  playMiniVideo();
}

function runFlushCycle(cycleIndex = 0) {
  toilet.classList.remove("flushing", "lever-pulled");
  personFrame.classList.remove("flushing-cycle");
  void toilet.offsetWidth;
  toilet.classList.add("lever-pulled", "flushing");
  personFrame.classList.add("flushing-cycle");

  if (cycleIndex >= flushCycles - 1) {
    return;
  }

  window.setTimeout(() => {
    runFlushCycle(cycleIndex + 1);
  }, singleFlushDuration + flushCycleGap);
}

function flushToilet() {
  if (!isInserted || isFlushing) return;

  isFlushing = true;
  flushButton.disabled = true;
  insertButton.disabled = true;
  runFlushCycle();

  window.setTimeout(() => {
    isInserted = false;
    isFlushing = false;
    toilet.classList.remove("flushing", "lever-pulled");
    personFrame.classList.remove("inserted", "flushing-cycle");
    flushButton.disabled = true;
    insertButton.disabled = false;
    stopMiniVideo();
  }, flushDuration);
}

window.onYouTubeIframeAPIReady = function onYouTubeIframeAPIReady() {
  youtubePlayer = new YT.Player("youtubePlayer", {
    videoId,
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      end: videoEnd,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      start: videoStart,
    },
    events: {
      onReady: (event) => {
        youtubeReady = true;
        event.target.setVolume(100);
        event.target.unMute();

        if (pendingVideoPlayback) {
          playMiniVideo();
        }
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.ENDED) {
          event.target.seekTo(videoStart, true);
          event.target.pauseVideo();
        }
      },
    },
  });
};

insertButton.addEventListener("click", insertPerson);
flushButton.addEventListener("click", flushToilet);
visualLever.addEventListener("click", flushToilet);
insertZone.addEventListener("click", insertPerson);

updateCountdown();
window.setInterval(updateCountdown, 1000);
