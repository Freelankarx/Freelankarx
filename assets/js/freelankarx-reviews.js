(async function () {
  const cfg = window.FREELANKARX_SUPABASE;
  const mount = document.querySelector("[data-freelankarx-reviews]");
  if (!cfg || !mount) return;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const headers = { apikey: cfg.publishableKey, Authorization: "Bearer " + cfg.publishableKey, "Content-Type": "application/json" };
  let style = "marquee";
  try {
    let brandRes = await fetch(cfg.url + "/rest/v1/brand_settings?id=eq.1&select=review_style,hero_eyebrow,hero_title,hero_subtitle,hero_cta_text,hero_cta_link,hero_image_url,hero_image_desktop,hero_image_mobile", { headers });
    if (!brandRes.ok) brandRes = await fetch(cfg.url + "/rest/v1/brand_settings?id=eq.1&select=review_style,hero_eyebrow,hero_title,hero_subtitle,hero_cta_text,hero_cta_link,hero_image_url", { headers });
    if (brandRes.ok) {
      const b = (await brandRes.json())[0] || {};
      style = b.review_style || style;
      const setText = (sel, val) => { const el = document.querySelector(sel); if (el && val) el.textContent = val; };
      setText("[data-hero-eyebrow]", b.hero_eyebrow);
      setText("[data-hero-title]", b.hero_title);
      setText("[data-hero-subtitle]", b.hero_subtitle);
      const cta = document.querySelector("[data-hero-cta]");
      if (cta && b.hero_cta_text) cta.textContent = b.hero_cta_text;
      if (cta && b.hero_cta_link) cta.href = b.hero_cta_link;
      let desktop = b.hero_image_desktop || "";
      let mobile = b.hero_image_mobile || "";
      if (!desktop && b.hero_image_url) {
        try { const parsed = JSON.parse(b.hero_image_url); desktop = parsed.desktop || ""; mobile = mobile || parsed.mobile || ""; }
        catch (e) { desktop = b.hero_image_url; }
      }
      const img = document.querySelector("[data-hero-image]");
      const source = document.querySelector("[data-hero-image-mobile]");
      if (img && desktop) img.src = desktop;
      if (source && (mobile || desktop)) source.srcset = mobile || desktop;
    }
  } catch (e) {}

  async function loadReviews() {
    const res = await fetch(cfg.url + "/rest/v1/reviews?select=*&status=eq.published&permission_to_publish=eq.true&order=featured.desc,created_at.desc&limit=30", { headers });
    const reviews = res.ok ? await res.json() : [];
    const avgEl = mount.querySelector("[data-review-average]");
    const listEl = mount.querySelector("[data-review-list]");
    if (!reviews.length) {
      if (avgEl) avgEl.textContent = "No published reviews yet. Be the first to share your experience.";
      if (listEl) listEl.innerHTML = "<div class='fx-review-empty'>Real client reviews will appear here as soon as they are submitted and pass our spam check.</div>";
      return;
    }
    const avg = reviews.reduce((a, r) => a + Number(r.rating || 0), 0) / reviews.length;
    if (avgEl) avgEl.innerHTML = "<strong>" + avg.toFixed(1) + " / 5</strong> from " + reviews.length + " published review" + (reviews.length === 1 ? "" : "s");
    const card = (r) => "<article class='fx-review-card'><div class='fx-stars'>" + "★".repeat(r.rating) + "☆".repeat(5 - r.rating) + "</div><p>“" + esc(r.review_text) + "”</p><footer><strong>" + esc(r.reviewer_name) + "</strong><span>" + esc([r.role, r.company, r.service].filter(Boolean).join(" · ")) + "</span></footer></article>";
    mount.dataset.style = style;
    if (style === "marquee") {
      const half = Math.ceil(reviews.length / 2);
      const row = (items, cls) => "<div class='fx-marquee " + cls + "'><div class='fx-marquee-track'>" + items.map(card).join("") + items.map(card).join("") + "</div></div>";
      listEl.innerHTML = row(reviews.slice(0, half), "") + (reviews.length > 1 ? row(reviews.slice(half), "fx-marquee-reverse") : "");
    } else if (style === "spotlight") {
      listEl.innerHTML = "<div class='fx-spotlight'>" + reviews.map(card).join("") + "</div>";
      let i = 0; const cards = listEl.querySelectorAll(".fx-review-card");
      const show = () => cards.forEach((c, idx) => c.classList.toggle("active", idx === i));
      show(); if (cards.length > 1) setInterval(() => { i = (i + 1) % cards.length; show(); }, 4500);
    } else {
      listEl.innerHTML = "<div class='fx-review-" + esc(style) + "'>" + reviews.map(card).join("") + "</div>";
    }
  }

  const form = mount.querySelector("[data-review-form]");
  if (form) {
    let rating = 5;
    const stars = form.querySelectorAll("[data-star]");
    const paint = () => stars.forEach(s => s.classList.toggle("active", Number(s.dataset.star) <= rating));
    stars.forEach(s => s.addEventListener("click", () => { rating = Number(s.dataset.star); paint(); }));
    paint();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = form.querySelector("[data-review-status]");
      const data = Object.fromEntries(new FormData(form).entries());
      if (data.website) { status.textContent = "Thanks."; return; }
      const text = String(data.review_text || "");
      const spam = (text.match(/https?:\/\//g) || []).length > 1 || /casino|crypto giveaway|cheap backlinks/i.test(text);
      const row = {
        reviewer_name: String(data.reviewer_name || "").trim(),
        company: String(data.company || "").trim(),
        role: String(data.role || "").trim(),
        service: String(data.service || "").trim(),
        rating,
        review_text: text.trim(),
        permission_to_publish: !!data.permission_to_publish,
        status: spam ? "pending" : "published",
        spam_score: spam ? 5 : 0
      };
      if (!row.reviewer_name || row.review_text.length < 10 || !row.permission_to_publish) {
        status.textContent = "Please add your name, a short review, and permission to publish.";
        return;
      }
      status.textContent = "Sending...";
      const res = await fetch(cfg.url + "/functions/v1/submit-review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row) });
      if (!res.ok) { status.textContent = "Could not send review. Please try again or email freelankarx@gmail.com."; return; }
      status.textContent = row.status === "published" ? "Thank you. Your review is now live." : "Thank you. Your review is waiting for a quick check.";
      form.reset(); rating = 5; paint();
      await loadReviews();
    });
  }
  await loadReviews();
})();
