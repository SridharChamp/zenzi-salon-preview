/* Zenzi data layer.
   Reads the salon's current WordPress site through its public REST API, cleans it,
   and returns one normalised object the app renders from. Falls back to a saved
   snapshot (data/snapshot.js) when the live site cannot be reached. */
(function () {
  const API = "https://zenzisalon.com/wp-json/wp/v2/pages?per_page=100&_fields=id,slug,title,content,modified,link";
  const CACHE = "zenzi-live-v1";

  /* Things the old site does not hold. Prices are samples until Zenzi sends the real list. */
  const CONFIG = {
    offer: { text: "20% off on services above ₹1,000 at both outlets this month.", short: "20%" },
    groups: [
      ["hair", "Hair"], ["skin", "Skin & threading"], ["spa", "Spa & nails"], ["bridal", "Bridal & groom"]
    ],
    services: [
      ["hair-coloring-treatment", "Hair Colouring", "hair", 1800, "90 min"],
      ["haircut-service-in-chennai", "Hair Cut", "hair", 350, "30 min"],
      ["hair-dresser-in-chennai", "Signature Styling", "hair", 600, "45 min"],
      ["hair-and-scalp-therapy-in-chennai", "Hair & Scalp Therapy", "hair", 1200, "60 min"],
      ["hair-texture-treatments-in-chennai", "Hair Texture Treatments", "hair", 3500, "2–3 hrs"],
      ["skincare-service-in-chennai", "Skincare", "skin", 1500, "60 min"],
      ["de-tan-in-chennai", "De-tan", "skin", 600, "30 min"],
      ["threading-in-chennai", "Threading", "skin", 60, "10 min"],
      ["waxing-in-chennai", "Waxing", "skin", 400, "30 min"],
      ["hair-spa-in-chennai", "De-stress", "spa", 700, "30 min"],
      ["massage-service-in-chennai", "Massage", "spa", 1500, "60 min"],
      ["pedicure-service-in-chennai", "Zen Feet Ritual", "spa", 900, "50 min"],
      ["nail-extension-in-chennai", "Nail Extension", "spa", 1500, "75 min"],
      ["bridal-makeup-service-in-chennai", "Makeup", "bridal", 3000, "90 min"],
      ["pre-bridal-package-in-chennai", "Pre-Bridal Package", "bridal", 8000, "3+ visits"],
      ["pre-groom-package", "Pre-Groom Package", "bridal", 4000, "2+ visits"]
    ],
    outlets: [
      { key: "Mogappair", slug: "unisex-salon-mogappair-chennai", wa: "919384826660" },
      { key: "Avadi", slug: "unisex-salon-avadi-chennai", wa: "917094826660" }
    ],
    corrections: [
      [/Ivan Salon/g, "Zenzi", "Another salon's name (“Ivan Salon”) removed from the copied text"],
      [/ClarifyingRitual/g, "Clarifying Ritual", "Typo fixed: “ClarifyingRitual”"],
      [/\s+\?/g, "?", "Stray space before question marks"],
      [/Zenzi Hair Salon/g, "Zenzi Unisex Salon", "Brand name made consistent"],
      [/Hair Coloring/g, "Hair Colouring", "Spelling made consistent: “Hair Colouring”"]
    ]
  };

  const clean = s => (s || "").replace(/[​‌‍﻿]/g, "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
  const decode = s => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
  const titleCase = s => s.toLowerCase().replace(/(^|\s|-|&\s)([a-z])/g, (m, a, b) => a + b.toUpperCase());

  function blocks(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const sel = "h1,h2,h3,h4,h5,h6,p,li";
    const out = [];
    doc.body.querySelectorAll(sel).forEach(el => {
      if (el.querySelector(sel)) return;               /* keep the innermost element only */
      const t = clean(el.textContent);
      if (t) out.push({ tag: el.tagName.toLowerCase(), t });
    });
    const imgs = [...new Set([...doc.querySelectorAll("img")].map(i => i.getAttribute("data-src") || i.getAttribute("src") || "")
      .filter(u => /\/wp-content\/uploads\//.test(u) && /\.(png|jpe?g|webp)(\?|$)/i.test(u)
        && !/(leaf|price|shape|pattern|team-\d|sr-7|zenzi-unisex-salon|zenzi-salon\.webp|appoinment|logo|icon|breadcumb|popup)/i.test(u)))];
    return { doc, list: out, imgs };
  }

  function correct(text, page, fixes) {
    let t = text;
    CONFIG.corrections.forEach(([re, rep, why]) => {
      const n = (t.match(re) || []).length;
      if (n) { t = t.replace(re, rep); fixes.push({ page, why, n }); }
    });
    return t;
  }

  function normalise(pages, source, fetchedAt) {
    const by = Object.fromEntries(pages.map(p => [p.slug, p]));
    const fixes = [];
    const addFix = (page, why, n = 1) => fixes.push({ page, why, n });

    /* services */
    const services = CONFIG.services.map(([slug, name, group, price, dur]) => {
      const p = by[slug];
      const s = { slug, name, group, price, dur, intro: "", sections: [], imgs: [], link: p ? p.link : "", modified: p ? p.modified : "" };
      if (!p) return s;
      const { list, imgs } = blocks(p.content.rendered);
      let start = 0;
      list.forEach((b, i) => {
        if (/^\$\d/.test(b.t) || (b.tag === "li" && /^PRE BRIDAL PACKAGE$/i.test(b.t))) start = i + 1;
      });
      if (list.some(b => /^FACE VITAMIN$/i.test(b.t))) addFix(name, "Template leftover “FACE VITAMIN $12.00” removed from the sidebar");
      const rest = list.slice(start);
      if (rest[0] && /^h/.test(rest[0].tag)) rest.shift();          /* repeated page title */
      let cur = null;
      rest.forEach(b => {
        const t = correct(b.t, name, fixes);
        if (/^h/.test(b.tag)) { cur = { title: t, paras: [], items: [] }; s.sections.push(cur); }
        else if (b.tag === "li") { (cur || (cur = { title: "", paras: [], items: [] }, s.sections.push(cur), cur)).items.push(t); }
        else if (!s.intro && !cur) s.intro = t;
        else if (cur) cur.paras.push(t);
        else s.intro += " " + t;
      });
      if (!s.intro) {                                            /* first paragraph anywhere */
        const sec = s.sections.find(x => x.paras.length);
        if (sec) s.intro = sec.paras.shift();
      }
      s.sections = s.sections.filter(x => x.paras.length || x.items.length);
      s.imgs = imgs;
      return s;
    });

    /* home: about copy, reviews, photos */
    const home = { about: [], reviews: [], imgs: [] };
    if (by["unisex-salon-in-chennai"]) {
      const { list, imgs } = blocks(by["unisex-salon-in-chennai"].content.rendered);
      const take = re => { const i = list.findIndex(b => re.test(b.t)); return i >= 0 && list[i + 1] ? { title: list[i].t, text: correct(list[i + 1].t, "Home", fixes) } : null; };
      [take(/^Discover the Essence/i), take(/^Experienced & Skilled/i)].forEach(x => x && home.about.push(x));
      const f = list.findIndex(b => /Client.s Feedback/i.test(b.t));
      if (f >= 0) for (let i = f + 1; i < list.length - 1; i++) {
        if (list[i].tag === "p" && /^h/.test(list[i + 1].tag)) { home.reviews.push({ text: list[i].t, name: list[i + 1].t }); i++; }
      }
      home.imgs = imgs.filter(u => /Untitled-design|New-Project/i.test(u));
      if (list.some(b => /^Get relax any day/i.test(b.t))) addFix("Home", "Ungrammatical heading “Get relax any day at any place” rewritten");
    }

    /* outlets: contact page for address, phone and hours; each outlet page for its story */
    const contact = by["contact-us"] ? blocks(by["contact-us"].content.rendered).list : [];
    const info = {}; let key = null; let hours = "8:30 AM – 9:00 PM", days = "Monday – Sunday";
    contact.forEach((b, i) => {
      if (/^Zenzi Unisex Salon (Mogappair|Avadi)$/i.test(b.t) && b.tag === "h5") key = b.t.split(" ").pop();
      else if (/Ecozara/i.test(b.t) && b.tag === "h5") key = "Corporate";
      else if (key && /^Address:/i.test(b.t)) (info[key] = info[key] || {}).address = b.t.replace(/^Address:\s*/i, "");
      else if (key && /^Phone:/i.test(b.t)) (info[key] = info[key] || {}).phone = b.t.replace(/^Phone:\s*/i, "");
      if (/^Monday\s*-\s*Sunday$/i.test(b.t) && contact[i + 1]) { days = "Monday – Sunday"; hours = contact[i + 1].t.replace("-", "–"); }
    });
    const fmtPhone = p => { const d = (p || "").replace(/\D/g, "").replace(/^91/, ""); return d.length === 10 ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : p; };
    const outlets = CONFIG.outlets.map(o => {
      const p = by[o.slug]; const b = p ? blocks(p.content.rendered) : { list: [], imgs: [] };
      const nb = b.list.findIndex(x => /Neighbou?rhood Salon/i.test(x.t));
      const firstP = (nb >= 0 && b.list[nb + 1] && b.list[nb + 1].tag === "p") ? b.list[nb + 1] : b.list.find(x => x.tag === "p");
      const fr = b.list.find(x => /Licensed Franch/i.test(x.t));
      const park = b.list.find(x => /^h/.test(x.tag) && x.t.length < 60 && /Parking/i.test(x.t));
      const why = b.list.findIndex(x => /Professional Hairdresser/i.test(x.t));
      return {
        key: o.key, slug: o.slug, wa: o.wa, link: p ? p.link : "",
        name: "Zenzi " + o.key,
        address: info[o.key] ? info[o.key].address : "",
        phone: fmtPhone(info[o.key] && info[o.key].phone),
        tel: "+" + o.wa,
        intro: firstP ? correct(firstP.t, o.key, fixes) : "",
        more: why >= 0 && b.list[why + 1] ? correct(b.list[why + 1].t, o.key, fixes) : "",
        franchisee: fr ? fr.t.split(/[–-]/).slice(1).join("-").trim() : "",
        parking: park ? park.t.replace(/available/i, "available").replace(/^Bike and car Parking/i, "Bike and car parking") : "",
        imgs: b.imgs, days, hours
      };
    });
    if (by[CONFIG.outlets[0].slug] && by[CONFIG.outlets[1].slug] && /second chapter/i.test(by[CONFIG.outlets[0].slug].content.rendered) && /second chapter/i.test(by[CONFIG.outlets[1].slug].content.rendered)) addFix("Outlets", "Both outlet pages opened with the same “second chapter” line; each outlet now leads with its own text");
    const corporate = info.Corporate ? { address: info.Corporate.address, phone: fmtPhone(info.Corporate.phone) } : null;

    /* about and franchise */
    const about = { lead: "", idea: "", demoTeam: 0 };
    if (by.about) {
      const { list } = blocks(by.about.content.rendered);
      const i = list.findIndex(b => /^Attain Your Style Peak/i.test(b.t));
      if (i >= 0) about.lead = correct((list.slice(i + 1, i + 4).filter(b => b.tag === "p").sort((a, b) => b.t.length - a.t.length)[0] || {}).t || "", "About", fixes);
      const j = list.findIndex(b => b.t === "Idea");
      if (j >= 0 && list[j + 1]) about.idea = correct(list[j + 1].t, "About", fixes);
      about.demoTeam = list.filter(b => /^(Lenda|Emely|Arika|Lola|Rose) /i.test(b.t)).length;
      if (about.demoTeam) addFix("About", `Theme demo team (${about.demoTeam} invented people, e.g. “Lenda Murray, Founder & CEO”) removed`, about.demoTeam);
    }
    const franchise = { intro: "", contact: "" };
    if (by.franchise) {
      const { list } = blocks(by.franchise.content.rendered);
      const f = list.find(b => b.tag === "p" && b.t.length > 80);
      franchise.intro = f ? correct(f.t, "Franchise", fixes) : "";
      const c = list.find(b => /^Contact:/i.test(b.t));
      franchise.contact = c ? c.t.replace(/^Contact:\s*/i, "") : "";
    }

    /* gallery: photos grouped by the hashtag that precedes them */
    const gallery = { tags: [], items: [] };
    if (by.gallery) {
      const doc = new DOMParser().parseFromString(by.gallery.content.rendered, "text/html");
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let tag = "#ZenziSalon"; const seen = new Set(); const allTags = new Set();
      const norm = t => "#Zenzi" + t.slice(6).replace(/^hair/i, "Hair").replace(/^spa/i, "Spa").replace(/^skincare/i, "Skincare").replace(/series$/i, "Series");
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (n.nodeType === 3) { const m = n.nodeValue.match(/#Zenzi\w+/); if (m) { tag = norm(m[0]); allTags.add(tag); } }
        else if (n.tagName === "IMG") {
          const u = n.getAttribute("data-src") || n.getAttribute("src");
          if (u && /uploads/.test(u) && !seen.has(tag + u)) { seen.add(tag + u); gallery.items.push({ src: u, tag }); }
        }
      }
      const used = new Set(gallery.items.map(i => i.tag));
      gallery.tags = [...used];
      const empty = [...allTags].filter(t => !used.has(t));
      if (empty.length) addFix("Gallery", `Empty gallery tabs hidden (${empty.join(", ")})`, empty.length);
      const unnamed = gallery.items.filter(i => /Untitled-design/i.test(i.src)).length;
      if (unnamed) addFix("Gallery", `${unnamed} photos named “Untitled design” given descriptive alt text`, unnamed);
    }

    const latest = pages.map(p => p.modified).sort().pop();
    return { source, fetchedAt, latest, config: CONFIG, services, home, outlets, corporate, about, franchise, gallery, fixes };
  }

  async function fetchLive() {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(API, { signal: ctl.signal, credentials: "omit" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const pages = (await r.json()).map(p => ({ slug: p.slug, title: decode(p.title.rendered), content: { rendered: p.content.rendered }, modified: p.modified, link: p.link }));
      try { sessionStorage.setItem(CACHE, JSON.stringify({ at: new Date().toISOString(), pages })); } catch (e) {}
      return { pages, at: new Date().toISOString() };
    } finally { clearTimeout(tm); }
  }

  window.ZenziData = {
    config: CONFIG,
    async load() {
      try {
        const c = JSON.parse(sessionStorage.getItem(CACHE) || "null");
        if (c && c.pages) return normalise(c.pages, "live", c.at);
      } catch (e) {}
      try { const l = await fetchLive(); return normalise(l.pages, "live", l.at); }
      catch (e) {
        const s = window.ZENZI_SNAPSHOT || await new Promise(res => {
          const sc = document.createElement("script"); sc.src = "data/snapshot.js";
          sc.onload = () => res(window.ZENZI_SNAPSHOT); sc.onerror = () => res(null); document.head.appendChild(sc);
        });
        if (s) return normalise(s.pages, "snapshot", s.fetchedAt);
        throw e;
      }
    }
  };
})();
