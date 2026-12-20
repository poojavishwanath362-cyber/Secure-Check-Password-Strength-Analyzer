const passwordInput = document.getElementById("password");
const toggleButton = document.getElementById("togglePassword");
const strengthLabel = document.getElementById("strengthLabel");
const strengthFill = document.getElementById("strengthFill");
const strengthHint = document.getElementById("strengthHint");
const strengthProgress = document.getElementById("strengthProgress");
const requirementsCount = document.getElementById("requirementsCount");
const generatedResult = document.getElementById("generatedResult");
const generatedPassword = document.getElementById("generatedPassword");
const feedback = document.getElementById("feedback");

const rules = [
  { id: "rule-length", test: value => value.length >= 12 },
  { id: "rule-upper", test: value => /[A-Z]/.test(value) },
  { id: "rule-lower", test: value => /[a-z]/.test(value) },
  { id: "rule-number", test: value => /[0-9]/.test(value) },
  { id: "rule-symbol", test: value => /[^A-Za-z0-9]/.test(value) }
];

function checkPassword() {
  const value = passwordInput.value;
  const passed = rules.map(rule => rule.test(value));
  const count = passed.filter(Boolean).length;

  rules.forEach((rule, index) => {
    document.getElementById(rule.id).classList.toggle("valid", passed[index]);
  });
  requirementsCount.textContent = `${count} of ${rules.length} complete`;

  if (!value) {
    strengthLabel.textContent = "Not checked";
    strengthLabel.style.color = "#888398";
    strengthFill.style.width = "0%";
    strengthProgress.setAttribute("aria-valuenow", "0");
    strengthHint.textContent = "Start typing to see your strength results.";
    return;
  }

  // Educational estimate only; this is not a formal password audit.
  let score = count;
  if (value.length >= 16) score += 1;
  if (value.length >= 20) score += 1;
  if (/(.)\1{2,}/.test(value)) score -= 1;
  if (/^(password|qwerty|123456|letmein)/i.test(value)) score = 0;
  score = Math.max(0, Math.min(7, score));

  const percent = Math.round((score / 7) * 100);
  let label = "Weak";
  let hint = "Try a longer password with a mix of character types.";
  let labelColor = "#df6b63";

  if (score >= 6) {
    label = "Strong";
    hint = "Good work. Keep it unique to this account.";
    labelColor = "#159b89";
  } else if (score >= 4) {
    label = "Good";
    hint = "Nearly there. Add another character type or more length.";
    labelColor = "#b17b2c";
  } else if (score >= 2) {
    label = "Fair";
    hint = "A few improvements will make this password stronger.";
    labelColor = "#cf8b46";
  }

  strengthLabel.textContent = label;
  strengthLabel.style.color = labelColor;
  strengthFill.style.width = `${percent}%`;
  strengthProgress.setAttribute("aria-valuenow", String(percent));
  strengthFill.classList.remove("pulse");
  void strengthFill.offsetWidth;
  strengthFill.classList.add("pulse");
}

passwordInput.addEventListener("input", () => {
  feedback.textContent = "";
  checkPassword();
});

toggleButton.addEventListener("click", () => {
  const shouldShow = passwordInput.type === "password";
  passwordInput.type = shouldShow ? "text" : "password";
  toggleButton.textContent = shouldShow ? "Hide" : "Show";
  toggleButton.setAttribute("aria-label", shouldShow ? "Hide password" : "Show password");
});

function secureRandomIndex(max) {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  // Rejection sampling avoids modulo bias.
  const limit = Math.floor(0x100000000 / max) * max;
  let number;
  do {
    crypto.getRandomValues(values);
    number = values[0];
  } while (number >= limit);
  return number % max;
}

function generatePassword(length = 20) {
  const groups = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%&*+-_?"
  ];
  const allCharacters = groups.join("");
  const characters = groups.map(group => group[secureRandomIndex(group.length)]);

  while (characters.length < length) {
    characters.push(allCharacters[secureRandomIndex(allCharacters.length)]);
  }
  for (let i = characters.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    [characters[i], characters[j]] = [characters[j], characters[i]];
  }
  return characters.join("");
}

document.getElementById("generateButton").addEventListener("click", () => {
  const newPassword = generatePassword();
  generatedPassword.textContent = newPassword;
  generatedResult.hidden = false;
  passwordInput.value = newPassword;
  passwordInput.type = "password";
  toggleButton.textContent = "Show";
  toggleButton.setAttribute("aria-label", "Show password");
  checkPassword();
  feedback.textContent = "A new password was generated on this device. Copy it and save it in a password manager.";
});

document.getElementById("copyButton").addEventListener("click", async () => {
  const value = generatedPassword.textContent;
  try {
    await navigator.clipboard.writeText(value);
    feedback.textContent = "Copied. Save it somewhere secure, such as a password manager.";
  } catch {
    feedback.textContent = "Copy was blocked by your browser. Select the generated password and copy it manually.";
  }
});

document.getElementById("clearButton").addEventListener("click", () => {
  passwordInput.value = "";
  passwordInput.type = "password";
  toggleButton.textContent = "Show";
  toggleButton.setAttribute("aria-label", "Show password");
  generatedResult.hidden = true;
  generatedPassword.textContent = "";
  feedback.textContent = "";
  checkPassword();
  passwordInput.focus();
});

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light-theme");
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  themeIcon.textContent = isLight ? "☾" : "☼";
  themeText.textContent = isLight ? "Dark mode" : "Light mode";
});

document.querySelectorAll(".tip-more").forEach(button => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
    button.querySelector("span").textContent = expanded ? "＋" : "−";
    button.firstChild.textContent = expanded ? "Read tip " : "Hide tip ";
  });
});

checkPassword();
