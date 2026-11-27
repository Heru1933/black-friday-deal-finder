// DealSleuth: the deal finder shell. Hash routes:
//   #/            the list, with live search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters } from "./filters.js";
import { listPage, dealPage, missingPage, dealRows } from "./views.js";

const app = document.getElementById("app");
const state = { query: "", category: "All", store: "All", minOff: 0, verdict: "All", sort: "verdict" };

function readStateFromHash() {
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  if (params.has("q")) state.query = params.get("q") || "";
  if (params.has("cat")) state.category = params.get("cat") || "All";
  if (params.has("store")) state.store = params.get("store") || "All";
  if (params.has("off")) state.minOff = Number(params.get("off")) || 0;
  if (params.has("verdict")) state.verdict = params.get("verdict") || "All";
  if (params.has("sort")) state.sort = params.get("sort") || "verdict";
}

function writeStateToHash() {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minOff) params.set("off", String(state.minOff));
  if (state.verdict !== "All") params.set("verdict", state.verdict);
  if (state.sort !== "verdict") params.set("sort", state.sort);
  const query = params.toString();
  const next = "#/" + (query ? "?" + query : "");
  if (location.hash !== next) history.replaceState(null, "", next);
}

function rerenderList() {
  const shown = applyFilters(deals, state);
  const list = app.querySelector(".deals");
  const count = app.querySelector("#count");
  if (list) list.innerHTML = dealRows(shown);
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function bindFilters() {
  const q = document.getElementById("q");
  const cat = document.getElementById("f-cat");
  const store = document.getElementById("f-store");
  const off = document.getElementById("f-off");
  const verdict = document.getElementById("f-verdict");
  const sort = document.getElementById("f-sort");
  const reset = document.getElementById("f-reset");
  if (q) {
    q.addEventListener("input", () => {
      state.query = q.value;
      writeStateToHash();
      rerenderList();
    });
  }
  const wire = (el, key, parse) => {
    if (!el) return;
    el.addEventListener("change", () => {
      state[key] = parse ? parse(el.value) : el.value;
      writeStateToHash();
      render();
    });
  };
  wire(cat, "category");
  wire(store, "store");
  wire(off, "minOff", Number);
  wire(verdict, "verdict");
  wire(sort, "sort");
  if (reset) {
    reset.addEventListener("click", () => {
      state.query = "";
      state.category = "All";
      state.store = "All";
      state.minOff = 0;
      state.verdict = "All";
      state.sort = "verdict";
      render();
    });
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealSleuth`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    readStateFromHash();
    document.title = "DealSleuth — Black Friday 2026 deals, checked";
    const shown = applyFilters(deals, state);
    app.innerHTML = listPage(deals, shown, state);
    bindFilters();
    const q = document.getElementById("q");
    if (q) {
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
