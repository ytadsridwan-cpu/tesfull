const $ = (id) => document.getElementById(id);
const defaultAvatar = "assets/images/default-avatar.svg";
let profilePhoto = localStorage.getItem("vibesPhoto") || defaultAvatar;
let nickname = localStorage.getItem("vibesNickname") || "";
let pendingPhoto = "";

function showApp() {
  $("welcomeScreen").classList.add("hidden");
  $("app").classList.remove("hidden");
  $("player").classList.remove("hidden");
  updateProfileUI();
  openPage("old");
}
function updateProfileUI() {
  const name = nickname || "Pendengar";
  ["sideNickname","topNickname"].forEach(id => $(id).textContent = name);
  ["sideAvatar","topAvatar","accountAvatar"].forEach(id => $(id).src = profilePhoto);
  $("editNickname").value = nickname;
}
function finishIntro() {
  $("introScreen").classList.add("hidden");
  if (nickname) showApp();
  else $("welcomeScreen").classList.remove("hidden");
}
const video = $("introVideo");
video.addEventListener("ended", finishIntro);
video.addEventListener("error", () => $("introFallback").classList.remove("hidden"));
$("skipIntro").addEventListener("click", finishIntro);
$("skipVideo").addEventListener("click", finishIntro);
video.addEventListener("loadeddata", () => $("introFallback").classList.add("hidden"));

function readPhoto(file, callback) {
  if (!file) return;
  if (!file.type.startsWith("image/")) return alert("Pilih file gambar.");
  const reader = new FileReader();
  reader.onload = () => callback(reader.result);
  reader.readAsDataURL(file);
}
$("photoInput").addEventListener("change", e => readPhoto(e.target.files[0], data => {
  pendingPhoto = data; $("photoPreview").src = data; $("photoPreview").classList.remove("hidden");
}));
$("welcomeForm").addEventListener("submit", e => {
  e.preventDefault();
  nickname = $("nicknameInput").value.trim();
  if (!nickname) return;
  if (pendingPhoto) profilePhoto = pendingPhoto;
  localStorage.setItem("vibesNickname", nickname);
  localStorage.setItem("vibesPhoto", profilePhoto);
  showApp();
});

let currentCollection = oldSongs;
let currentPlaybackCollection = oldSongs;
let currentSongIndex = -1;
function openPage(page) {
  const pageSections = [$("musicPage"), $("accountPage")];
  pageSections.forEach(section => {
    section.style.opacity = "0";
    section.style.transform = "translateY(10px)";
    section.style.transition = "opacity 0.4s cubic-bezier(.22,1,.36,1), transform 0.4s cubic-bezier(.22,1,.36,1)";
  });
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.page === page));
  $("musicPage").classList.toggle("hidden", page === "account");
  $("accountPage").classList.toggle("hidden", page !== "account");
  requestAnimationFrame(() => {
    pageSections.forEach(section => {
      if (!section.classList.contains("hidden")) {
        section.style.opacity = "1";
        section.style.transform = "translateY(0)";
      }
    });
  });
  if (page === "account") {
    $("pageTitle").textContent = "Account";
    $("editNickname").value = nickname;
    $("accountAvatar").src = profilePhoto;
    return;
  }
  currentCollection = page === "viral" ? viralSongs : oldSongs;
  $("pageTitle").textContent = page === "viral" ? "Lagu Viral" : "Lagu Old";
  $("collectionTitle").textContent = page === "viral" ? "Vibes Viral" : "Vibes Old";
  renderSongs();
}
document.querySelectorAll(".nav-btn").forEach(btn => btn.addEventListener("click", () => openPage(btn.dataset.page)));

function renderSongs() {
  const list = $("songList"); list.innerHTML = "";
  $("songCount").textContent = `${currentCollection.length} lagu`;
  $("emptyMessage").classList.toggle("hidden", currentCollection.length > 0);
  currentCollection.forEach((song, index) => {
    const row = document.createElement("div"); row.className = "song-row";
    const number = document.createElement("span"); number.className = "song-number"; number.textContent = String(index + 1).padStart(2,"0");
    const info = document.createElement("div"); info.className = "song-info";
    const title = document.createElement("b"); title.textContent = song.title;
    const artist = document.createElement("span"); artist.textContent = song.artist || "";
    info.append(title, artist);
    const play = document.createElement("button"); play.className = "song-play"; play.textContent = "Putar";
    play.addEventListener("click", () => playSong(song, index, currentCollection));
    row.append(number, info, play); list.append(row);
  });
}
function playSong(song, index = -1, collection = currentCollection) {
  const audio = $("audioPlayer");
  currentPlaybackCollection = collection;
  currentSongIndex = index;
  audio.src = song.src;
  $("nowTitle").textContent = song.title;
  $("nowArtist").textContent = song.artist || "Artis tidak diketahui";
  audio.play().then(() => $("playPause").textContent = "Ⅱ").catch(() => alert("File lagu tidak ditemukan atau format tidak didukung. Periksa lokasi file di folder assets."));
}
$("playPause").addEventListener("click", () => {
  const audio = $("audioPlayer");
  if (!audio.src) return;
  if (audio.paused) audio.play().then(() => $("playPause").textContent = "Ⅱ");
  else { audio.pause(); $("playPause").textContent = "▶"; }
});
const audio = $("audioPlayer");
function timeText(seconds) { if (!Number.isFinite(seconds)) return "0:00"; return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,"0")}`; }
audio.addEventListener("timeupdate", () => {
  $("currentTime").textContent = timeText(audio.currentTime);
  $("duration").textContent = timeText(audio.duration);
  $("progress").value = audio.duration ? audio.currentTime / audio.duration * 100 : 0;
});
$("progress").addEventListener("input", e => { if (audio.duration) audio.currentTime = audio.duration * Number(e.target.value) / 100; });
audio.addEventListener("ended", () => {
  const nextIndex = currentSongIndex + 1;
  if (currentSongIndex >= 0 && nextIndex < currentPlaybackCollection.length) {
    playSong(currentPlaybackCollection[nextIndex], nextIndex, currentPlaybackCollection);
  } else {
    $("playPause").textContent = "▶";
    $("currentTime").textContent = "0:00";
    $("progress").value = 0;
  }
});

$("editPhoto").addEventListener("change", e => readPhoto(e.target.files[0], data => { pendingPhoto = data; $("accountAvatar").src = data; }));
$("saveProfile").addEventListener("click", () => {
  const newName = $("editNickname").value.trim();
  if (!newName) { $("profileStatus").textContent = "Nickname tidak boleh kosong."; return; }
  nickname = newName;
  if (pendingPhoto) profilePhoto = pendingPhoto;
  localStorage.setItem("vibesNickname", nickname);
  localStorage.setItem("vibesPhoto", profilePhoto);
  pendingPhoto = "";
  updateProfileUI();
  $("profileStatus").textContent = "Profil berhasil disimpan di browser ini.";
});

if (nickname) {
  // Intro tetap tampil saat halaman dibuka; setelah video selesai profil lama akan dipakai.
}
renderSongs();
