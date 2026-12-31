// ===== SETTINGS =====
const whatsapp = "923132373984";
const email = "rizwanahmedansari889@gmail.com";

// short helpers to find things on the page
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const categories = {
  all: "All products",
  chem: "Textile Chemicals",
  mach: "Machinery Parts",
  tm: "Textile Machinery",
  raw: "Raw Materials",
  oth: "Others",
};
let category = "all";

// ===== 1. SHOW THE CORRECT PAGE =====
function showPage() {
  let name = location.hash.replace("#", "") || "home";
  if (name.startsWith("product-")) {
    fillProduct(name.replace("product-", ""));
    name = "product";
  }
  const page = $("#page-" + name) || $("#page-home");

  $$(".page").forEach((p) => p.classList.remove("show"));
  page.classList.add("show");

  $$("nav a.l").forEach((a) => a.classList.toggle("on", a.dataset.p == name));
  $("#nav").classList.remove("open");
  window.scrollTo(0, 0);
}

// ===== 2. PRODUCT DETAIL PAGE =====
// It copies the name and text from the product card in index.html
function fillProduct(id) {
  const card = $('[data-go="#product-' + id + '"]');
  if (!card) return;
  const name = card.querySelector("b").textContent;

  $$(".pname").forEach((el) => (el.textContent = name));
  $("#pdesc").textContent = card.querySelector("span").textContent;
  $("#pwa").href =
    "https://wa.me/" +
    whatsapp +
    "?text=" +
    encodeURIComponent("I am interested in " + name);
  $("#pquote").dataset.quote = name;

  let specs = [
    ["Category", categories[card.dataset.type]],
    ["Specifications", "Shared on request"],
    ["Packaging", "Shared on request"],
    ["Origin", "Confirmed with quotation"],
  ];
  if (id == "pva") {
    specs = [
      ["Purity", "98% min"],
      ["Form", "Powder / Flakes"],
      ["Appearance", "White"],
      ["Packaging", "25 kg / 50 kg bags"],
      ["Origin", "China / Other"],
    ];
  }
  $("#specs").innerHTML = specs
    .map((s) => `<div class="spec"><span>${s[0]}</span><b>${s[1]}</b></div>`)
    .join("");

  // main picture and thumbnails
  $("#main").src = "Assests/" + id + ".jpg";
  $("#thumbs").innerHTML = ["", "-2", "-3"]
    .map((end) => {
      const file = "Assests/" + id + end + ".jpg";
      return `<button data-img="${file}"><img src="${file}" alt="" onerror="this.parentElement.remove()"></button>`;
    })
    .join("");
}

// ===== 3. CATEGORY AND SEARCH =====
function filterProducts() {
  const word = $("#srch").value.toLowerCase();
  let found = 0;

  $$("#plist .tile").forEach((card) => {
    const rightType = category == "all" || card.dataset.type == category;
    const rightWord = card.textContent.toLowerCase().includes(word);
    card.hidden = !(rightType && rightWord);
    if (!card.hidden) found++;
  });

  $("#noresult").hidden = found > 0;
  $("#cattitle").textContent = categories[category];
  $$(".cats button").forEach((b) =>
    b.classList.toggle("on", b.dataset.cat == category),
  );
}

// ===== 4. SOURCING STEPS =====
const steps = [
  "We check each supplier before we recommend them.",
  "We make sure grades and compatibility match your production needs.",
  "We collect quotations, arrange samples where possible and coordinate your order.",
  "We help with packaging and logistics so goods reach you in good condition.",
];

function showStep(number) {
  $("#stepinfo").textContent = steps[number];
  $$("#steps .tile").forEach(
    (t, i) => (t.style.borderColor = i == number ? "var(--or)" : ""),
  );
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

  if (categories[data.cat]) {
    category = data.cat;
    $("#srch").value = "";
    filterProducts();
  }
  if (data.go) location.hash = data.go;
  if (data.step) showStep(Number(data.step));
  if (data.img) {
    $("#main").src = data.img;
    $$(".thumbs button").forEach((b) => b.classList.toggle("on", b == button));
  }
  if (data.tab) {
    $$(".tabtext").forEach((t) => (t.hidden = t.id != data.tab));
    $$(".tabs button").forEach((b) => b.classList.toggle("on", b == button));
  }
});

// mobile menu
$("#burger").addEventListener("click", () =>
  $("#nav").classList.toggle("open"),
);

//===== 6. QUOTATION FORM =====
// Live website: send with FormSubmit and show the result under the button.
// File opened from your computer: FormSubmit does not work, so open WhatsApp.
$; ///===== 6. QUOTATION FORM: EMAIL DELIVERY =====
// FormSubmit forwards website inquiries to the email configured above.
// The first submission may require email activation from FormSubmit.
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
      const response = await fetch("https://formsubmit.co/ajax/" + email, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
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
// add every product to the "Select product" lists
$$("#plist .tile b").forEach((b) => {
  $$(".prodlist").forEach((list) => list.add(new Option(b.textContent)));
});

$("#srch").addEventListener("input", filterProducts);
window.addEventListener("hashchange", showPage);
showStep(0);
showPage();
