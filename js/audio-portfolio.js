const trackList = document.querySelector("#track-list");
const audioStatus = document.querySelector("#audio-status");
const playerPanel = document.querySelector("#audio-player");
const nowPlayingTitle = document.querySelector("#now-playing-title");
const playToggle = document.querySelector("#play-toggle");
const playbackProgress = document.querySelector("#playback-progress");
const currentTimeLabel = document.querySelector("#current-time");
const durationLabel = document.querySelector("#track-duration");
const volumeControl = document.querySelector("#volume-control");
const audio = new Audio();
audio.preload = "none";

let tracks = [];
let currentTrackIndex = -1;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function updatePlayButtons() {
  trackList.querySelectorAll("[data-track-index]").forEach((button) => {
    const index = Number(button.dataset.trackIndex);
    const isPlaying = index === currentTrackIndex && !audio.paused;
    button.textContent = isPlaying ? "Pause" : "Play";
    button.setAttribute("aria-label", `${isPlaying ? "Pause" : "Play"} ${tracks[index].title}`);
    button.setAttribute("aria-pressed", String(isPlaying));
  });
  playToggle.textContent = audio.paused ? "▶" : "Ⅱ";
  playToggle.setAttribute("aria-label", audio.paused ? "Play" : "Pause");
}

function updatePlaybackPosition() {
  if (currentTrackIndex < 0) {
    return;
  }
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  playbackProgress.max = String(duration);
  playbackProgress.value = String(audio.currentTime);
  playbackProgress.disabled = duration === 0;
  currentTimeLabel.textContent = formatTime(audio.currentTime);
  durationLabel.textContent = formatTime(duration);
}

function setCurrentTrack(index) {
  currentTrackIndex = index;
  const track = tracks[index];
  audio.pause();
  audio.src = track.src;
  audio.load();
  nowPlayingTitle.textContent = track.title;
  playbackProgress.value = "0";
  playbackProgress.max = "0";
  playbackProgress.disabled = true;
  currentTimeLabel.textContent = "0:00";
  durationLabel.textContent = "0:00";
  playToggle.disabled = false;
  audioStatus.textContent = `Ready to play ${track.title}.`;
  updatePlayButtons();
}

async function toggleTrack(index) {
  if (tracks[index].unsupported) {
    return;
  }
  if (currentTrackIndex !== index) {
    setCurrentTrack(index);
  } else if (!audio.paused) {
    audio.pause();
    return;
  }

  try {
    await audio.play();
    audioStatus.textContent = `Playing ${tracks[index].title}.`;
  } catch (error) {
    audioStatus.textContent = `Could not play ${tracks[index].title}. Check that the file is a supported audio format.`;
    console.error(`Could not play audio track "${tracks[index].title}":`, error);
  }
  updatePlayButtons();
}

function renderTracks() {
  const fragment = document.createDocumentFragment();

  tracks.forEach((track, index) => {
    const row = document.createElement("li");
    row.className = "track-row";

    const button = document.createElement("button");
    button.className = "track-button";
    button.type = "button";
    button.dataset.trackIndex = String(index);
    button.disabled = track.unsupported;
    button.textContent = track.unsupported ? "Unavailable" : "Play";
    button.setAttribute("aria-label", `${track.unsupported ? "Unavailable" : "Play"} ${track.title}`);
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => toggleTrack(index));

    const details = document.createElement("div");
    details.className = "track-details";
    const title = document.createElement("h2");
    title.textContent = track.title;
    const format = document.createElement("p");
    format.className = "track-format mono";
    format.textContent = track.unsupported ? `${track.format} · not supported by this browser` : track.format;
    details.append(title, format);
    row.append(button, details);
    fragment.append(row);
  });

  trackList.replaceChildren(fragment);
  playerPanel.hidden = tracks.length === 0;
  audioStatus.textContent = tracks.length
    ? `${tracks.length} track${tracks.length === 1 ? "" : "s"} found. Choose a track to play.`
    : "No audio files found yet. Add music to audio/portfolio/ and rebuild.";
}

async function loadTracks() {
  try {
    const response = await fetch("data/audio-files.json");
    if (!response.ok) {
      throw new Error(`Audio manifest request failed with status ${response.status}`);
    }

    const manifest = await response.json();
    if (!Array.isArray(manifest)) {
      throw new Error("Audio manifest must contain an array");
    }

    const audioProbe = new Audio();
    tracks = manifest.filter((track) =>
      track
      && typeof track.title === "string"
      && typeof track.src === "string"
      && track.src.startsWith("audio/portfolio/")
      && typeof track.type === "string"
      && /^audio\/[a-z0-9.+-]+$/i.test(track.type)
      && /\.(mp3|wav|ogg|m4a|flac)$/i.test(track.src)
    ).map((track) => ({
      ...track,
      format: track.src.split(".").pop().toUpperCase(),
      unsupported: !audioProbe.canPlayType(track.type) || audioProbe.canPlayType(track.type) === "no"
    }));
    renderTracks();
  } catch (error) {
    audioStatus.textContent = "Audio could not be loaded. Rebuild the audio manifest, then refresh.";
    console.error("Could not load audio manifest:", error);
  }
}

playToggle.addEventListener("click", () => {
  if (currentTrackIndex >= 0) {
    toggleTrack(currentTrackIndex);
  }
});

playbackProgress.addEventListener("input", () => {
  audio.currentTime = Number(playbackProgress.value);
});

volumeControl.addEventListener("input", () => {
  audio.volume = Number(volumeControl.value);
});

audio.addEventListener("timeupdate", updatePlaybackPosition);
audio.addEventListener("loadedmetadata", updatePlaybackPosition);
audio.addEventListener("play", updatePlayButtons);
audio.addEventListener("pause", updatePlayButtons);
audio.addEventListener("ended", () => {
  audio.currentTime = 0;
  updatePlaybackPosition();
  updatePlayButtons();
});
audio.addEventListener("error", () => {
  if (currentTrackIndex >= 0) {
    audioStatus.textContent = `Could not load ${tracks[currentTrackIndex].title}. The file may be missing or unsupported.`;
    updatePlayButtons();
  }
});
audio.volume = Number(volumeControl.value);
loadTracks();
