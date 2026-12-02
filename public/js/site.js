/* Student Life Ministry — small site behaviours (menu, forms, donate box). */

/* ==== GIVEBUTTER: paste your Givebutter campaign link here ====
   e.g. "https://givebutter.com/studentlifeministry"
   The donate button adds ?amount=50 (and &frequency=monthly for monthly gifts),
   which Givebutter uses to pre-fill the checkout.
   Leave empty ("") and the button scrolls to the contact form instead. */
const GIVEBUTTER_URL = "https://givebutter.com/1S4d3R";

(function () {
  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Contact forms (progressive enhancement; without JS the form posts normally)
  document.querySelectorAll("form.js-contact").forEach((form) => {
    const status = form.querySelector(".form-status");
    const button = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.className = "form-status";
      status.textContent = "Sending…";
      button.disabled = true;
      try {
        const res = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
        form.reset();
        status.classList.add("ok");
        status.textContent = "Thanks! Your message was sent. We'll get back to you soon.";
      } catch (err) {
        status.classList.add("err");
        status.textContent =
          "Sorry, your message didn't go through. Please email info@studentlifeministry.org instead.";
      } finally {
        button.disabled = false;
      }
    });
  });

  // Donate box
  const box = document.getElementById("donate");
  if (box) {
    let frequency = "once";
    let amount = 50;
    const btn = box.querySelector("[data-donate-button]");
    const custom = box.querySelector("[data-custom-amount]");
    const amountButtons = box.querySelectorAll("[data-amount]");

    const render = () => {
      const label = amount ? `$${amount.toLocaleString()}` : "";
      btn.textContent = amount ? `Give ${label}${frequency === "monthly" ? " / month" : ""}` : "Choose an amount";
      if (GIVEBUTTER_URL) {
        const url = new URL(GIVEBUTTER_URL);
        if (amount) url.searchParams.set("amount", String(amount));
        if (frequency === "monthly") url.searchParams.set("frequency", "monthly");
        else url.searchParams.delete("frequency");
        btn.href = url.toString();
      } else {
        btn.href = "#give-contact";
      }
    };

    box.querySelectorAll("[data-frequency]").forEach((b) =>
      b.addEventListener("click", () => {
        frequency = b.dataset.frequency;
        box.querySelectorAll("[data-frequency]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        render();
      })
    );
    amountButtons.forEach((b) =>
      b.addEventListener("click", () => {
        amount = Number(b.dataset.amount);
        custom.value = "";
        amountButtons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        render();
      })
    );
    custom.addEventListener("input", () => {
      const v = Math.floor(Number(custom.value));
      amount = v > 0 ? v : 0;
      amountButtons.forEach((x) => x.setAttribute("aria-pressed", "false"));
      render();
    });
    render();
  }
})();
