const postInput = document.getElementById("post-link");
const linkError = document.getElementById("link-error");
const followLink = document.getElementById("follow-link");
const followMessage = document.getElementById("follow-message");
const countdown = document.getElementById("countdown");
const confirmation = document.getElementById("follow-confirm");
const unlockButton = document.getElementById("unlock-button");
const status = document.getElementById("status");

const WAIT_MS = 15000;
const WAIT_KEY = "xrux_follow_started_at";
let timer = null;

function isValidPostLink(value) {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const parts = url.pathname.split("/").filter(Boolean);

    return (host === "x.com" || host === "twitter.com") &&
      parts.length === 3 &&
      parts[0].toLowerCase() === "0xrux" &&
      parts[1].toLowerCase() === "status" &&
      /^[0-9]+$/.test(parts[2]);
  } catch {
    return false;
  }
}

function remainingMs() {
  const started = Number(localStorage.getItem(WAIT_KEY) || 0);
  return started ? Math.max(0, WAIT_MS - (Date.now() - started)) : WAIT_MS;
}

function updateButton() {
  unlockButton.disabled = !(
    isValidPostLink(postInput.value) &&
    confirmation.checked &&
    remainingMs() === 0
  );
}

function refreshWaitMessage() {
  const remaining = remainingMs();

  if (remaining > 0) {
    followMessage.textContent =
      "You came back too fast. Tap Follow @0xrux, follow on X, then come back after the short wait.";

    countdown.textContent =
      `Please wait ${Math.ceil(remaining / 1000)} seconds before continuing.`;
  } else {
    followMessage.textContent =
      "Thanks for waiting. If you followed @0xrux, tick the confirmation box below.";

    countdown.textContent = "";
  }

  updateButton();
}

function startCountdown() {
  if (!localStorage.getItem(WAIT_KEY)) {
    localStorage.setItem(WAIT_KEY, String(Date.now()));
  }

  refreshWaitMessage();

  if (timer) clearInterval(timer);

  timer = setInterval(() => {
    refreshWaitMessage();

    if (remainingMs() === 0) {
      clearInterval(timer);
      timer = null;
    }
  }, 250);
}

followLink.addEventListener("click", startCountdown);

postInput.addEventListener("input", () => {
  linkError.textContent = "";
  updateButton();
});

confirmation.addEventListener("change", updateButton);

unlockButton.addEventListener("click", () => {
  if (!isValidPostLink(postInput.value)) {
    linkError.textContent = "Please enter a valid post link from @0xrux.";
    return;
  }

  if (remainingMs() > 0) {
    refreshWaitMessage();
    return;
  }

  if (!confirmation.checked) return;

  status.textContent = "Opening the Movie Hub…";
  window.location.href = "https://jtgflix.xyz/";
});

window.addEventListener("pageshow", refreshWaitMessage);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshWaitMessage();
});

if (localStorage.getItem(WAIT_KEY)) {
  refreshWaitMessage();

  if (remainingMs() > 0) {
    timer = setInterval(() => {
      refreshWaitMessage();

      if (remainingMs() === 0) {
        clearInterval(timer);
        timer = null;
      }
    }, 250);
  }
}

updateButton();
