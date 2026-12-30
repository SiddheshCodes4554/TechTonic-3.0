const searchForm = document.getElementById("searchForm");
const usernameInput = document.getElementById("usernameInput");
const searchBtn = document.getElementById("searchBtn");
const loadingEl = document.getElementById("loading");
const errorBox = document.getElementById("errorBox");
const errorTitle = document.getElementById("errorTitle");
const errorMessage = document.getElementById("errorMessage");
const profileCard = document.getElementById("profileCard");

const avatarEl = document.getElementById("avatar");
const displayNameEl = document.getElementById("displayName");
const handleEl = document.getElementById("handle");
const joinedEl = document.getElementById("joined");
const bioEl = document.getElementById("bio");
const repoCountEl = document.getElementById("repoCount");
const followersCountEl = document.getElementById("followersCount");
const followingCountEl = document.getElementById("followingCount");
const locationItem = document.getElementById("locationItem");
const companyItem = document.getElementById("companyItem");
const profileLink = document.getElementById("profileLink");

function setView({ loading = false, error = null, profile = false }) {
  loadingEl.classList.toggle("is-hidden", !loading);
  searchBtn.disabled = loading;

  if (error) {
    errorTitle.textContent = error.title;
    errorMessage.textContent = error.message;
    errorBox.classList.remove("is-hidden");
  } else {
    errorBox.classList.add("is-hidden");
  }

  profileCard.classList.toggle("is-hidden", !profile);
}

function formatNumber(value) {
  return Number.isFinite(value) ? value.toLocaleString() : "0";
}

function formatJoinDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return `Joined ${date.toLocaleDateString(undefined, { month: "short", year: "numeric" })}`;
}

function renderProfile(user) {
  const safeLogin = user.login || "unknown";
  const safeName = user.name && user.name.trim() ? user.name.trim() : safeLogin;

  avatarEl.src = user.avatar_url || "";
  avatarEl.alt = `${safeLogin}'s GitHub avatar`;
  displayNameEl.textContent = safeName;
  handleEl.textContent = `@${safeLogin}`;
  joinedEl.textContent = formatJoinDate(user.created_at);
  bioEl.textContent = user.bio && user.bio.trim()
    ? user.bio.trim()
    : "This developer hasn't added a bio yet.";

  repoCountEl.textContent = formatNumber(user.public_repos);
  followersCountEl.textContent = formatNumber(user.followers);
  followingCountEl.textContent = formatNumber(user.following);

  if (user.location && user.location.trim()) {
    locationItem.textContent = `📍 ${user.location.trim()}`;
    locationItem.classList.remove("is-hidden");
  } else {
    locationItem.textContent = "";
    locationItem.classList.add("is-hidden");
  }

  if (user.company && user.company.trim()) {
    companyItem.textContent = `🏢 ${user.company.trim()}`;
    companyItem.classList.remove("is-hidden");
  } else {
    companyItem.textContent = "";
    companyItem.classList.add("is-hidden");
  }

  profileLink.href = user.html_url || `https://github.com/${encodeURIComponent(safeLogin)}`;
  setView({ profile: true });
}

async function fetchProfile(rawUsername) {
  const username = rawUsername.trim().replace(/^@+/, "");

  if (!username) {
    setView({
      error: {
        title: "Username required",
        message: "Please enter a GitHub username before searching.",
      },
    });
    usernameInput.focus();
    return;
  }

  setView({ loading: true });

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (response.status === 404) {
      setView({
        error: {
          title: "User not found (404)",
          message: `No GitHub profile matched "${username}". Double-check the spelling and try again.`,
        },
      });
      return;
    }

    if (response.status === 403) {
      setView({
        error: {
          title: "Rate limit reached (403)",
          message: "GitHub's public API rate limit was hit. Please wait a bit and try again.",
        },
      });
      return;
    }

    if (!response.ok) {
      setView({
        error: {
          title: `Request failed (${response.status})`,
          message: "GitHub returned an unexpected response. Please try again shortly.",
        },
      });
      return;
    }

    const data = await response.json();
    renderProfile(data);
  } catch {
    setView({
      error: {
        title: "Network error",
        message: "Could not reach GitHub. Check your internet connection and try again.",
      },
    });
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  fetchProfile(usernameInput.value);
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const sample = chip.dataset.user || "";
    usernameInput.value = sample;
    fetchProfile(sample);
  });
});
