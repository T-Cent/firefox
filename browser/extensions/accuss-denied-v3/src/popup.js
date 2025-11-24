const browserApi = typeof browser !== "undefined" ? browser : null;

// --- THEME HANDLING -------------------------------------------------------
const THEME_KEY = "acuss-denied-theme";
const root = document.documentElement;
let themeClassApplied = false;
let mdn_response = null;

function reflectThemeOnControl(theme) {
  const themeBtn = document.getElementById("theme-btn");
  if (!themeBtn) return;
  themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  themeBtn.dataset.mode = theme;
  const label = themeBtn.querySelector(".theme-toggle__label");
  if (label) {
    label.textContent = theme === "dark" ? "Dark mode" : "Light mode";
  }
}

function applyTheme(theme) {
  // theme = "dark" | "light"
  root.setAttribute("data-theme", theme);
  if (!themeClassApplied) {
    requestAnimationFrame(() => root.classList.add("theme-ready"));
    themeClassApplied = true;
  }
  reflectThemeOnControl(theme);
}

function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const storedTheme = stored === "light" || stored === "dark" ? stored : null;
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  // default to user's stored choice, else use system preference, else default to light
  const theme = storedTheme || (prefersDark ? "dark" : "light");
  applyTheme(theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {
    // localStorage may be restricted in some extension contexts; ignore failures
    console.warn("acUsS denied: could not save theme:", e);
  }
}

async function scanSite(web_loc) {
  const url =
    `https://observatory-api.mdn.mozilla.net/api/v2/scan?host=` + web_loc;

  const response = await fetch(url, {
    method: "POST",
  });

  const result = await response.json();
  return result;
}

initTheme();

const themeBtn = document.getElementById("theme-btn");

function fill_IP_Info() {
  // browserApi.storage.local.get("savedData", (result) => {
  //   console.log("Loaded:", result.savedData);
  // });
  // console.log(localStorage.getItem("ipData"));

  browserApi.runtime.sendMessage("Need IP Info").then(response => {
    console.log("Received data from background service", response);
    document.getElementById("unsafe").textContent = response.unsafe
      ? "Unsafe"
      : "Safe";
    document.getElementById("ip-addr").textContent = response.ip_address;
    document.getElementById("phishing").textContent = response.phishing;
    document.getElementById("malware").textContent = response.malware;
    document.getElementById("spamming").textContent = response.spamming;
    document.getElementById("risk-score").textContent = response.risk_score;

    document.getElementById("site-host").textContent = response.domain;
    document.getElementById("danger-level").textContent = response.unsafe
      ? "High risk"
      : "Low risk";
  });
}

fill_IP_Info();
// --- BUTTON LOGIC (attach on DOM ready) ---------------------------------
document.addEventListener("DOMContentLoaded", () => {
  // Theme toggle (guarded)
  if (themeBtn) {
    themeBtn.addEventListener("click", toggleTheme);
  }

  // Re-fill IP info now DOM is ready (fills text nodes)
  fill_IP_Info();

  // Open MDN HTTP Observatory for the current host
  const observatoryBtn = document.getElementById("observatory-btn");
  if (observatoryBtn) {
    observatoryBtn.addEventListener("click", async () => {
      mdn_response = await scanSite(
        document.getElementById("site-host").textContent
      );
      console.log(
        `MDN's response for ${document.getElementById("site-host").textContent}`,
        mdn_response
      );
      observatoryBtn.textContent = `Score: ${mdn_response.score}/100, Grade: ${mdn_response.grade}, Failed: ${mdn_response.tests_failed} tests.`;
    });
  }

  const mailBtn = document.getElementById("mail-btn");
  mailBtn.onclick = e => {
    const mail =
      "mailto:nobody@iiitd.ac.in?subject=Report%20unsafe%20site&body=I%20found%20an%20unsafe%20site%20at%20" +
      encodeURIComponent(document.getElementById("site-host").textContent);
    window.open(mail, "_blank");
  };

  let ad_blocking = true;
  const ad_blocking_btn = document.getElementById("adblocking");
  const site_message = document.getElementById("site-message");
  if (ad_blocking_btn) {
    ad_blocking_btn.addEventListener("click", () => {
      if (ad_blocking) {
        if (
          browserApi &&
          browserApi.runtime &&
          browserApi.runtime.sendMessage
        ) {
          browserApi.runtime.sendMessage({ text: "Disable ad blocking" });
        }
        ad_blocking_btn.textContent = "Enable ad blocking";
        if (site_message) site_message.textContent = "Ad blocking is disabled";
        ad_blocking = false;
      } else {
        if (
          browserApi &&
          browserApi.runtime &&
          browserApi.runtime.sendMessage
        ) {
          browserApi.runtime.sendMessage({ text: "Enable ad blocking" });
        }
        ad_blocking_btn.textContent = "Disable ad blocking";
        if (site_message) site_message.textContent = "Ad blocking is active";
        ad_blocking = true;
      }
    });
  }
});
