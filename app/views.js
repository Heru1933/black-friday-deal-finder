// DealSleuth page HTML. Every value from the data is escaped before it goes
// into the page. Views: the deal list (with filters), one deal, and not-found.

import { percentOff, saving, summaryStats } from "./filters.js";
import { CHECKED_LABEL, CATEGORIES, STORES } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
const verdictClass = (v) => "verdict-" + v.toLowerCase().replace(/ /g, "-");

export function statsStrip(deals) {
  const s = summaryStats(deals);
  return `<section class="strip" aria-label="Sale summary">
  <div><strong>${s.total}</strong><span>checked deals</span></div>
  <div><strong>${s.newLows}</strong><span>new lows</span></div>
  <div><strong>${s.stores}</strong><span>stores</span></div>
  <div><strong>${s.categories}</strong><span>categories</span></div>
  <div><strong>${usd(Math.round(s.totalSaved))}</strong><span>total savings</span></div>
  <div><strong>${usd(s.biggest.price)}</strong><span>biggest saving: ${usd(saving(s.biggest))} off ${escape(s.biggest.title)}</span></div>
</section>`;
}

export function filterBar(state) {
  const catOptions = ["All", ...CATEGORIES]
    .map((c) => `<option value="${escape(c)}"${state.category === c ? " selected" : ""}>${escape(c)}</option>`)
    .join("");
  const storeOptions = ["All", ...STORES]
    .map((s) => `<option value="${escape(s)}"${state.store === s ? " selected" : ""}>${escape(s)}</option>`)
    .join("");
  const verdictOptions = ["All", "NEW LOW", "STRONG DEAL", "ROUTINE SALE", "INFLATED"]
    .map((v) => `<option value="${escape(v)}"${state.verdict === v ? " selected" : ""}>${escape(v)}</option>`)
    .join("");
  const offOptions = [0, 20, 30, 40, 50]
    .map((n) => `<option value="${n}"${state.minOff === n ? " selected" : ""}>${n === 0 ? "Any discount" : n + "% off or more"}</option>`)
    .join("");
  const sortOptions = [
    ["verdict", "Best verdict first"],
    ["discount", "Biggest discount"],
    ["saving", "Biggest saving ($)"],
    ["price", "Lowest price"],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`)
    .join("");
  return `<section class="filters" aria-label="Find deals">
  <label class="search">Search
    <input id="q" type="search" placeholder="Try “AirPods”, “OLED”, “Dyson”…" value="${escape(state.query)}" autocomplete="off">
  </label>
  <label>Category <select id="f-cat">${catOptions}</select></label>
  <label>Store <select id="f-store">${storeOptions}</select></label>
  <label>Discount <select id="f-off">${offOptions}</select></label>
  <label>Verdict <select id="f-verdict">${verdictOptions}</select></label>
  <label>Sort by <select id="f-sort">${sortOptions}</select></label>
  <button id="f-reset" type="button">Clear filters</button>
</section>`;
}

export function dealCard(d) {
  return `<li class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <p class="card-blurb">${escape(d.blurb)}</p>
  <p class="card-meta"><span class="store">${escape(d.store)}</span> · <span>${escape(d.category)}</span></p>
  <p class="card-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="card-save">You save ${usd(saving(d))}</p>
  <p><span class="verdict ${verdictClass(d.verdict)}" title="${escape(d.evidence)}">✓ ${escape(d.verdict)}</span>
  <span class="checked">Checked ${day(d.checked)}</span></p>
</li>`;
}

export function dealRows(shown) {
  if (shown.length === 0) {
    return `<li class="empty">No deal matches those filters. Try clearing a filter or searching a different word.</li>`;
  }
  return shown.map(dealCard).join("");
}

export function listPage(deals, shown, state) {
  return `${statsStrip(deals)}
<h1>Black Friday 2026, checked deal by deal</h1>
<p class="lede">Every price below was read at the store — or in a deals source that names the store — on ${escape(CHECKED_LABEL)}. Each deal carries a verdict: is it really a deal, and on what evidence? Prices move all day on Black Friday, so check the price at checkout before you buy.</p>
${filterBar(state)}
<p class="count" id="count" aria-live="polite">Showing ${shown.length} of ${deals.length} deals</p>
<ul class="deals">${dealRows(shown)}</ul>
<section class="method">
<h2>How the verdicts work</h2>
<ul>
<li><span class="verdict verdict-new-low">✓ NEW LOW</span> — the lowest price tracked for this item, ever or this year.</li>
<li><span class="verdict verdict-strong-deal">✓ STRONG DEAL</span> — a genuine big cut on a current model, with no better price seen this week.</li>
<li><span class="verdict verdict-routine-sale">✓ ROUTINE SALE</span> — a normal seasonal cut, the same discount this item carries in most big sales.</li>
<li><span class="verdict verdict-inflated">✓ INFLATED</span> — the discount looks big, but the same item is cheaper somewhere else right now.</li>
</ul>
<p>Sale ends Cyber Monday, 30 November 2026. Prices are in US dollars and were checked ${escape(CHECKED_LABEL)}.</p>
</section>`;
}

export function dealPage(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
<h1>${escape(d.title)}</h1>
<p class="detail-blurb">${escape(d.blurb)}</p>
<p><span class="verdict ${verdictClass(d.verdict)}">✓ ${escape(d.verdict)}</span></p>
<p class="evidence"><strong>Why this verdict:</strong> ${escape(d.evidence)}</p>
<dl>
<dt>Store</dt><dd>${escape(d.store)}</dd>
<dt>Category</dt><dd>${escape(d.category)}</dd>
<dt>Sale price</dt><dd><strong>${usd(d.price)}</strong></dd>
<dt>Usual price</dt><dd><s>${usd(d.was)}</s></dd>
<dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saving(d))}</dd>
<dt>Price checked</dt><dd>${day(d.checked)}</dd>
<dt>Where it was read</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">Find it at ${escape(d.store)} &rarr;</a></p>
<p class="fineprint">Link goes to the store's own page for this product. Prices can change or sell out — confirm at checkout.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all 44 deals</a>.</p>`;
}
