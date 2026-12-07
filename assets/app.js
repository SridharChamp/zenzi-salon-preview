/* Zenzi app: router, editorial views and motion. Content from ZenziData (live WordPress API, snapshot fallback). */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Number(n).toLocaleString("en-IN");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const clip = (s, n) => (s || "").length > n ? s.slice(0, s.lastIndexOf(" ", n)) + "…" : (s || "");
  const noEmoji = s => (s || "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim();
  const app = $("#app");
  let D = null, cleanup = [];

  const I = {
    arr: '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.3A11.8 11.8 0 0 0 1.9 17.7L.2 24l6.4-1.7A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.2-3.6-8.5z"/></svg>'
  };
  const wa = (num, text) => `https://wa.me/${num}${text ? "?text=" + encodeURIComponent(text) : ""}`;
  const mapUrl = o => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Zenzi Unisex Salon " + o.key + " " + (o.address || "Chennai"));
  const groupName = g => (D.config.groups.find(x => x[0] === g) || [, g])[1];
  const svc = slug => D.services.find(s => s.slug === slug);
  const img = (src, alt, extra = "") => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${extra}>`;
  const lines = arr => arr.map(l => `<span class="ln"><span>${l}</span></span>`).join("");
  const svcImg = s => s.imgs[0] || "images/long-layers.png";
  const hoursTxt = () => D.outlets[0].hours;
  const tagLabel = t => t.replace(/^#Zenzi/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
  const outletPic = o => o.key === "Avadi" ? "images/avadi-panorama.png" : (o.imgs[0] || "images/zenzi-storefront.png");

  /* ------------ shared pieces ------------ */
  const menuRows = (list, withPreview) => list.map((s, i) => `
    <a class="mrow" style="--i:${i}" href="#/services/${s.slug}" ${withPreview ? `data-img="${esc(svcImg(s))}" data-name="${esc(s.name)}"` : ""}>
      <span class="nm">${esc(s.name)}<small>${esc(s.dur)}</small></span><span class="lead" aria-hidden="true"></span>
      <span class="pr">from<b>${inr(s.price)}</b></span>${I.arr.replace('class="arr"', 'class="go"')}</a>`).join("");
  const preview = first => `<figure class="preview" aria-hidden="true"><img class="on" src="${esc(svcImg(first))}" alt=""><img alt=""><figcaption>${esc(first.name)}</figcaption></figure>`;
  const secHead = (num, label, title, side = "") => `<div class="sec-head"><div><p class="label num">${num}<span>${label}</span></p><h2>${title}</h2></div>${side}</div>`;

  /* ------------ views ------------ */
  const V = {};

  V.home = () => {
    const words = (D.home.about[0] ? D.home.about[0].text : "").split(/(?<=\.)\s/).slice(0, 2).join(" ");
    const looks = [...new Map(D.gallery.items.concat(D.home.imgs.map(u => ({ src: u, tag: "#ZenziLooks" }))).map(x => [x.src, x])).values()];
    return { title: "Zenzi Unisex Salon · Mogappair & Avadi, Chennai", over: true, html: `
    <section class="hero" aria-labelledby="h1">
      <div class="hero-img"><img src="images/zenzi-sign-night.jpg" alt="The illuminated Zenzi sign at night" fetchpriority="high"></div>
      <div class="wrap hero-in">
        <p class="label fade">Unisex salon · Mogappair &amp; Avadi · Chennai</p>
        <h1 id="h1" class="rise" tabindex="-1">${lines(["Hair, skin", "&amp; bridal, <em>done</em>", "<em>beautifully.</em>"])}</h1>
        <p class="lede fade" style="--d:.1s">Two salons in Chennai, open every day from 8:30 AM to 9 PM. Every visit begins with a conversation about you.</p>
        <div class="acts fade" style="--d:.2s"><a class="btn btn-light" href="#/book">Book an appointment ${I.arr}</a><a class="btn btn-ghost-light" href="#/services">View the menu</a></div>
      </div>
      <div class="hero-foot fade" style="--d:.35s"><div class="wrap">
        <div><b><i class="dot" data-open-dot></i><span data-open-text>Open every day</span></b>${esc(hoursTxt())}</div>
        ${D.outlets.map(o => `<div><b>${esc(o.key)}</b><a href="tel:${o.tel}" style="text-decoration:none">${esc(o.phone)}</a></div>`).join("")}
        <a class="scroll-cue" href="#intro" data-scroll><span class="label">Scroll</span><i></i></a>
      </div></div>
    </section>

    <section class="statement" id="intro" data-words><div class="wrap">
      <p class="label gold" style="margin-bottom:34px">01 — The salon</p>
      <p class="big">${esc(words).split(" ").map(w => `<span class="w">${w}</span>`).join(" ")}</p>
      <div class="sig"><img src="images/zenzi-logo.webp" alt=""><span>Zenzi Unisex Salon, Chennai</span></div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      ${secHead("02", "The menu", "Services <em>&amp;</em> prices", `<a class="tlink" href="#/services">Full menu ${I.arr}</a>`)}
      <div class="menu-grid" data-menu>${preview(D.services[0])}
        <div>${D.config.groups.map(([k, n]) => { const l = D.services.filter(s => s.group === k); return `<div class="mgroup reveal"><div class="mgroup-h"><h3>${esc(n)}</h3><span>${l.length} services</span></div>${menuRows(l, true)}</div>`; }).join("")}
          <p class="note">Prices in this preview are samples; Zenzi's own price list replaces them before launch.</p></div>
      </div>
    </div></section>

    <section aria-labelledby="salonsH">
      <div class="pano" data-pano><img src="images/avadi-panorama.png" alt="The styling floor at Zenzi Avadi: arched mirrors, gold stands, city views"></div>
      <div class="salons"><div class="wrap">
        <div class="salon-cards">${D.outlets.map((o, i) => `
          <article class="salon reveal" style="--i:${i}"><p class="label gold">Zenzi</p><h3 ${i === 0 ? 'id="salonsH"' : ""}>${esc(o.key)}</h3>
            <dl><dt>Address</dt><dd>${esc(o.address)}</dd><dt>Hours</dt><dd>${esc(o.days)}, ${esc(o.hours)}</dd><dt>Phone</dt><dd><a href="tel:${o.tel}">${esc(o.phone)}</a></dd></dl>
            <div class="acts"><a class="btn btn-solid" href="#/book?outlet=${o.key}">Book here</a><a class="btn btn-line" href="${mapUrl(o)}" target="_blank" rel="noopener">Directions</a></div></article>`).join("")}</div>
      </div></div>
    </section>

    <section class="sec" aria-labelledby="looksH">
      <div class="wrap">${secHead("03", "Looks", `From our <em>chairs</em>`, `<a class="tlink" href="#/gallery">The gallery ${I.arr}</a>`).replace("<h2>", '<h2 id="looksH">')}</div>
      <div class="rail-wrap"><div class="rail" data-rail>${looks.slice(0, 16).map((it, i) => `
        <a href="#/gallery"><figure><div class="ph">${img(it.src, tagLabel(it.tag) + " look by Zenzi", 'draggable="false"')}</div><figcaption><span>${esc(it.tag)}</span><span>${String(i + 1).padStart(2, "0")}</span></figcaption></figure></a>`).join("")}</div>
        <div class="rail-bar"><div class="rail-track"><i data-rail-thumb></i></div><div class="rail-btns"><button type="button" class="circ prev" data-rail-step="-1" aria-label="Previous looks">${I.chev}</button><button type="button" class="circ" data-rail-step="1" aria-label="Next looks">${I.chev}</button></div></div>
      </div>
    </section>

    <section class="sec quotes" aria-labelledby="qH" data-quotes><div class="wrap">
      <p class="label">04 — Kind words</p><h2 id="qH" class="sr">Reviews from guests</h2>
      <div class="qmark" aria-hidden="true">“</div>
      <div class="qstage" aria-live="polite">${D.home.reviews.map((r, i) => `<blockquote id="q${i}" class="${i ? "" : "on"}">${esc(noEmoji(r.text))}</blockquote>`).join("")}</div>
      <div class="qnames" role="tablist" aria-label="Choose a review">${D.home.reviews.map((r, i) => `<button role="tab" aria-controls="q${i}" aria-selected="${!i}">${esc(r.name)}</button>`).join("")}</div>
      <button type="button" class="qpause" data-qpause aria-pressed="false">Pause</button>
    </div></section>

    <section class="sec"><div class="wrap visit-grid">
      <div class="arch wipe">${img("images/reception-wall.jpg", "Guest at the Zenzi reception, in front of the lit Zenzi wall")}</div>
      <div class="reveal"><p class="label gold">05 — Visit</p><h2 style="font-size:clamp(44px,5.6vw,84px);margin-top:18px">Every day, <em>8:30 to 9.</em></h2>
        <table class="hours"><tbody>${D.outlets.map(o => `<tr><td>${esc(o.key)}<br><span style="color:var(--mute);font-size:13.5px">${esc(clip(o.address, 48))}</span></td><td>${esc(o.hours)}</td></tr>`).join("")}</tbody></table>
        <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-solid" href="#/book">Book an appointment ${I.arr}</a><a class="btn btn-wa" href="${wa(D.outlets[0].wa, "Hi Zenzi, I'd like to book an appointment.")}" target="_blank" rel="noopener">${I.wa}WhatsApp</a></div></div>
    </div></section>` };
  };

  V.services = q => {
    const g = D.config.groups.some(x => x[0] === q.get("g")) ? q.get("g") : "hair";
    const first = D.services.find(s => s.group === g);
    return { title: "Services & prices · Zenzi Unisex Salon", html: `
    <section class="phero"><div class="wrap">
      <p class="label fade">The menu</p>
      <h1 class="rise" tabindex="-1">${lines(["Services", "<em>&amp; prices</em>"])}</h1>
      <p class="lede fade" style="--d:.1s">${D.services.length} services across hair, skin, spa, nails and bridal, at both salons. Choose one to see what's included.</p>
    </div></section>
    <section style="padding-bottom:clamp(80px,10vw,140px)"><div class="wrap">
      <div class="tabs" role="tablist" aria-label="Service groups">${D.config.groups.map(([k, n]) => `<button class="tab" role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${k === g}" ${k === g ? "" : 'tabindex="-1"'}>${esc(n)}<sup>${D.services.filter(s => s.group === k).length}</sup></button>`).join("")}</div>
      <div class="menu-grid" data-menu>${preview(first)}
        <div>${D.config.groups.map(([k]) => `<div class="panel${k === g ? " shown" : ""}" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}" ${k === g ? "" : "hidden"}>${menuRows(D.services.filter(s => s.group === k), true)}</div>`).join("")}
          <p class="note">Prices in this preview are samples; Zenzi's own price list replaces them before launch.</p></div>
      </div>
    </div></section>
    <section class="band"><div class="wrap"><div><h2>Not sure <em>what to choose?</em></h2><p>Send a photo of the look you love. We'll suggest the service and the price.</p></div>
      <a class="btn btn-wa" href="${wa(D.outlets[0].wa, "Hi Zenzi, I'm not sure which service I need. Can you help?")}" target="_blank" rel="noopener">${I.wa}Ask on WhatsApp</a></div></section>` };
  };

  V.service = (q, slug) => {
    const s = svc(slug); if (!s) return V.notFound();
    const lists = s.sections.filter(x => x.items.length), texts = s.sections.filter(x => !x.items.length);
    const related = D.services.filter(x => x.group === s.group && x.slug !== s.slug).slice(0, 4);
    return { title: `${s.name} in Chennai · Zenzi Unisex Salon`, html: `
    <section class="sd"><div class="sd-grid">
      <div class="sd-text">
        <nav class="crumbs fade" aria-label="Breadcrumb"><a href="#/services">Services</a>${I.chev}<a href="#/services?g=${s.group}">${esc(groupName(s.group))}</a></nav>
        <h1 class="rise" tabindex="-1">${lines([esc(s.name)])}</h1>
        <p class="lede fade" style="--d:.08s">${esc(s.intro)}</p>
        <div class="facts fade" style="--d:.16s"><div><small>From</small><b>${inr(s.price)}</b></div><div><small>Time</small><b>${esc(s.dur)}</b></div><div><small>Where</small><b>Both salons</b></div></div>
        <div class="acts fade" style="--d:.24s"><a class="btn btn-solid" href="#/book?service=${s.slug}">Book ${esc(s.name)} ${I.arr}</a><a class="btn btn-wa" href="${wa(D.outlets[0].wa, `Hi Zenzi, I have a question about ${s.name}.`)}" target="_blank" rel="noopener">${I.wa}Ask</a></div>
      </div>
      <div class="sd-img"><img src="${esc(svcImg(s))}" alt="${esc(s.name)} at Zenzi" fetchpriority="high"></div>
    </div></section>
    ${lists.length ? `<section class="sec" style="background:var(--ivory)"><div class="wrap">${secHead("—", "The treatments", `Choose your <em>${esc(s.name.toLowerCase())}</em>`)}
      <div class="treatments">${lists.map((l, i) => `<div class="treat reveal" style="--i:${i}"><h3>${esc(l.title || s.name)}</h3>${l.paras.map(p => `<p>${esc(p)}</p>`).join("")}<ul>${l.items.map(it => `<li>${esc(it)}</li>`).join("")}</ul></div>`).join("")}</div></div></section>` : ""}
    ${texts.length ? `<section class="sec"><div class="wrap"><div class="prose${(texts[0].paras[0] || "").length > 140 ? " dc" : ""}">${texts.map(t => `<div class="blk reveal"><h2>${esc(t.title)}</h2>${t.paras.map(p => `<p>${esc(p)}</p>`).join("")}</div>`).join("")}</div></div></section>` : ""}
    ${s.imgs.length > 1 ? `<section style="padding-bottom:clamp(60px,8vw,110px)"><div class="wrap"><div class="cards">${s.imgs.slice(1, 5).map((u, i) => `<div class="card"><div class="ph wipe" style="--i:${i}">${img(u, s.name + " at Zenzi")}</div></div>`).join("")}</div></div></section>` : ""}
    <section class="sec" style="background:var(--ivory)"><div class="wrap">${secHead("—", esc(groupName(s.group)), "You may <em>also like</em>", `<a class="tlink" href="#/services?g=${s.group}">All ${esc(groupName(s.group).toLowerCase())} ${I.arr}</a>`)}
      <div class="cards">${related.map((r, i) => `<a class="card reveal" style="--i:${i}" href="#/services/${r.slug}"><div class="ph">${img(svcImg(r), r.name + " at Zenzi")}</div><h3>${esc(r.name)}</h3><span>from ${inr(r.price)} · ${esc(r.dur)}</span></a>`).join("")}</div></div></section>` };
  };

  V.gallery = () => {
    const items = [...new Map(D.gallery.items.concat(D.home.imgs.map(u => ({ src: u, tag: "#ZenziLooks" }))).map(x => [x.src + x.tag, x])).values()];
    const tags = [...new Set(items.map(i => i.tag))];
    return { title: "Gallery · Zenzi Unisex Salon", data: items, html: `
    <section class="phero"><div class="wrap">
      <p class="label fade">Gallery</p>
      <h1 class="rise" tabindex="-1">${lines(["Looks <em>&amp;</em>", "<em>salons</em>"])}</h1>
      <p class="lede fade" style="--d:.1s">Real work and real rooms from Zenzi Mogappair and Avadi, grouped by the salon's own hashtags.</p>
    </div></section>
    <section style="padding-bottom:clamp(80px,10vw,140px)"><div class="wrap">
      <div class="filters" role="group" aria-label="Filter photos"><button type="button" aria-pressed="true" data-tag="all">All<sup>${items.length}</sup></button>${tags.map(t => `<button type="button" aria-pressed="false" data-tag="${esc(t)}">${esc(tagLabel(t))}<sup>${items.filter(i => i.tag === t).length}</sup></button>`).join("")}</div>
      <div class="masonry" data-gal>${items.map((it, i) => `<button type="button" class="gi reveal" style="--i:${i % 6}" data-tag="${esc(it.tag)}" data-i="${i}" aria-label="Open photo ${i + 1}, ${esc(tagLabel(it.tag))}">${img(it.src, tagLabel(it.tag) + " photo by Zenzi")}<span>${esc(it.tag)}</span></button>`).join("")}</div>
    </div></section>
    <dialog class="lb" data-lb aria-label="Photo viewer"><button type="button" class="circ lb-x" data-lb-close aria-label="Close">×</button><button type="button" class="circ prev" data-lb-step="-1" aria-label="Previous photo">${I.chev}</button><figure><img data-lb-img alt=""><figcaption data-lb-cap></figcaption></figure><button type="button" class="circ next" data-lb-step="1" aria-label="Next photo">${I.chev}</button></dialog>` };
  };

  V.outlets = () => ({ title: "Salons · Zenzi Mogappair & Avadi", html: `
    <section class="phero"><div class="wrap">
      <p class="label fade">The salons</p>
      <h1 class="rise" tabindex="-1">${lines(["Two salons,", "<em>open every day</em>"])}</h1>
      <p class="lede fade" style="--d:.1s">${esc(D.outlets[0].days)}, ${esc(D.outlets[0].hours)}. Walk in, or book ahead and we'll have your chair ready.</p>
    </div></section>
    ${D.outlets.map((o, k) => `
    <section aria-labelledby="o${k}">
      <div class="ohero"><img src="${esc(outletPic(o))}" alt="Zenzi ${esc(o.key)}" loading="${k ? "lazy" : "eager"}"><div class="wrap"><p class="label" style="color:var(--gold)">0${k + 1} — Zenzi</p><h2 id="o${k}">${esc(o.key)}</h2></div></div>
      <div class="wrap">
        <div class="oinfo">
          <div class="reveal"><h3>Address</h3><p class="big">${esc(o.address)}</p></div>
          <div class="reveal" style="--i:1"><h3>Call or WhatsApp</h3><p class="big"><a href="tel:${o.tel}" style="text-decoration:none">${esc(o.phone)}</a></p></div>
          <div class="reveal" style="--i:2"><h3>Hours</h3><p class="big">${esc(o.days)}<br>${esc(o.hours)}</p></div>
        </div>
        <div class="orow">
          <div class="reveal"><p class="ointro">${esc(clip(o.intro, 280))}</p>
            <dl style="display:grid;grid-template-columns:auto 1fr;gap:10px 24px;margin:28px 0 0;font-size:15px">${o.parking ? `<dt style="color:var(--mute)">Parking</dt><dd style="margin:0">${esc(o.parking)}</dd>` : ""}${o.franchisee ? `<dt style="color:var(--mute)">Run by</dt><dd style="margin:0">Licensed franchisee ${esc(o.franchisee)}</dd>` : ""}</dl>
            <div class="acts"><a class="btn btn-solid" href="#/book?outlet=${o.key}">Book at ${esc(o.key)}</a><a class="btn btn-wa" href="${wa(o.wa)}" target="_blank" rel="noopener">${I.wa}WhatsApp</a><a class="btn btn-line" href="${mapUrl(o)}" target="_blank" rel="noopener">Directions</a></div>
            <div class="map" data-map="${esc("Zenzi Unisex Salon " + o.key + ", " + o.address)}"><button type="button" class="tlink" data-load-map>Show the map ${I.arr}</button></div></div>
          <div class="ostrip">${o.imgs.slice(1, 4).map((u, i) => `<div class="wipe" style="--i:${i}">${img(u, `Inside Zenzi ${o.key}`)}</div>`).join("")}</div>
        </div>
      </div>
    </section>`).join("")}
    <div style="height:clamp(60px,8vw,110px)"></div>` });

  V.about = () => ({ title: "About & franchise · Zenzi Unisex Salon", html: `
    <section class="phero"><div class="wrap ab-hero">
      <div><p class="label fade">About Zenzi</p><h1 class="rise" tabindex="-1">${lines(["A salon for", "<em>the whole</em>", "<em>family.</em>"])}</h1><p class="lede fade" style="--d:.1s">${esc(D.about.lead)}</p></div>
      <div class="arch wipe">${img("images/reception-wall.jpg", "The Zenzi reception with the lit Zenzi wall")}</div>
    </div></section>
    ${D.about.idea ? `<section class="sec" style="padding-top:0"><div class="wrap"><div class="prose"><div class="blk reveal"><h2>How it <em>started</em></h2><p>${esc(D.about.idea)}</p></div></div></div></section>` : ""}
    <section class="sec" style="background:var(--ivory)"><div class="wrap">${secHead("—", "What we stand for", "Three <em>promises</em>")}
      <div class="values">${[["Consultation first", "Every service begins with a private consultation about your hair, your skin and the look you want."], ["One salon for everyone", "Cuts for kids, grooming for men, colour, skin and bridal care, all under one roof."], ["Open every day", `Both salons, ${hoursTxt()}, Monday to Sunday. Walk in or book ahead.`]].map(([h, p], i) => `<div class="reveal" style="--i:${i}"><b>${["i", "ii", "iii"][i]}.</b><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></div></section>
    <section class="sec dark" id="franchise" aria-labelledby="frH"><div class="wrap fr-grid">
      <div class="reveal"><p class="label">Franchise</p><h2 id="frH" style="margin:18px 0 24px">Bring Zenzi to <em>your neighbourhood.</em></h2><p class="lede">${esc(D.franchise.intro)}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:34px"><a class="btn btn-light" href="${wa(D.outlets[0].wa, "Hi Zenzi, I'd like to know about the franchise opportunity.")}" target="_blank" rel="noopener">Franchise enquiry ${I.arr}</a>${D.corporate ? `<a class="btn btn-ghost-light" href="tel:${D.corporate.phone.replace(/\s/g, "")}">Call ${esc(D.corporate.phone)}</a>` : ""}</div></div>
      <div class="fr-list reveal" style="--i:1">${D.outlets.filter(o => o.franchisee).map(o => `<div><small>Zenzi ${esc(o.key)}</small><b>${esc(o.franchisee)}</b><span>Licensed franchisee</span></div>`).join("")}${D.corporate ? `<div><small>Corporate office</small><b>Ecozara Initiatives Pvt Ltd</b><span>${esc(D.corporate.address)}</span></div>` : ""}</div>
    </div></section>` });

  V.book = q => {
    const pre = svc(q.get("service")), po = D.outlets.find(o => o.key === q.get("outlet"));
    return { title: "Book an appointment · Zenzi Unisex Salon", foot: false, html: `
    <section class="bk"><div class="wrap bk-grid" data-book>
      <div>
        <div class="bk-title"><p class="label fade">Book</p><h1 class="rise" tabindex="-1">${lines(["Reserve your", "<em>chair</em>"])}</h1></div>
        <div class="progress" role="list">${["Salon", "Service", "Time", "Details"].map((t, i) => `<button type="button" role="listitem" data-goto="${i}" ${i ? "disabled" : ""}><i>0${i + 1} </i>${t}</button>`).join("")}</div>
        <form class="steps" data-form novalidate>
          <fieldset class="step on" data-step="0" style="border:0;padding:0;margin:0"><legend class="sr">Choose a salon</legend><h2>Which <em>salon?</em></h2>
            <div class="choices">${D.outlets.map((o, i) => `<label class="choice"><input type="radio" name="outlet" value="${esc(o.key)}" ${(po ? po === o : i === 0) ? "checked" : ""}><span class="c"><span class="ph">${img(outletPic(o), "Zenzi " + o.key)}</span><b>${esc(o.key)}</b><small>${esc(clip(o.address, 56))}</small></span></label>`).join("")}</div></fieldset>
          <fieldset class="step" data-step="1" style="border:0;padding:0;margin:0"><legend class="sr">Choose a service</legend><h2>Which <em>service?</em></h2>
            <div class="svc-pick">${D.config.groups.map(([k, n]) => `<div><h3>${esc(n)}</h3><div class="choices">${D.services.filter(s => s.group === k).map(s => `<label class="choice"><input type="radio" name="service" value="${s.slug}" ${pre === s ? "checked" : ""}><span class="c"><b>${esc(s.name)}</b><small>from ${inr(s.price)} · ${esc(s.dur)}</small></span></label>`).join("")}</div></div>`).join("")}</div>
            <p class="err" data-err="service"></p></fieldset>
          <fieldset class="step" data-step="2" style="border:0;padding:0;margin:0"><legend class="sr">Choose a day and time</legend><h2>When suits <em>you?</em></h2>
            <div class="days" data-days></div><div data-slots></div><p class="err" data-err="time"></p></fieldset>
          <fieldset class="step" data-step="3" style="border:0;padding:0;margin:0"><legend class="sr">Your details</legend><h2>Your <em>details</em></h2>
            <div class="fields"><div class="field"><label for="name">Name</label><input id="name" autocomplete="name"><p class="err" data-err="name"></p></div>
              <div class="field"><label for="phone">Mobile number</label><input id="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile"><p class="err" data-err="phone"></p></div></div>
            <p style="color:var(--mute);font-size:14px;margin-top:20px">No payment now. The salon confirms on WhatsApp, and you can change or cancel there.</p></fieldset>
          <div class="step-nav"><button type="button" class="btn btn-line" data-back style="visibility:hidden">Back</button><button type="submit" class="btn btn-solid" data-next>Continue ${I.arr}</button></div>
        </form>
        <div class="done-card" aria-live="polite"><p class="label gold">Request sent</p><h2 style="font-size:clamp(44px,5.6vw,84px);margin:16px 0 14px" data-done-h></h2><p class="lede" data-done-p></p>
          <div class="chat" data-chat></div>
          <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-wa" data-wa href="#" target="_blank" rel="noopener">${I.wa}Open in WhatsApp</a><a class="btn btn-line" href="#/">Back to home</a></div></div>
      </div>
      <aside class="summary reveal" aria-label="Your appointment"><p class="label gold">Your appointment</p><h3>Summary</h3>
        <dl>${["Salon", "Service", "Day", "Time", "Name"].map(k => `<div><dt>${k}</dt><dd data-sum="${k.toLowerCase()}" class="empty">—</dd></div>`).join("")}</dl>
        <div class="tot"><span class="label">From</span><b data-sum="price">—</b></div>
        <p class="small">Pay at the salon. Prices shown are samples for this preview.</p></aside>
    </div></section>` };
  };

  V.notFound = () => ({ title: "Page not found · Zenzi", html: `<section class="phero"><div class="wrap"><p class="label fade">404</p><h1 class="rise" tabindex="-1">${lines(["This page", "<em>took the day off</em>"])}</h1><p class="lede fade">The link may be old. Try the menu, or book directly.</p><div class="fade" style="display:flex;gap:12px;margin-top:30px;--d:.2s"><a class="btn btn-solid" href="#/services">See the menu</a><a class="btn btn-line" href="#/">Home</a></div></div></section>` });

  /* ------------ what's new notes ------------ */
  const NOTES = {
    home: ["Editorial design: full-screen photo of the lit Zenzi sign, refined serif type, ivory and ink palette.", "The first screen says what Zenzi is, where and when, with Book and the full menu. Before: only the logo video.", "The whole menu with starting prices sits on the home page; hover a service to preview its photo.", "Reviews, looks, outlet details and the intro text are read live from the current zenzisalon.com.", "Phones get a Call · WhatsApp · Book bar."],
    services: ["All 16 services with starting prices, set like a salon menu. Before: no prices anywhere.", "Every service keeps its old web address, so existing Google rankings carry over."],
    service: ["The text is read live from this service's current page and cleaned before it is shown.", "Price, time and a Book button up front; treatment menus shown as clear lists."],
    gallery: ["Photos grouped by Zenzi's own hashtags; empty tabs hidden.", "Full-screen viewer with arrows, swipe and Esc."],
    outlets: ["One number per salon with Call, WhatsApp and Directions. Before: three numbers, none named.", "Hours, parking and franchisee for each salon; the map loads only when asked, to keep the page fast."],
    about: ["The theme's invented team is gone; the real story and franchise details stay.", "Franchise enquiries go straight to WhatsApp."],
    book: ["A four-step appointment flow: salon, service, time, details, with a live summary.", "All 16 services and times up to 9 PM. Before: 9 services, times stopped at 5 PM.", "The request goes to the chosen salon's WhatsApp."]
  };
  const fixScope = { home: ["Home"], gallery: ["Gallery"], outlets: ["Outlets", "Mogappair", "Avadi"], about: ["About", "Franchise"], book: [] };

  /* ------------ router ------------ */
  const parse = () => { const h = location.hash.replace(/^#/, "") || "/"; const [p, qs] = h.split("?"); const parts = p.split("/").filter(Boolean); return { parts, q: new URLSearchParams(qs || ""), key: parts[0] === "services" && parts[1] ? "service" : (parts[0] || "home") }; };
  let current = null, first = true;
  async function route() {
    const r = parse();
    const view = r.key === "service" ? V.service(r.q, r.parts[1]) : (["home", "services", "gallery", "outlets", "about", "book"].includes(r.key) ? V[r.key](r.q) : V.notFound());
    const cur = $("#curtain");
    if (!first && !reduce) { cur.className = "curtain cover"; await wait(520); }
    setMenu(false);
    if ($("#drawer").classList.contains("open")) $("#drawerClose").click();
    $$("dialog[open]").forEach(d => d.close());
    cleanup.forEach(f => f()); cleanup = [];
    window.scrollTo(0, 0);
    app.classList.remove("enter");
    app.innerHTML = view.html;
    document.title = view.title;
    current = { key: r.key, slug: r.parts[1], data: view.data, over: !!view.over };
    $("#foot").hidden = view.foot === false;
    $$(".nav a, .sheet nav a").forEach(a => { const k = (a.getAttribute("href") || "").replace("#/", "").split("?")[0]; const on = k === (r.parts[0] || "") && !a.classList.contains("btn"); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    headerState();
    mount();
    $("#notesN").textContent = $("#notesNM").textContent = notesFor().length;
    await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
    app.classList.add("enter");
    if (!first) { cur.className = "curtain uncover"; const h = $("h1", app); if (h) h.focus({ preventScroll: true }); }
    first = false;
  }
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); cleanup.push(() => el.removeEventListener(ev, fn, opt)); };

  /* ------------ header ------------ */
  let lastY = 0;
  function headerState() {
    const top = $("#top"), y = scrollY;
    const over = current && current.over && y < innerHeight - 140 && !document.body.classList.contains("menu-open");
    top.classList.toggle("over", !!over);
    top.classList.toggle("solid", !over && !document.body.classList.contains("menu-open"));
    top.classList.toggle("tuck", y > 60 && y > lastY && !document.body.classList.contains("menu-open"));
    lastY = y;
  }
  function setMenu(o) {
    document.body.classList.toggle("menu-open", o);
    const mb = $("#menuBtn"); mb.setAttribute("aria-expanded", o); mb.setAttribute("aria-label", o ? "Close menu" : "Open menu");
    $("#sheet").setAttribute("aria-hidden", !o); document.body.style.overflow = o ? "hidden" : "";
    headerState();
  }

  /* ------------ behaviour ------------ */
  function ist() { const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()); return +p.find(x => x.type === "hour").value * 60 + +p.find(x => x.type === "minute").value; }

  function mount() {
    const m = ist(), open = m >= 510 && m < 1260;
    $$("[data-open-text]", app).forEach(e => e.textContent = open ? "Open now" : "Closed now");
    $$("[data-open-dot]", app).forEach(e => e.classList.toggle("closed", !open));

    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    $$(".reveal", app).forEach(el => io.observe(el));
    /* clip-path hides a .wipe from the observer, so watch its parent instead */
    const wio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$(":scope > .wipe", e.target).forEach(w => w.classList.add("in")); wio.unobserve(e.target); } }), { threshold: .1, rootMargin: "0px 0px -6% 0px" });
    new Set($$(".wipe", app).map(w => w.parentElement)).forEach(p => wio.observe(p));
    cleanup.push(() => { io.disconnect(); wio.disconnect(); });

    const sc = $("[data-scroll]", app); if (sc) on(sc, "click", e => { e.preventDefault(); $("#intro").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });

    /* statement words + panorama drift, on one scroll loop */
    const words = $("[data-words]", app), ws = words ? $$(".w", words) : [];
    const pano = $("[data-pano] img", app);
    let ticking = false;
    const frame = () => {
      ticking = false; const vh = innerHeight;
      if (ws.length && !reduce) { const r = words.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh * .78 - r.top) / (r.height * .9))); const n = ws.length * p; ws.forEach((w, i) => w.style.setProperty("--o", (.16 + .84 * Math.min(1, Math.max(0, n - i))).toFixed(2))); }
      if (pano && !reduce) { const r = pano.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) { const p = (vh - r.top) / (vh + r.height); pano.style.transform = `translate3d(0,${(-p * 13).toFixed(2)}%,0)`; } }
    };
    const onScroll = () => { headerState(); if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    on(window, "scroll", onScroll, { passive: true }); frame();

    /* menu hover preview */
    $$("[data-menu]", app).forEach(mg => {
      const fig = $(".preview", mg); if (!fig) return;
      const [a, b] = $$("img", fig), cap = $("figcaption", fig); let front = a;
      const show = row => { if (!row || !row.dataset.img) return; if (front.getAttribute("src") === row.dataset.img) return; const back = front === a ? b : a; back.src = row.dataset.img; back.onload = () => { back.classList.add("on"); front.classList.remove("on"); front = back; }; cap.textContent = row.dataset.name; };
      $$(".mrow", mg).forEach(r => { on(r, "pointerenter", () => show(r)); on(r, "focus", () => show(r)); });
      mg._show = show;
    });

    /* services tabs */
    const tabs = $$(".tab", app);
    if (tabs.length) {
      const select = (t, focus) => {
        tabs.forEach(x => { const s = x === t; x.setAttribute("aria-selected", s); x.tabIndex = s ? 0 : -1; const p = $("#" + x.getAttribute("aria-controls")); p.hidden = !s; p.classList.remove("shown"); });
        const p = $("#" + t.getAttribute("aria-controls")); void p.offsetWidth; p.classList.add("shown");
        const mg = $("[data-menu]", app); mg._show && mg._show($(".mrow", p));
        history.replaceState(null, "", "#/services?g=" + t.id.slice(2)); if (focus) t.focus();
      };
      tabs.forEach((t, i) => { on(t, "click", () => select(t)); on(t, "keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); } }); });
    }

    /* looks rail: drag, buttons, progress, cursor */
    const rail = $("[data-rail]", app);
    if (rail) {
      const thumb = $("[data-rail-thumb]", app), cursor = $("#cursor");
      const upd = () => { const w = rail.clientWidth / rail.scrollWidth; thumb.style.width = (w * 100) + "%"; thumb.style.transform = `translateX(${(rail.scrollLeft / rail.clientWidth) * 100}%)`; };
      on(rail, "scroll", upd, { passive: true }); upd();
      $$("[data-rail-step]", app).forEach(b => on(b, "click", () => rail.scrollBy({ left: +b.dataset.railStep * rail.clientWidth * .7, behavior: reduce ? "auto" : "smooth" })));
      let down = null, moved = 0;
      on(rail, "pointerdown", e => { if (e.pointerType !== "mouse") return; down = { x: e.clientX, l: rail.scrollLeft }; moved = 0; });
      on(window, "pointermove", e => { if (fine) { cursor.style.setProperty("--x", e.clientX + "px"); cursor.style.setProperty("--y", e.clientY + "px"); } if (!down) return; const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) rail.classList.add("dragging"); rail.scrollLeft = down.l - dx; });
      on(window, "pointerup", () => { down = null; setTimeout(() => rail.classList.remove("dragging"), 0); });
      if (fine) { on(rail, "pointerenter", () => cursor.classList.add("on")); on(rail, "pointerleave", () => cursor.classList.remove("on")); cleanup.push(() => cursor.classList.remove("on")); }
    }

    /* reviews */
    const qs = $("[data-quotes]", app);
    if (qs) {
      const bq = $$("blockquote", qs), tb = $$(".qnames button", qs), pb = $("[data-qpause]", qs); let i = 0, t = null, paused = reduce;
      const go = k => { i = (k + bq.length) % bq.length; bq.forEach((b, j) => b.classList.toggle("on", j === i)); tb.forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; }); schedule(); };
      const schedule = () => { clearTimeout(t); if (!paused) t = setTimeout(() => go(i + 1), 7000); };
      tb.forEach((b, j) => on(b, "click", () => go(j)));
      const setP = p => { paused = p; qs.classList.toggle("paused", p); pb.setAttribute("aria-pressed", p); pb.textContent = p ? "Play" : "Pause"; schedule(); };
      on(pb, "click", () => setP(!paused)); if (reduce) setP(true);
      const qio = new IntersectionObserver(([e]) => { if (e.isIntersecting && !paused) go(i); else clearTimeout(t); }); qio.observe(qs);
      cleanup.push(() => { clearTimeout(t); qio.disconnect(); });
    }

    /* gallery */
    const gal = $("[data-gal]", app);
    if (gal) {
      const fb = $$(".filters button", app), items = $$(".gi", gal);
      fb.forEach(c => on(c, "click", () => {
        fb.forEach(x => x.setAttribute("aria-pressed", x === c)); const t = c.dataset.tag;
        items.forEach(it => it.classList.add("out"));
        setTimeout(() => { let k = 0; items.forEach(it => { const s = t === "all" || it.dataset.tag === t; it.hidden = !s; it.classList.remove("out", "pop"); if (s) { it.style.setProperty("--i", k++ % 8); void it.offsetWidth; it.classList.add("pop", "in"); } }); }, reduce ? 0 : 200);
      }));
      const lb = $("[data-lb]", app), li = $("[data-lb-img]", app), cap = $("[data-lb-cap]", app); let at = 0;
      const vis = () => items.filter(x => !x.hidden);
      const show = k => { const v = vis(); at = (k + v.length) % v.length; const d = current.data[+v[at].dataset.i]; li.classList.remove("show"); li.src = d.src; li.alt = tagLabel(d.tag) + " photo by Zenzi"; cap.textContent = `${d.tag} · ${at + 1} / ${v.length}`; requestAnimationFrame(() => li.classList.add("show")); };
      items.forEach(it => on(it, "click", () => { lb.showModal(); show(vis().indexOf(it)); }));
      $$("[data-lb-step]", app).forEach(b => on(b, "click", () => show(at + +b.dataset.lbStep)));
      on($("[data-lb-close]", app), "click", () => lb.close());
      on(lb, "click", e => { if (e.target === lb) lb.close(); });
      on(lb, "keydown", e => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
      let sx = null; on(lb, "pointerdown", e => sx = e.clientX); on(lb, "pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(at + (e.clientX < sx ? 1 : -1)); sx = null; });
    }

    $$("[data-load-map]", app).forEach(b => on(b, "click", () => { const m = b.parentElement; m.innerHTML = `<iframe title="Map of ${esc(m.dataset.map)}" src="https://maps.google.com/maps?q=${encodeURIComponent(m.dataset.map)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`; m.classList.add("loaded"); }));

    const bk = $("[data-book]", app); if (bk) booking(bk);
  }

  /* ------------ booking stepper ------------ */
  function booking(root) {
    const form = $("[data-form]", root), steps = $$(".step", root), prog = $$(".progress button", root);
    const back = $("[data-back]", root), next = $("[data-next]", root);
    let step = 0, day = ist() + 30 >= 1230 ? 1 : 0, slot = null, reached = 0;
    const fmt = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" });
    const now0 = Date.now();
    const days = [...Array(10)].map((_, i) => { const p = fmt.formatToParts(new Date(now0 + i * 864e5)); const g = t => p.find(x => x.type === t).value; return { label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${g("weekday")}, ${g("day")} ${g("month")}`, wd: i === 0 ? "Today" : g("weekday"), dd: g("day") }; });
    const tl = t => { let h = Math.floor(t / 60), mm = t % 60, ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return `${h}:${String(mm).padStart(2, "0")} ${ap}`; };
    const times = []; for (let t = 510; t <= 1230; t += 30) times.push(t);
    $("[data-days]", root).innerHTML = days.map((d, i) => `<button type="button" class="day" aria-pressed="${i === day}" data-i="${i}">${d.wd}<b>${d.dd}</b></button>`).join("");
    const drawSlots = () => { const n = ist(); const part = (h, a, b) => `<p class="slot-h">${h}</p><div class="slots">${times.filter(t => t >= a && t < b).map(t => `<button type="button" class="slot" data-t="${t}" aria-pressed="${slot === t}" ${day === 0 && t <= n + 30 ? "disabled" : ""}>${tl(t)}</button>`).join("")}</div>`; $("[data-slots]", root).innerHTML = part("Morning", 0, 720) + part("Afternoon", 720, 1020) + part("Evening", 1020, 1300); };
    drawSlots();
    const outlet = () => D.outlets.find(o => o.key === (form.outlet.value || D.outlets[0].key));
    const service = () => svc((form.querySelector("[name=service]:checked") || {}).value);
    const sum = (k, v) => { const el = $(`[data-sum=${k}]`, root); el.textContent = v || "—"; el.classList.toggle("empty", !v); };
    const update = () => { const s = service(); sum("salon", outlet().key); sum("service", s && s.name); sum("day", slot !== null || step >= 2 ? days[day].label : ""); sum("time", slot !== null ? tl(slot) : ""); sum("name", $("#name").value.trim()); sum("price", s ? inr(s.price) : ""); };
    const msg = () => `Hi Zenzi ${outlet().key}, I'd like to book:\nService: ${service().name}\nDay: ${days[day].label}\nTime: ${tl(slot)}\nName: ${$("#name").value.trim()}\nMobile: ${$("#phone").value.trim()}`;
    const err = (k, m) => { $(`[data-err=${k}]`, root).textContent = m; return !m; };
    const valid = s => {
      if (s === 1) return err("service", service() ? "" : "Please choose a service.");
      if (s === 2) return err("time", slot !== null ? "" : "Please choose a time.");
      if (s === 3) { const nm = $("#name").value.trim(), ph = $("#phone").value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""); const a = err("name", nm ? "" : "Please add your name."), b = err("phone", /^[6-9]\d{9}$/.test(ph) ? "" : "Please enter a 10-digit mobile number."); return a && b; }
      return true;
    };
    const show = (n, dir = 1) => {
      step = n; reached = Math.max(reached, n);
      steps.forEach((s, i) => { s.classList.toggle("on", i === n); s.classList.toggle("back", dir < 0); });
      prog.forEach((p, i) => { p.classList.toggle("cur", i === n); p.classList.toggle("done", i < n); p.disabled = i > reached; });
      back.style.visibility = n ? "visible" : "hidden";
      next.innerHTML = n === 3 ? `Send request ${I.arr}` : `Continue ${I.arr}`;
      update();
      const h = $(".step.on h2", root); if (h && !first) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      const top = root.getBoundingClientRect().top; if (top < 0) window.scrollTo({ top: scrollY + top - 100, behavior: reduce ? "auto" : "smooth" });
    };
    on(form, "submit", e => {
      e.preventDefault(); if (!valid(step)) return;
      if (step < 3) return show(step + 1, 1);
      const nm = $("#name").value.trim();
      root.classList.add("sent");
      $("[data-done-h]", root).innerHTML = `Thank you, <em>${esc(nm)}.</em>`;
      $("[data-done-p]", root).textContent = `Your ${service().name} request for ${days[day].label.toLowerCase()} at ${tl(slot)} has gone to Zenzi ${outlet().key}. They'll confirm on WhatsApp shortly.`;
      $("[data-chat]", root).innerHTML = `<div class="bub">${esc(msg())}<small>now ✓✓</small></div><div class="bub in">Thank you, ${esc(nm)}! Your ${esc(service().name)} at ${esc(outlet().key)} is noted. We'll confirm here shortly.<small>now</small></div>`;
      $("[data-wa]", root).href = wa(outlet().wa, msg());
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    on(back, "click", () => show(Math.max(0, step - 1), -1));
    prog.forEach((p, i) => on(p, "click", () => { if (i <= reached) show(i, i < step ? -1 : 1); }));
    on($("[data-days]", root), "click", e => { const b = e.target.closest(".day"); if (!b) return; day = +b.dataset.i; $$(".day", root).forEach(x => x.setAttribute("aria-pressed", x === b)); if (day === 0 && slot !== null && slot <= ist() + 30) slot = null; drawSlots(); update(); });
    on($("[data-slots]", root), "click", e => { const b = e.target.closest(".slot"); if (!b || b.disabled) return; slot = +b.dataset.t; $$(".slot", root).forEach(x => x.setAttribute("aria-pressed", x === b)); err("time", ""); update(); });
    on(form, "change", e => { update(); if (e.target.name === "outlet" || e.target.name === "service") { err("service", ""); setTimeout(() => { if ($("[data-step].on", root).contains(e.target)) form.requestSubmit(); }, reduce ? 0 : 260); } });
    on(form, "input", update);
    show(0);
  }

  /* ------------ shell ------------ */
  function notesFor() {
    const k = current.key, s = k === "service" ? svc(current.slug) : null;
    const scope = k === "service" ? [s && s.name] : k === "services" ? D.services.map(x => x.name) : (fixScope[k] || []);
    const agg = {}; D.fixes.filter(f => scope.includes(f.page)).forEach(f => agg[f.why] = (agg[f.why] || 0) + f.n);
    return (NOTES[k] || []).map(t => ({ t, kind: "new" })).concat(Object.entries(agg).map(([t, n]) => ({ t: t + (n > 1 && !/\d/.test(t) ? ` (${n}×)` : ""), kind: "fix" })));
  }
  function shell() {
    $("#offerText").textContent = D.config.offer.text.replace(/\.$/, "");
    $("#offerShort").textContent = D.config.offer.text.replace(/\.$/, "").replace(/ on services/i, "").replace(/ at both outlets/i, "");
    $("#footOutlets").innerHTML = D.outlets.map(o => `<div><h4>${esc(o.key)}</h4><ul><li>${esc(o.address)}</li><li><a href="tel:${o.tel}">${esc(o.phone)}</a></li><li>${esc(o.days)}, ${esc(o.hours)}</li></ul></div>`).join("");
    $("#sheetFoot").innerHTML = D.outlets.map(o => `<span>${esc(o.key)} · <a href="tel:${o.tel}">${esc(o.phone)}</a></span>`).join("") + `<span>Every day, ${esc(hoursTxt())}</span>`;
    $("#footYear").textContent = new Date().getFullYear();
    $("#barCall").href = "tel:" + D.outlets[0].tel; $("#barWa").href = wa(D.outlets[0].wa);
    const when = new Date(D.fetchedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    $("#srcLine").innerHTML = D.source === "live" ? `<i class="live"></i>Live from zenzisalon.com` : `<i></i>Offline copy`;
    $("#srcLine").title = (D.source === "live" ? "Read from the WordPress API at " : "Saved copy from ") + when;
    const dr = $("#drawer"), btn = $("#notesBtn"), scrim = $("#scrim");
    const openD = o => {
      if (o) {
        $("#drawerList").innerHTML = notesFor().map((n, i) => `<li class="${n.kind}" style="--i:${i}"><span>${n.kind === "fix" ? "Fixed in live content" : "New"}</span>${esc(n.t)}</li>`).join("");
        $("#drawerSrc").textContent = `${D.source === "live" ? "Read live from zenzisalon.com" : "From the saved copy of zenzisalon.com"} · ${D.services.length} services, ${D.home.reviews.length} reviews, ${D.gallery.items.length} gallery photos · old site last edited ${new Date(D.latest).toLocaleDateString("en-IN", { dateStyle: "medium" })}.`;
      }
      dr.classList.toggle("open", o); scrim.classList.toggle("on", o); btn.setAttribute("aria-expanded", o); $("#notesBtnM").setAttribute("aria-expanded", o);
      if (o) $("#drawerClose").focus(); else opener.focus({ preventScroll: true });
    };
    let opener = btn;
    [btn, $("#notesBtnM")].forEach(b => b.addEventListener("click", () => { opener = b; setMenu(false); openD(!dr.classList.contains("open")); }));
    $("#drawerClose").addEventListener("click", () => openD(false));
    scrim.addEventListener("click", () => openD(false));
    addEventListener("keydown", e => { if (e.key === "Escape") { if (dr.classList.contains("open")) openD(false); setMenu(false); } });
  }

  history.scrollRestoration = "manual";
  $("#menuBtn").addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("#sheet a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("scroll", headerState, { passive: true });
  Promise.all([window.ZenziData.load(), document.fonts.ready]).then(([data]) => {
    D = data; shell();
    addEventListener("hashchange", route);
    route();
  }).catch(err => {
    app.innerHTML = `<section class="phero"><div class="wrap"><p class="label">Can't reach the salon's site</p><h1>Please check your <em>connection.</em></h1><p class="lede">${esc(err.message || "")}</p><button class="btn btn-solid" style="margin-top:28px" onclick="location.reload()">Try again</button></div></section>`;
    app.classList.add("enter");
  });
})();
