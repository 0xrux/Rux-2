const postInput = document.getElementById("post-link");
const linkError = document.getElementById("link-error");
const followLink = document.getElementById("follow-link");
const followMessage = document.getElementById("follow-message");
const countdown = document.getElementById("countdown");
const confirmation = document.getElementById("follow-confirm");
const unlockButton = document.getElementById("unlock-button");
const status = document.getElementById("status");

// A short waiting period prevents visitors from immediately skipping the follow step.
// This is a timing prompt only; it does not verify whether someone actually followed.
const WAIT_MS = 15000;
const WAIT_KEY = "xrux_follow_started_at";
let timer = null;

function isValidPostLink(value) {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase().replace(/^www\\./, "");
    return (host === "x.com" || host === "twitter.com") &&
      /^\\/0xrux\\/status\\/\\d+\\/?$/.test(url.pathname);
  } catch { return false; }
}

function waitRemaining() {
  const started = Number(sessionStorage.getItem(WAIT_KEY) || 0);
  return started ? Math.max(0, WAIT_MS - (Date.now() - started)) : WAIT_MS;
}

function updateButton() {
  const remaining = waitRemaining();
  unlockButton.disabled = !(isValidPostLink(postInput.value) && confirmation.checked && remaining === 0);
}

function showWait() {
  const remaining = waitRemaining();
  if (remaining > 0) {
    followMessage.textContent = "You came back too fast. Tap Follow @0xrux, follow on X, then come back after the short wait.";
    countdown.textContent = `Please wait ${Math.ceil(remaining / 1000)} seconds before continuing.`;
  } else {
    followMessage.textContent = "Thanks for waiting. If you followed @0xrux, tick the confirmation box below.";
    countdown.textContent = "";
  }
  updateButton();
}

followLink.addEventListener("click", () => {
  if (!sessionStorage.getItem(WAIT_KEY)) sessionStorage.setItem(WAIT_KEY, String(Date.now()));
  showWait();
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    showWait();
    if (waitRemaining() === 0) { clearInterval(timer); timer = null; }
  }, 500);
});

postInput.addEventListener("input", () => { linkError.textContent = ""; updateButton(); });
confirmation.addEventListener("change", updateButton);

unlockButton.addEventListener("click", () => {
  if (!isValidPostLink(postInput.value)) {
    linkError.textContent = "Please enter a valid post link from @0xrux.";
    return;
  }
  if (waitRemaining() > 0) {
    showWait();
    return;
  }
  if (!confirmation.checked) return;
  status.textContent = "Opening the Movie Hub…";
  window.location.href = "https://jtgflix.xyz/";
});

if (sessionStorage.getItem(WAIT_KEY)) {
  showWait();
  timer = setInterval(() => {
    showWait();
    if (waitRemaining() === 0) { clearInterval(timer); timer = null; }
  }, 500);
}
updateButton();
