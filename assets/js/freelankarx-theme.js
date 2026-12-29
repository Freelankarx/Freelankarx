(async function () {
  const cfg = window.FREELANKARX_SUPABASE;
  if (!cfg) return;
  try {
    const res = await fetch(cfg.url + "/rest/v1/brand_settings?id=eq.1&select=*", {
      headers: { apikey: cfg.publishableKey, Authorization: "Bearer " + cfg.publishableKey }
    });
    if (!res.ok) return;
    const rows = await res.json();
    const b = rows && rows[0];
    if (!b) return;
    const root = document.documentElement;
    const set = (name, value) => { if (value) root.style.setProperty(name, value); };
    set("--brand", b.primary_color);
    set("--primary", b.primary_color);
    set("--accent", b.accent_color);
    set("--bg", b.background_color);
    set("--background", b.background_color);
    set("--ink", b.text_color);
    set("--text", b.text_color);
    root.style.setProperty("--fx-from", b.gradient_from || "#175cd3");
    root.style.setProperty("--fx-to", b.gradient_to || "#7a5af8");
    root.style.setProperty("--fx-angle", (b.gradient_angle || 135) + "deg");
    root.style.setProperty("--fx-strength", String((b.effect_intensity || 50) / 100));
    (b.effects || []).forEach((effect) => document.body.classList.add("fx-" + effect));

    const style = document.createElement("style");
    style.textContent = `
      body.fx-gradient_mesh::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;opacity:calc(.28*var(--fx-strength));background:radial-gradient(circle at 15% 10%,var(--fx-from),transparent 34%),radial-gradient(circle at 85% 20%,var(--fx-to),transparent 36%)}
      body.fx-aurora::after{content:"";position:fixed;inset:-20%;pointer-events:none;z-index:0;opacity:calc(.22*var(--fx-strength));background:linear-gradient(var(--fx-angle),transparent,var(--fx-from),var(--fx-to),transparent);filter:blur(70px);animation:fxAurora 14s ease-in-out infinite alternate}
      @keyframes fxAurora{from{transform:translateX(-4%) rotate(-2deg)}to{transform:translateX(4%) rotate(2deg)}}
      body.fx-glass .card,body.fx-glass article{background:rgba(255,255,255,.68);backdrop-filter:blur(14px)}
      body.fx-grid_glow{background-image:linear-gradient(rgba(23,92,211,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(23,92,211,.08) 1px,transparent 1px);background-size:44px 44px}
      body.fx-neon_edges .card,body.fx-neon_edges article{box-shadow:0 0 0 1px var(--fx-from),0 18px 50px rgba(23,92,211,.18)}
      body.fx-noise::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:50;opacity:calc(.06*var(--fx-strength));background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")}
      body.fx-blob_shapes .hero,body.fx-blob_shapes header{border-radius:0 0 48px 48px}
      @media (prefers-reduced-motion: reduce){body.fx-aurora::after{animation:none}}
    `;
    document.head.appendChild(style);

    if ((b.effects || []).includes("particles")) {
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:1;opacity:.55";
      document.body.appendChild(canvas);
      const ctx = canvas.getContext("2d");
      let w, h, dots;
      const resize = () => {
        w = canvas.width = innerWidth; h = canvas.height = innerHeight;
        dots = Array.from({ length: Math.min(90, Math.floor(w / 16)) }, () => ({
          x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + .4,
          vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35
        }));
      };
      resize(); addEventListener("resize", resize);
      (function tick() {
        ctx.clearRect(0, 0, w, h); ctx.fillStyle = b.primary_color || "#175cd3";
        dots.forEach(d => {
          d.x += d.vx; d.y += d.vy;
          if (d.x < 0 || d.x > w) d.vx *= -1;
          if (d.y < 0 || d.y > h) d.vy *= -1;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
        });
        requestAnimationFrame(tick);
      })();
    }

    if ((b.effects || []).includes("cursor_glow")) {
      const glow = document.createElement("div");
      glow.setAttribute("aria-hidden", "true");
      glow.style.cssText = "position:fixed;width:340px;height:340px;border-radius:50%;pointer-events:none;z-index:1;transform:translate(-50%,-50%);background:radial-gradient(circle,var(--fx-from),transparent 65%);opacity:.22";
      document.body.appendChild(glow);
      addEventListener("pointermove", e => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; });
    }

    if ((b.effects || []).includes("tilt_cards")) {
      document.querySelectorAll(".card,article").forEach(card => {
        card.style.transition = "transform .25s ease";
        card.addEventListener("pointermove", e => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5;
          const y = (e.clientY - r.top) / r.height - .5;
          card.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) translateY(-3px)`;
        });
        card.addEventListener("pointerleave", () => card.style.transform = "");
      });
    }
  } catch (e) {
    // Theme is an enhancement. The site must keep working if it cannot load.
  }
})();
