(function () {
  const cfg = window.FREELANKARX_SUPABASE;
  if (!cfg) return;
  const headers = { apikey: cfg.publishableKey, Authorization: "Bearer " + cfg.publishableKey, "Content-Type": "application/json" };
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  const form = document.querySelector("#project-enquiry-form");
  if (form) {
    form.addEventListener("submit", async () => {
      const d = Object.fromEntries(new FormData(form).entries());
      const row = {
        name: String(d.name || "").trim(),
        email: String(d.email || "").trim(),
        company: String(d.company || "").trim(),
        country: String(d.location || "").trim(),
        service: String(d.service || "").trim(),
        budget_range: String(d.budget || "").trim(),
        timeframe: String(d.timeframe || "").trim(),
        message: String(d.brief || "").trim(),
        source: document.referrer || "direct", page_url: location.href,
        status: "new"
      };
      try {
        await fetch(cfg.url + "/functions/v1/submit-enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row) });
      } catch (e) {}
    }, true);
    const note = document.querySelector(".contact-form-note");
    if (note) note.textContent = "Your enquiry is saved securely for the Freelankarx team, and WhatsApp opens so you can also send it directly.";
  }

  const teamMount = document.querySelector("[data-freelankarx-team]");
  if (teamMount) {
    fetch(cfg.url + "/rest/v1/team_members?select=*&published=eq.true&order=sort_order.asc,created_at.asc", { headers })
      .then(r => r.ok ? r.json() : [])
      .then(members => {
        if (!members.length) { teamMount.innerHTML = ""; return; }
        teamMount.innerHTML = "<div class='container'><div class='page-section-head'><div class='eyebrow'>TEAM MEMBERS</div><h2>People behind <em>the work.</em></h2></div><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px'>" +
          members.map(m => "<article style='border:1px solid rgba(127,140,170,.25);border-radius:22px;padding:20px;background:rgba(127,140,170,.06)'>" +
            (m.photo_url ? "<img src='" + esc(m.photo_url) + "' alt='" + esc(m.name) + "' style='width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:16px'>" : "") +
            "<h3>" + esc(m.name) + "</h3><p><strong>" + esc(m.role || "") + "</strong></p><p>" + esc(m.bio || "") + "</p>" +
            (m.skills ? "<p>" + esc(m.skills) + "</p>" : "") + "</article>").join("") + "</div></div>";
      })
      .catch(() => {});
  }
})();
