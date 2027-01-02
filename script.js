// ===== SETTINGS =====
const whatsapp = "923132373984";
const accessKey = "ad98a7a1-0ada-4fc6-8b64-407edb2dc5ce"; // Web3Forms key: make a new one with primetextpl@gmail.com

// short helpers to find things on the page
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ===== 1. SHOW THE CORRECT PAGE =====
function showPage() {
  let name = location.hash.replace("#", "") || "home";
  const page = $("#page-" + name) || $("#page-home");

  $$(".page").forEach((p) => p.classList.remove("show"));
  page.classList.add("show");

  $$("nav a.l").forEach((a) => a.classList.toggle("on", a.dataset.p == name));
  $("#nav").classList.remove("open");
  window.scrollTo(0, 0);
}

// ===== 5. ALL BUTTON CLICKS =====
document.addEventListener("click", (event) => {
  const button = event.target.closest("button, a");
  if (event.target.id == "ov") $("#ov").classList.remove("open");
  if (!button) return;
  const data = button.dataset;

  // open and close the quotation popup
  if ("quote" in data) {
    $("#ov .prodlist").value = data.quote;
    $("#ov").classList.add("open");
  }
  if ("close" in data) $("#ov").classList.remove("open");

  if (data.go) location.hash = data.go;
});

// mobile menu
$("#burger").addEventListener("click", () =>
  $("#nav").classList.toggle("open"),
);

// ===== 6. QUOTATION FORM =====
// Live website: send with Web3Forms and show the result under the button.
// File opened from your computer: open WhatsApp instead.
$$("form").forEach((form) => {
  const button = form.querySelector('[type="submit"]');
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.style.margin = "12px 0 0";
  form.append(status);

  // Prevent duplicate submissions while one request is in progress.
  let isSending = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSending) return;

    if (location.protocol === "file:") {
      const message = [
        "name",
        "company",
        "email",
        "phone",
        "product",
        "message",
      ]
        .map((field) => field + ": " + (form.elements[field]?.value || ""))
        .join("\n");
      window.open(
        "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message),
        "_blank",
        "noopener",
      );
      status.textContent =
        "This form needs your website to be hosted online. Your request has been prepared in WhatsApp.";
      return;
    }

    isSending = true;
    button.disabled = true;
    status.textContent = "Sending your request...";
    try {
      const formData = new FormData(form);
      formData.append("access_key", accessKey);
      formData.append("subject", "New quotation request");

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true") {
        throw new Error(
          result.message || "The email service could not accept the request.",
        );
      }
      status.textContent =
        "Thank you! Your request has been submitted. We will contact you soon.";
      form.reset();
    } catch (error) {
      console.error("Quotation submission failed:", error);
      status.textContent =
        "Your request could not be sent by email. Please try again or contact us on WhatsApp.";
    } finally {
      isSending = false;
      button.disabled = false;
    }
  });
});

// ===== 7. START =====
window.addEventListener("hashchange", showPage);
showPage();

// ===== 8. ANIMATIONS =====
// add a direction to any group of items here
function animate(selector, directions) {
  $$(selector).forEach((el, i) => {
    el.classList.add("reveal", directions[i % directions.length]);
    el.style.setProperty("--d", (i % 4) * 0.15 + "s");
  });
}
animate(".hero-1", ["from-left"]);
animate(".hero-2", ["from-right"]);
animate(".tile, .card, .prod, .promise-row, .big35", ["from-bottom"]);

// count from 0 to 35+
function countUp(el) {
  let number = 0;
  clearInterval(el.timer);
  el.timer = setInterval(() => {
    el.textContent = ++number + "+";
    if (number === 35) clearInterval(el.timer);
  }, 50);
}

// play when seen, reset when you leave the page so it plays again
const watcher = new IntersectionObserver((items) => {
  items.forEach(({ target, isIntersecting, boundingClientRect }) => {
    if (isIntersecting && !target.classList.contains("visible")) {
      target.classList.add("visible");
      target.querySelectorAll(".count").forEach(countUp);
    } else if (boundingClientRect.width === 0) {
      target.classList.remove("visible");
    }
  });
});
$$(".reveal").forEach((el) => watcher.observe(el));

// ===== 9. SHARE BUTTONS =====
const siteLink = location.origin + location.pathname;
$("#shareWa").href =
  "https://wa.me/?text=" +
  encodeURIComponent("Take a look at PrimeTex: " + siteLink);
$("#copyLink").addEventListener("click", async () => {
  await navigator.clipboard.writeText(siteLink);
  $("#copyLink").textContent = "Link copied";
});
