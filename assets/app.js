/* Zenzi app: router, views and motion. Content comes from ZenziData (live WordPress API, snapshot fallback). */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Number(n).toLocaleString("en-IN");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const clip = (s, n) => s.length > n ? s.slice(0, s.lastIndexOf(" ", n)) + "…" : s;
  const app = $("#app");
  let D = null;

  const I = {
    arr: '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.3A11.8 11.8 0 0 0 1.9 17.7L.2 24l6.4-1.7A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.2-3.6-8.5z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };
  const waBtn = (num, label, cls = "btn btn-wa", text = "") => `<a class="${cls}" href="https://wa.me/${num}${text ? "?text=" + encodeURIComponent(text) : ""}" target="_blank" rel="noopener">${I.wa}${label}</a>`;
  const mapUrl = o => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Zenzi Unisex Salon " + o.key + " " + (o.address || "Chennai"));
  const groupName = g => (D.config.groups.find(x => x[0] === g) || [, g])[1];
  const svc = slug => D.services.find(s => s.slug === slug);
  const img = (src, alt, cls = "", extra = "") => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>`;
  const titleLines = (lines) => lines.map(l => `<span class="ln"><span>${l}</span></span>`).join("");
  const pageHero = (eyebrow, lines, lede, crumbs = "") => `
    <section class="page-hero"><div class="wrap">
      ${crumbs ? `<nav class="crumbs fade" aria-label="Breadcrumb">${crumbs}</nav>` : ""}
      <p class="eyebrow fade">${eyebrow}</p>
      <h1 class="rise" tabindex="-1">${titleLines(lines)}</h1>
      ${lede ? `<p class="lede fade" style="--d:.08s">${lede}</p>` : ""}
    </div></section>`;

  /* ---------------- views ---------------- */
  const V = {};

  V.home = () => {
    const r0 = D.home.reviews[0] || { text: "", name: "" };
    const popular = ["hair-coloring-treatment", "haircut-service-in-chennai", "bridal-makeup-service-in-chennai", "skincare-service-in-chennai"].map(svc).filter(Boolean);
    const about = D.home.about[0];
    const looks = D.home.imgs.slice(0, 7);
    return { title: "Zenzi Unisex Salon · Mogappair & Avadi, Chennai", html: `
    <section class="hero" aria-labelledby="h1"><div class="wrap">
      <div>
        <span class="status fade"><i class="dot" data-open-dot></i><span data-open-text>Open every day, 8:30 AM to 9 PM</span></span>
        <h1 id="h1" class="rise" tabindex="-1"><span class="ln"><span>Unisex salon in</span></span><span class="ln u"><span><em>Mogappair</em> &amp; <em>Avadi</em>,<svg class="uline" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 8 C 60 2, 120 11, 180 6 S 270 3, 297 7"/></svg></span></span><span class="ln"><span>Chennai.</span></span></h1>
        <p class="lede fade" style="--d:.05s">Haircuts, colour, skin, spa, nails and bridal, by a team that takes time to listen first. Open every day, ${esc(D.outlets[0].hours.replace(":00", ""))}.</p>
        <div class="acts fade" style="--d:.12s">
          <a class="btn btn-main" href="#/book">Book an appointment ${I.arr}</a>
          ${waBtn(D.outlets[0].wa, "Chat on WhatsApp", "btn btn-wa", "Hi Zenzi, I'd like to book an appointment.")}
        </div>
        <div class="facts fade" style="--d:.2s">
          <div><b data-to="${D.outlets.length}">${D.outlets.length}</b><span>outlets in Chennai</span></div>
          <div><b data-to="${D.services.length}">${D.services.length}</b><span>services, one visit</span></div>
          <div><b data-to="6" data-suf=" yrs">6 yrs</b><span>of styling</span></div>
        </div>
      </div>
      <div class="hero-pic" id="collage">
        <div class="layer l-bg" data-depth="6"><div class="arch-bg"></div></div>
        <div class="layer l-main" data-depth="12"><div class="arch"><img src="images/salon-interior.png" alt="Inside Zenzi Avadi: arched white mirrors with gold frames and black styling chairs" fetchpriority="high"></div></div>
        <div class="layer l-a" data-depth="26"><div class="snap"><img src="images/balayage-waves.png" alt="Balayage waves done at Zenzi"></div></div>
        <div class="layer l-b" data-depth="20"><div class="snap"><img src="images/bridal-look.png" alt="Bridal look done at Zenzi"></div></div>
        <div class="layer l-badge" data-depth="32"><div class="badge" role="img" aria-label="${esc(D.config.offer.text)}">
          <svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs><text fill="#fff" font-family="DM Sans,sans-serif" font-size="9" font-weight="700" textLength="285" lengthAdjust="spacing"><textPath href="#circ">ABOVE ₹1,000 · BOOK TODAY · BOTH OUTLETS ·</textPath></text></svg>
          <b>${esc(D.config.offer.short)}<small>OFF</small></b></div></div>
        <div class="layer l-card" data-depth="16"><div class="hero-card">
          <img src="images/copper-hair-colour.png" alt="">
          <p>“${esc(clip(r0.text.replace(/[\u{1F300}-\u{1FAFF}]/gu, ""), 60))}”<b>${esc(r0.name)}</b></p>
        </div></div>
        <span class="sparkle s1" aria-hidden="true">${I.spark}</span><span class="sparkle s2" aria-hidden="true">${I.spark}</span><span class="sparkle s3" aria-hidden="true">${I.spark}</span>
      </div>
    </div>
    <div class="ticker"><div class="viewport"><div class="track">${[...D.services, ...D.services].map((s, i) => `<a href="#/services/${s.slug}"${i >= D.services.length ? ' aria-hidden="true" tabindex="-1"' : ""}>${esc(s.name)}</a>`).join("")}</div></div>
      <button class="pause" type="button" data-pause aria-pressed="false">Pause</button></div>
    </section>

    <section class="pop" aria-labelledby="popH"><div class="wrap">
      <div class="head"><div><p class="eyebrow">Most booked</p><h2 id="popH">Start with a favourite</h2></div><a class="link" href="#/services">All ${D.services.length} services →</a></div>
      <div class="cards">${popular.map((s, i) => `
        <a class="card reveal" style="--i:${i}" href="#/services/${s.slug}">
          <div class="card-pic">${img(s.imgs[0] || "images/long-layers.png", s.name + " at Zenzi")}</div>
          <div class="card-body"><h3>${esc(s.name)}</h3><p>${esc(clip(s.intro || "", 84))}</p><span class="from">from <b>${inr(s.price)}</b></span></div>
        </a>`).join("")}</div>
    </div></section>

    ${about ? `<section class="story" aria-labelledby="storyH"><div class="wrap story-grid">
      <div class="story-pic reveal"><div class="arch small">${img("images/hair-wash.png", "Stylist washing a client's hair at Zenzi")}</div></div>
      <div><p class="eyebrow">About Zenzi</p><h2 id="storyH">${esc(about.title)}</h2><p class="lede" style="margin-top:16px">${esc(about.text)}</p>
        ${D.home.about[1] ? `<p style="margin-top:14px;color:var(--muted)">${esc(clip(D.home.about[1].text, 240))}</p>` : ""}
        <a class="btn btn-ghost" style="margin-top:26px" href="#/about">Our story ${I.arr}</a></div>
    </div></section>` : ""}

    <section aria-labelledby="looksH" style="background:var(--card);border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div class="wrap">
      <div class="head"><div><p class="eyebrow">Looks</p><h2 id="looksH">Fresh from our chairs</h2></div><a class="link" href="#/gallery">Open the gallery →</a></div>
      <div class="wall" data-wall>${looks.map((u, i) => `<a href="#/gallery" style="--i:${i}">${img(u, "Look created at Zenzi")}</a>`).join("")}</div>
    </div></section>

    <section id="reviews" aria-labelledby="revH"><div class="wrap">
      <div class="head"><div><p class="eyebrow">Reviews</p><h2 id="revH">What guests say about the team</h2></div>
        <div class="rv-nav"><button type="button" class="rv-btn" data-rv="-1" aria-label="Previous reviews">${I.chev}</button><button type="button" class="rv-btn" data-rv="1" aria-label="Next reviews">${I.chev}</button></div></div>
      <div class="rv-track" data-rv-track>${D.home.reviews.map(r => `
        <figure class="q"><div class="stars" aria-label="5 stars">★★★★★</div><blockquote>“${esc(r.text.replace(/[\u{1F300}-\u{1FAFF}]/gu, "").trim())}”</blockquote><footer><b>${esc(r.name)}</b>Zenzi guest</footer></figure>`).join("")}</div>
    </div></section>

    <section aria-labelledby="outH"><div class="wrap">
      <div class="head"><div><p class="eyebrow">Outlets</p><h2 id="outH">Two salons, same hours, every day</h2></div><a class="link" href="#/outlets">Maps and directions →</a></div>
      <div class="outlets">${D.outlets.map(o => outletCard(o)).join("")}</div>
    </div></section>

    <section class="close" data-close aria-labelledby="closeH"><div class="wrap">
      <h2 id="closeH" class="sr">Visit Zenzi</h2>
      <div class="big" aria-hidden="true">${"ZENZI".split("").map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</div>
      <p>Two salons in Chennai, open every day from 8:30 in the morning to 9 at night.</p>
      <div class="acts"><a class="btn btn-main" href="#/book">Book an appointment</a><a class="btn btn-ghost" href="#/outlets">Find an outlet</a></div>
    </div></section>` };
  };

  function outletCard(o) {
    return `<article class="out reveal">
      <div class="out-pic">${img(o.imgs[0] || "images/zenzi-storefront.png", "Zenzi " + o.key + " outlet")}</div>
      <div class="out-body"><h3>${esc(o.key)}</h3>
        <dl><dt>Address</dt><dd>${esc(o.address)}</dd><dt>Hours</dt><dd>${esc(o.days)}, ${esc(o.hours)}</dd><dt>Phone</dt><dd>${esc(o.phone)}</dd></dl>
        <div class="acts"><a class="btn btn-ghost" href="tel:${o.tel}">Call ${esc(o.key)}</a>${waBtn(o.wa, "WhatsApp")}<a class="btn btn-ghost" href="${mapUrl(o)}" target="_blank" rel="noopener">Directions</a></div>
      </div></article>`;
  }

  V.services = (q) => {
    const g = D.config.groups.some(x => x[0] === q.get("g")) ? q.get("g") : "hair";
    return { title: "Services & prices · Zenzi Unisex Salon", html: `
    ${pageHero("Services & prices", ["Every service,", "with a starting price"], `${D.services.length} services across hair, skin, spa, nails and bridal. Pick one to see what's included, or book it straight away.`)}
    <section class="svc-sec"><div class="wrap">
      <div class="tabs" role="tablist" aria-label="Service groups">${D.config.groups.map(([k, n]) => `<button class="tab" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${k === g}" ${k === g ? "" : 'tabindex="-1"'}>${esc(n)}<span class="cnt">${D.services.filter(s => s.group === k).length}</span></button>`).join("")}<span class="ind" aria-hidden="true"></span></div>
      <div class="svc">
        <div>${D.config.groups.map(([k]) => `<div class="panel${k === g ? " shown" : ""}" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}" ${k === g ? "" : "hidden"}><ul class="rows">${D.services.filter(s => s.group === k).map((s, i) => `
          <li class="row" style="--i:${i}"><h3><a class="row-link" href="#/services/${s.slug}">${esc(s.name)}</a></h3><p>${esc(clip(s.intro || "", 110))} · ${esc(s.dur)}</p>
            <div class="price"><small>from</small><b>${inr(s.price)}</b></div><a class="btn btn-ghost bk" href="#/book?service=${s.slug}">Book<span class="sr"> ${esc(s.name)}</span></a></li>`).join("")}</ul></div>`).join("")}</div>
        <div class="svc-pic" aria-hidden="true">${D.config.groups.map(([k]) => { const s = D.services.find(x => x.group === k && x.imgs[0]); return `<img data-for="${k}" class="${k === g ? "on" : ""}" src="${esc(s ? s.imgs[0] : "images/hair-wash.png")}" alt="">`; }).join("")}</div>
      </div>
      <p class="note">Prices shown are samples for this preview; Zenzi's own price list replaces them before launch.</p>
    </div></section>
    <section class="band"><div class="wrap band-in"><div><h2>Not sure what to pick?</h2><p>Send a photo of the look you want and we'll suggest a service and a price.</p></div>${waBtn(D.outlets[0].wa, "Ask on WhatsApp", "btn btn-main", "Hi Zenzi, I'm not sure which service I need. Can you help?")}</div></section>` };
  };

  V.service = (q, slug) => {
    const s = svc(slug);
    if (!s) return V.notFound();
    const related = D.services.filter(x => x.group === s.group && x.slug !== s.slug);
    const lists = s.sections.filter(x => x.items.length), texts = s.sections.filter(x => !x.items.length);
    return { title: `${s.name} in Chennai · Zenzi Unisex Salon`, html: `
    <section class="page-hero svc-hero"><div class="wrap sh-grid">
      <div>
        <nav class="crumbs fade" aria-label="Breadcrumb"><a href="#/services">Services</a>${I.chev}<a href="#/services?g=${s.group}">${esc(groupName(s.group))}</a></nav>
        <h1 class="rise" tabindex="-1">${titleLines([esc(s.name)])}</h1>
        <p class="lede fade" style="--d:.06s">${esc(s.intro || "")}</p>
        <div class="meta fade" style="--d:.12s"><span>from <b>${inr(s.price)}</b></span><span>${esc(s.dur)}</span><span>Both outlets</span></div>
        <div class="acts fade" style="--d:.18s"><a class="btn btn-main" href="#/book?service=${s.slug}">Book ${esc(s.name)} ${I.arr}</a>${waBtn(D.outlets[0].wa, "Ask a question", "btn btn-wa", `Hi Zenzi, I have a question about ${s.name}.`)}</div>
      </div>
      <div class="sh-pic"><div class="arch"><img src="${esc(s.imgs[0] || "images/long-layers.png")}" alt="${esc(s.name)} at Zenzi" fetchpriority="high"></div></div>
    </div></section>
    ${lists.length ? `<section class="menu-sec"><div class="wrap"><div class="head"><div><p class="eyebrow">The menu</p><h2>Choose your ${esc(s.name.toLowerCase())}</h2></div></div>
      <div class="menus">${lists.map((l, k) => `<div class="menu reveal" style="--i:${k}"><h3>${esc(l.title || s.name)}</h3>${l.paras.map(p => `<p>${esc(p)}</p>`).join("")}<ul>${l.items.map(it => `<li>${esc(it)}</li>`).join("")}</ul></div>`).join("")}</div></div></section>` : ""}
    ${texts.length ? `<section class="read-sec"><div class="wrap read">${texts.map(t => `<div class="read-block reveal"><h2>${esc(t.title)}</h2>${t.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>`).join("")}</div></section>` : ""}
    ${s.imgs.length > 1 ? `<section class="strip-sec"><div class="wrap"><div class="strip">${s.imgs.slice(1, 5).map((u, i) => `<div class="strip-pic reveal" style="--i:${i}">${img(u, s.name + " at Zenzi")}</div>`).join("")}</div></div></section>` : ""}
    <section class="rel-sec"><div class="wrap"><div class="head"><div><p class="eyebrow">${esc(groupName(s.group))}</p><h2>Pairs well with</h2></div><a class="link" href="#/services?g=${s.group}">See all →</a></div>
      <div class="cards">${related.slice(0, 4).map((r, i) => `<a class="card reveal" style="--i:${i}" href="#/services/${r.slug}"><div class="card-pic">${img(r.imgs[0] || "images/soft-waves.png", r.name + " at Zenzi")}</div><div class="card-body"><h3>${esc(r.name)}</h3><span class="from">from <b>${inr(r.price)}</b></span></div></a>`).join("")}</div>
    </div></section>` };
  };

  const tagLabel = t => t.replace(/^#Zenzi/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
  V.gallery = (q) => {
    const items = D.gallery.items.concat(D.home.imgs.map(u => ({ src: u, tag: "#ZenziLooks" })));
    const tags = [...new Set(items.map(i => i.tag))];
    return { title: "Gallery · Zenzi Unisex Salon", html: `
    ${pageHero("Gallery", ["Looks and salons,", "straight from Instagram"], "Real work from Zenzi Mogappair and Avadi, grouped by the salon's own hashtags.")}
    <section class="gal-sec"><div class="wrap">
      <div class="chips" role="group" aria-label="Filter photos"><button type="button" class="chip" aria-pressed="true" data-tag="all">All <span>${items.length}</span></button>${tags.map(t => `<button type="button" class="chip" aria-pressed="false" data-tag="${esc(t)}">${esc(tagLabel(t))} <span>${items.filter(i => i.tag === t).length}</span></button>`).join("")}</div>
      <div class="gal" data-gal>${items.map((it, i) => `<button type="button" class="g-item reveal" style="--i:${i % 8}" data-tag="${esc(it.tag)}" data-i="${i}" aria-label="Open photo ${i + 1}, ${esc(tagLabel(it.tag))}">${img(it.src, tagLabel(it.tag) + " photo by Zenzi")}<span class="tag">${esc(it.tag)}</span></button>`).join("")}</div>
    </div></section>
    <dialog class="lb" data-lb aria-label="Photo viewer"><button type="button" class="lb-x" data-lb-close aria-label="Close">×</button><button type="button" class="lb-nav prev" data-lb-step="-1" aria-label="Previous photo">${I.chev}</button><figure><img data-lb-img alt=""><figcaption data-lb-cap></figcaption></figure><button type="button" class="lb-nav next" data-lb-step="1" aria-label="Next photo">${I.chev}</button></dialog>`, data: items };
  };

  V.outlets = () => ({ title: "Outlets · Zenzi Mogappair & Avadi", html: `
    ${pageHero("Outlets", ["Two salons,", "open every day"], `${esc(D.outlets[0].days)}, ${esc(D.outlets[0].hours)}. Walk in or book ahead.`)}
    ${D.outlets.map((o, k) => `
    <section class="ol-sec${k % 2 ? " alt" : ""}" id="o-${o.key.toLowerCase()}" aria-labelledby="oh-${k}"><div class="wrap ol-grid">
      <div class="ol-pics">${(o.imgs.length ? o.imgs : ["images/zenzi-storefront.png"]).slice(0, 3).map((u, i) => `<div class="ol-pic reveal" style="--i:${i}">${img(u, `Zenzi ${o.key} outlet`)}</div>`).join("")}</div>
      <div class="ol-info">
        <p class="eyebrow">Zenzi ${esc(o.key)}</p><h2 id="oh-${k}">${esc(o.key)}, Chennai</h2>
        <p class="lede" style="margin-top:14px">${esc(clip(o.intro, 260))}</p>
        <dl class="ol-dl"><dt>${I.pin}Address</dt><dd>${esc(o.address)}</dd><dt>${I.phone}Phone</dt><dd><a class="link" href="tel:${o.tel}">${esc(o.phone)}</a></dd>
          <dt>Hours</dt><dd>${esc(o.days)}<br>${esc(o.hours)}</dd>${o.parking ? `<dt>Parking</dt><dd>${esc(o.parking)}</dd>` : ""}${o.franchisee ? `<dt>Run by</dt><dd>Licensed franchisee ${esc(o.franchisee)}</dd>` : ""}</dl>
        <div class="acts"><a class="btn btn-main" href="#/book?outlet=${o.key}">Book at ${esc(o.key)}</a>${waBtn(o.wa, "WhatsApp")}<a class="btn btn-ghost" href="${mapUrl(o)}" target="_blank" rel="noopener">Directions</a></div>
        <div class="map" data-map="${esc("Zenzi Unisex Salon " + o.key + ", " + o.address)}"><button type="button" class="btn btn-ghost" data-load-map>Show map</button></div>
      </div>
    </div></section>`).join("")}` });

  V.about = () => ({ title: "About & franchise · Zenzi Unisex Salon", html: `
    ${pageHero("About Zenzi", ["A lifestyle salon,", "made in Chennai"], esc(D.about.lead || ""))}
    <section class="ab-sec"><div class="wrap ab-grid">
      <div class="ab-pic reveal"><div class="arch">${img("images/mens-haircut.png", "Stylist cutting a client's hair at Zenzi")}</div></div>
      <div>${D.about.idea ? `<p class="eyebrow">How it started</p><h2>The idea</h2><p class="lede" style="margin-top:14px">${esc(D.about.idea)}</p>` : ""}
        <ul class="values">${[["Consultation first", "Every service starts with a private consultation about your hair and the look you want."], ["One salon for the family", "Cuts for kids, grooming for men, colour, skin and bridal care for women, under one roof."], ["Open every day", `${D.outlets.length} outlets, ${D.outlets[0].hours}, Monday to Sunday.`]].map(([h, p], i) => `<li class="reveal" style="--i:${i}"><b>${h}</b><span>${p}</span></li>`).join("")}</ul></div>
    </div></section>
    <section class="fr-sec" id="franchise" aria-labelledby="frH"><div class="wrap fr-grid">
      <div><p class="eyebrow" style="color:var(--tan)">Franchise</p><h2 id="frH">Bring Zenzi to your neighbourhood</h2><p class="lede" style="margin-top:16px">${esc(D.franchise.intro)}</p>
        <div class="acts" style="margin-top:26px">${waBtn(D.outlets[0].wa, "Franchise enquiry", "btn btn-main", "Hi Zenzi, I'd like to know about the franchise opportunity.")}${D.corporate ? `<a class="btn btn-ghost light" href="tel:${D.corporate.phone.replace(/\s/g, "")}">Call ${esc(D.corporate.phone)}</a>` : ""}</div></div>
      <div class="fr-card">${D.outlets.filter(o => o.franchisee).map(o => `<div><small>Zenzi ${esc(o.key)}</small><b>${esc(o.franchisee)}</b><span>Licensed franchisee</span></div>`).join("")}
        ${D.corporate ? `<div><small>Corporate office</small><b>Ecozara Initiatives Pvt Ltd</b><span>${esc(D.corporate.address)}</span></div>` : ""}</div>
    </div></section>` });

  V.book = (q) => {
    const pre = svc(q.get("service")), outlet = D.outlets.find(o => o.key === q.get("outlet")) || D.outlets[0];
    return { title: "Book an appointment · Zenzi Unisex Salon", html: `
    ${pageHero("Book", ["Book a visit", "in under a minute"], "Choose the outlet, service and time. The outlet confirms on WhatsApp.")}
    <section id="book" class="book-sec"><div class="wrap"><div class="bk-grid">
      <form class="form" data-form novalidate>
        <fieldset><legend><i>1</i>Outlet</legend><div class="opts">${D.outlets.map(o => `<label class="opt"><input type="radio" name="outlet" value="${esc(o.key)}" ${o === outlet ? "checked" : ""}><span><b>${esc(o.key)}</b><small>${esc(clip(o.address, 46))}</small></span></label>`).join("")}</div></fieldset>
        <div><label class="lbl" for="service"><i>2</i>Service</label><select id="service" name="service">${D.config.groups.map(([k, n]) => `<optgroup label="${esc(n)}">${D.services.filter(s => s.group === k).map(s => `<option value="${esc(s.name)}" ${pre === s ? "selected" : ""}>${esc(s.name)} · from ${inr(s.price)}</option>`).join("")}</optgroup>`).join("")}</select></div>
        <fieldset><legend><i>3</i>Day and time</legend><div class="days" data-days></div><div class="slots" data-slots></div><p class="err" data-err="time"></p></fieldset>
        <fieldset><legend><i>4</i>Your details</legend><div class="two">
          <div class="field"><label for="name">Name</label><input type="text" id="name" autocomplete="name"><p class="err" data-err="name"></p></div>
          <div class="field"><label for="phone">Mobile number</label><input type="tel" id="phone" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile"><p class="err" data-err="phone"></p></div></div></fieldset>
        <div class="submit"><button class="btn btn-main" type="submit">Send booking request ${I.arr}</button><small>No payment now. Cancel any time on WhatsApp.</small></div>
      </form>
      <div>
        <div class="phone" aria-live="polite"><div class="ph-top"><i aria-hidden="true"></i><div><b data-ph-name>Zenzi ${esc(outlet.key)}</b><small>WhatsApp Business</small></div></div>
          <div class="chat" data-chat><div class="bub in">Hi! Welcome to Zenzi Unisex Salon. Tell us what you'd like and when.<span class="tm">8:30 AM</span></div><div class="bub draft" data-draft></div></div></div>
        <p class="ph-cap" data-cap>Your message builds here as you choose.</p>
        <div class="sent-acts" data-sent style="justify-content:center;margin-top:12px"><a class="btn btn-wa" data-wa href="#" target="_blank" rel="noopener" style="border-color:#5fd08e;color:#5fd08e">Open in WhatsApp</a></div>
      </div>
    </div></div></section>` };
  };

  V.notFound = () => ({ title: "Page not found · Zenzi", html: `${pageHero("404", ["This page", "took a day off"], "The link may be old. Try the services list or book directly.")}<section><div class="wrap acts"><a class="btn btn-main" href="#/services">See services</a><a class="btn btn-ghost" href="#/">Home</a></div></section>` });

  /* ---------------- per-page notes (the "What's new" drawer) ---------------- */
  const NOTES = {
    home: ["The offer bar is edited by the salon, in place of the full-screen discount popup.", "The first screen says what Zenzi is, where and when, with Book and WhatsApp. Before: only the logo video.", "Services, reviews, photos and outlet details on this page are read live from the current zenzisalon.com.", "All five real reviews kept, in a carousel with buttons."],
    services: [`All ${16} services on one page with a starting price. Before: no prices anywhere.`, "Every service keeps its old web address, so existing Google rankings carry over.", "Descriptions are read live from each old service page."],
    service: ["The text is read live from this service's current page and cleaned before it is shown.", "Price, duration and a Book button added; menus (e.g. facials) shown as clear lists.", "Theme sidebar and demo leftovers removed."],
    gallery: ["Photos grouped by Zenzi's own hashtags, with filters; empty tabs hidden.", "Full-screen viewer: arrow keys, swipe and Esc work."],
    outlets: ["One number per outlet with Call, WhatsApp and Directions. Before: three numbers, none named.", "Hours, parking and the franchisee for each outlet; a map loads on request to keep the page fast."],
    about: ["The theme's invented team is gone; the real story and franchise details stay.", "Franchise enquiries go straight to WhatsApp."],
    book: ["All 16 services, both outlets, and times up to 9 PM. Before: 9 services, times stopped at 5 PM.", "The request goes to the chosen outlet's WhatsApp, with an email copy to the salon."]
  };
  const fixScope = { home: ["Home"], services: null, service: null, gallery: ["Gallery"], outlets: ["Outlets", "Mogappair", "Avadi"], about: ["About", "Franchise"], book: [] };

  /* ---------------- router ---------------- */
  function parse() {
    const h = location.hash.replace(/^#/, "") || "/";
    const [path, qs] = h.split("?");
    const parts = path.split("/").filter(Boolean);
    return { parts, q: new URLSearchParams(qs || ""), key: parts[0] === "services" && parts[1] ? "service" : (parts[0] || "home") };
  }
  let current = null, first = true;
  async function route() {
    const r = parse();
    const view = r.key === "service" ? V.service(r.q, r.parts[1]) : (V[r.key] && r.key !== "service" && r.key !== "notFound" ? V[r.key](r.q) : V.notFound());
    const curtain = $("#curtain");
    if (!first && !reduce) { curtain.className = "curtain cover"; await wait(420); }
    window.scrollTo(0, 0);
    app.classList.remove("enter");
    app.innerHTML = view.html;
    document.title = view.title;
    current = { key: r.key, slug: r.parts[1], data: view.data };
    $$(".nav a, .sheet a").forEach(a => { const k = (a.getAttribute("href") || "").replace("#/", "").split("?")[0]; a.toggleAttribute("aria-current", k === (r.parts[0] || "") ); if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "page"); });
    mount(r);
    notesCount();
    await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
    app.classList.add("enter");
    if (!first) { curtain.className = "curtain uncover"; const h = $("h1", app); if (h) h.focus({ preventScroll: true }); }
    first = false;
  }

  /* ---------------- behaviour per view ---------------- */
  function mount(r) {
    /* open-now from Zenzi's hours in IST */
    const m = ist(), open = m >= 510 && m < 1260;
    $$("[data-open-text]").forEach(e => e.textContent = open ? "Open now · until 9 PM today" : "Closed now · opens 8:30 AM");
    $$("[data-open-dot]").forEach(e => e.classList.toggle("closed", !open));

    /* reveal on view */
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal, [data-wall], [data-close]", app).forEach(el => io.observe(el));

    /* hero */
    const facts = $$(".facts b[data-to]", app);
    if (facts.length) setTimeout(() => facts.forEach(b => {
      const to = +b.dataset.to, suf = b.dataset.suf || ""; if (reduce) return;
      const t0 = performance.now(), dur = 1300;
      const f = now => { const k = Math.min(1, (now - t0) / dur); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))) + suf; if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }), 450);
    const col = $("#collage", app);
    if (col && !reduce && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      const layers = $$(".layer", col); const hero = $(".hero", app); let raf = 0;
      hero.addEventListener("pointermove", e => { const b = col.getBoundingClientRect(); const x = (e.clientX - (b.left + b.width / 2)) / b.width, y = (e.clientY - (b.top + b.height / 2)) / b.height;
        cancelAnimationFrame(raf); raf = requestAnimationFrame(() => layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = `translate3d(${(-x * d).toFixed(1)}px,${(-y * d).toFixed(1)}px,0)`; })); });
      hero.addEventListener("pointerleave", () => layers.forEach(l => l.style.transform = ""));
    }
    const pb = $("[data-pause]", app);
    if (pb) pb.addEventListener("click", () => { const p = !document.body.classList.contains("paused"); document.body.classList.toggle("paused", p); pb.setAttribute("aria-pressed", p); pb.textContent = p ? "Play" : "Pause"; });
    const wall = $("[data-wall]", app); if (wall) setTimeout(() => wall.classList.add("done"), 2600);

    /* reviews carousel */
    const tr = $("[data-rv-track]", app);
    if (tr) $$("[data-rv]", app).forEach(b => b.addEventListener("click", () => tr.scrollBy({ left: +b.dataset.rv * (tr.firstElementChild.offsetWidth + 18), behavior: reduce ? "auto" : "smooth" })));

    /* service tabs */
    const tabs = $$(".tab", app);
    if (tabs.length) {
      const ind = $(".ind", app);
      const place = t => { ind.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / 100})`; };
      const select = (t, focus) => {
        tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; const p = $("#" + x.getAttribute("aria-controls")); p.hidden = !on; p.classList.remove("shown"); });
        const p = $("#" + t.getAttribute("aria-controls")); void p.offsetWidth; p.classList.add("shown");
        const g = t.id.slice(2); $$(".svc-pic img", app).forEach(i => i.classList.toggle("on", i.dataset.for === g));
        history.replaceState(null, "", "#/services?g=" + g); place(t); if (focus) t.focus();
      };
      tabs.forEach((t, i) => { t.addEventListener("click", () => select(t)); t.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); } }); });
      const sel = () => place($(".tab[aria-selected=true]", app));
      document.fonts.ready.then(sel); sel(); window.onresize = sel;
    } else window.onresize = null;

    /* gallery */
    const gal = $("[data-gal]", app);
    if (gal) {
      const chips = $$(".chip", app), items = $$(".g-item", gal);
      chips.forEach(c => c.addEventListener("click", () => {
        chips.forEach(x => x.setAttribute("aria-pressed", x === c));
        const t = c.dataset.tag;
        items.forEach(it => it.classList.add("out"));
        setTimeout(() => { let k = 0; items.forEach(it => { const show = t === "all" || it.dataset.tag === t; it.hidden = !show; it.classList.remove("out"); if (show) { it.style.setProperty("--i", k++ % 8); it.classList.remove("pop"); void it.offsetWidth; it.classList.add("pop", "in"); } }); }, reduce ? 0 : 180);
      }));
      const lb = $("[data-lb]", app), li = $("[data-lb-img]", app), cap = $("[data-lb-cap]", app); let at = 0;
      const visible = () => items.filter(x => !x.hidden);
      const show = i => { const v = visible(); at = (i + v.length) % v.length; const d = current.data[+v[at].dataset.i]; li.classList.remove("show"); li.src = d.src; li.alt = tagLabel(d.tag) + " photo by Zenzi"; cap.textContent = `${d.tag} · ${at + 1} of ${v.length}`; requestAnimationFrame(() => li.classList.add("show")); };
      items.forEach(it => it.addEventListener("click", () => { lb.showModal(); show(visible().indexOf(it)); }));
      $$("[data-lb-step]", app).forEach(b => b.addEventListener("click", () => show(at + +b.dataset.lbStep)));
      $("[data-lb-close]", app).addEventListener("click", () => lb.close());
      lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
      lb.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
      let sx = null; lb.addEventListener("pointerdown", e => sx = e.clientX); lb.addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(at + (e.clientX < sx ? 1 : -1)); sx = null; });
    }

    /* maps on request */
    $$("[data-load-map]", app).forEach(b => b.addEventListener("click", () => { const m = b.parentElement; m.innerHTML = `<iframe title="Map of ${esc(m.dataset.map)}" src="https://maps.google.com/maps?q=${encodeURIComponent(m.dataset.map)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`; m.classList.add("loaded"); }));

    /* booking */
    const form = $("[data-form]", app);
    if (form) booking(form);
  }

  function ist() { const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()); return +p.find(x => x.type === "hour").value * 60 + +p.find(x => x.type === "minute").value; }

  function booking(form) {
    const daysEl = $("[data-days]", app), slotsEl = $("[data-slots]", app);
    const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" });
    const now0 = Date.now(); let day = ist() + 30 >= 1230 ? 1 : 0, slot = null;
    const days = [...Array(7)].map((_, i) => { const p = fmt.formatToParts(new Date(now0 + i * 864e5)); const g = t => p.find(x => x.type === t).value; return { label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${g("weekday")}, ${g("day")} ${g("month")}`, wd: i === 0 ? "Today" : g("weekday"), dd: g("day") }; });
    daysEl.innerHTML = days.map((d, i) => `<button type="button" class="day" aria-pressed="${i === day}" data-i="${i}">${d.wd}<b>${d.dd}</b></button>`).join("");
    const times = []; for (let t = 510; t <= 1230; t += 30) times.push(t);
    const tl = t => { let h = Math.floor(t / 60), mm = t % 60, ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return `${h}:${String(mm).padStart(2, "0")} ${ap}`; };
    const draw = () => { const n = ist(); slotsEl.innerHTML = times.map(t => `<button type="button" class="slot" data-t="${t}" aria-pressed="${slot === t}" ${day === 0 && t <= n + 30 ? "disabled" : ""}>${tl(t)}</button>`).join(""); };
    draw();
    const outlet = () => form.outlet.value, o = () => D.outlets.find(x => x.key === outlet());
    const msg = () => `Hi Zenzi ${outlet()}, I'd like to book:\nService: ${$("#service").value}\nDay: ${days[day].label}\nTime: ${slot !== null ? tl(slot) : "—"}\nName: ${$("#name").value.trim() || "—"}\nMobile: ${$("#phone").value.trim() || "—"}`;
    const update = () => { $("[data-ph-name]", app).textContent = "Zenzi " + outlet(); const d = $("[data-draft]", app); if (d) d.textContent = msg(); };
    daysEl.addEventListener("click", e => { const b = e.target.closest(".day"); if (!b) return; day = +b.dataset.i; $$(".day", app).forEach(x => x.setAttribute("aria-pressed", x === b)); if (day === 0 && slot !== null && slot <= ist() + 30) slot = null; draw(); update(); });
    slotsEl.addEventListener("click", e => { const b = e.target.closest(".slot"); if (!b || b.disabled) return; slot = +b.dataset.t; $$(".slot", app).forEach(x => x.setAttribute("aria-pressed", x === b)); $("[data-err=time]", app).textContent = ""; update(); });
    form.addEventListener("input", update); form.addEventListener("change", update); update();
    form.addEventListener("submit", e => {
      e.preventDefault(); let ok = true;
      const nm = $("#name").value.trim(), ph = $("#phone").value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      const set = (k, m) => { $(`[data-err=${k}]`, app).textContent = m; if (m) ok = false; };
      set("name", nm ? "" : "Please add your name."); set("phone", /^[6-9]\d{9}$/.test(ph) ? "" : "Please enter a 10-digit mobile number."); set("time", slot === null ? "Please pick a time." : "");
      if (!ok) { const f = $(".err:not(:empty)", form); const fld = f && f.parentElement.querySelector("input"); (fld || f).scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); fld && fld.focus({ preventScroll: true }); return; }
      const chat = $("[data-chat]", app); const dr = $("[data-draft]", app); if (dr) dr.remove();
      const bub = (cls, text, tm) => { const b = document.createElement("div"); b.className = cls; b.textContent = text; const t = document.createElement("span"); t.className = "tm"; t.textContent = tm; b.appendChild(t); chat.appendChild(b); };
      bub("bub pop", msg(), "now ✓✓");
      setTimeout(() => bub("bub in pop", `Thank you, ${nm}! Your ${$("#service").value} at ${outlet()} is noted for ${days[day].label.toLowerCase()} at ${tl(slot)}. We'll confirm here shortly.`, "now"), reduce ? 0 : 900);
      $("[data-cap]", app).textContent = "Sent to the outlet on WhatsApp, with an email copy to the salon.";
      $("[data-wa]", app).href = `https://wa.me/${o().wa}?text=${encodeURIComponent(msg())}`;
      $("[data-sent]", app).style.display = "flex";
      const sb = form.querySelector("[type=submit]"); sb.textContent = "Request sent"; sb.disabled = true;
    });
  }

  /* ---------------- shell: footer, drawer, menu, header ---------------- */
  function shell() {
    $("#offerText").textContent = D.config.offer.text;
    $("#footOutlets").innerHTML = D.outlets.map(o => `<div><h4>${esc(o.key)}</h4><ul><li><a href="tel:${o.tel}">${esc(o.phone)}</a></li><li>${esc(o.days)}</li><li>${esc(o.hours)}</li><li><a href="#/outlets">Directions</a></li></ul></div>`).join("");
    $("#footYear").textContent = new Date().getFullYear();
    $("#barCall").href = "tel:" + D.outlets[0].tel; $("#barWa").href = "https://wa.me/" + D.outlets[0].wa;
    const src = $("#srcLine");
    const when = new Date(D.fetchedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    src.innerHTML = D.source === "live" ? `<i class="live"></i>Live from zenzisalon.com` : `<i></i>Offline copy`;
    src.title = (D.source === "live" ? "Read from the WordPress API at " : "Saved snapshot from ") + when;
  }
  function notesCount() {
    if (!current) return;
    $("#notesN").textContent = notesFor().length;
  }
  function notesFor() {
    const k = current.key, s = k === "service" ? svc(current.slug) : null;
    const scope = k === "service" ? [s && s.name] : k === "services" ? D.services.map(x => x.name) : (fixScope[k] || []);
    const agg = {};
    D.fixes.filter(f => scope.includes(f.page)).forEach(f => { agg[f.why] = (agg[f.why] || 0) + f.n; });
    return (NOTES[k] || []).map(t => ({ t, kind: "new" })).concat(Object.entries(agg).map(([t, n]) => ({ t: t + (n > 1 && !/\d/.test(t) ? ` (${n}×)` : ""), kind: "fix" })));
  }
  function drawer() {
    const dr = $("#drawer"), btn = $("#notesBtn");
    const open = o => {
      if (o) {
        const list = notesFor();
        $("#drawerList").innerHTML = list.map((n, i) => `<li class="${n.kind}" style="--i:${i}"><span>${n.kind === "fix" ? "Fixed in live content" : "New"}</span>${esc(n.t)}</li>`).join("");
        $("#drawerSrc").textContent = `${D.source === "live" ? "Content read live from zenzisalon.com" : "Content from the saved copy of zenzisalon.com"} · ${D.services.length} services, ${D.home.reviews.length} reviews, ${D.gallery.items.length} gallery photos · last edited on the old site ${new Date(D.latest).toLocaleDateString("en-IN", { dateStyle: "medium" })}`;
      }
      dr.classList.toggle("open", o); dr.setAttribute("aria-hidden", !o); btn.setAttribute("aria-expanded", o);
      if (o) $("#drawerClose").focus(); else btn.focus({ preventScroll: true });
    };
    btn.addEventListener("click", () => open(!dr.classList.contains("open")));
    $("#drawerClose").addEventListener("click", () => open(false));
    $("#scrim").addEventListener("click", () => open(false));
    addEventListener("keydown", e => { if (e.key === "Escape" && dr.classList.contains("open")) open(false); });
  }
  function chrome() {
    const top = $("#top"); addEventListener("scroll", () => top.classList.toggle("scrolled", scrollY > 8), { passive: true });
    const mb = $("#menuBtn"), sh = $("#sheet");
    const setMenu = o => { mb.setAttribute("aria-expanded", o); mb.setAttribute("aria-label", o ? "Close menu" : "Open menu"); sh.classList.toggle("open", o); document.body.style.overflow = o ? "hidden" : ""; };
    mb.addEventListener("click", () => setMenu(mb.getAttribute("aria-expanded") !== "true"));
    $$("#sheet a").forEach(a => a.addEventListener("click", () => setMenu(false)));
    addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  }

  /* ---------------- boot ---------------- */
  history.scrollRestoration = "manual";
  chrome();
  Promise.all([window.ZenziData.load(), document.fonts.ready]).then(([data]) => {
    D = data; shell(); drawer();
    addEventListener("hashchange", route);
    $("#curtain").className = "curtain";
    route();
  }).catch(err => {
    app.innerHTML = `<section class="page-hero"><div class="wrap"><p class="eyebrow">Can't reach the salon's site</p><h1>Please check your connection</h1><p class="lede">${esc(err.message || "")}</p><button class="btn btn-main" style="margin-top:24px" onclick="location.reload()">Try again</button></div></section>`;
    app.classList.add("enter");
  });
})();
