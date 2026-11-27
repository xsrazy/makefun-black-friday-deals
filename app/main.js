// DealScope app: hash routing, search, filters and sorting. All data is local
// (data.js); nothing is fetched over the network.
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CHECKED_LABEL } from './data.js';
import { listPage, detailPage, dealRows, notFoundPage, percentOff, saved, usd } from './views.js';

const app = document.getElementById('app');

const counts = (() => {
  const byCategory = new Map();
  const byStore = new Map();
  let maxOff = 0;
  let totalSaved = 0;
  for (const d of deals) {
    byCategory.set(d.category, (byCategory.get(d.category) ?? 0) + 1);
    byStore.set(d.store, (byStore.get(d.store) ?? 0) + 1);
    maxOff = Math.max(maxOff, percentOff(d));
    totalSaved += saved(d);
  }
  const byCount = (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]);
  return {
    total: deals.length,
    categories: [...byCategory.entries()].sort(byCount),
    stores: [...byStore.entries()].sort(byCount),
    maxOff,
    totalSaved,
    checkedLabel: CHECKED_LABEL,
  };
})();

const state = { query: '', category: '', store: '', minOff: '0', sort: 'off' };

const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2 };

export function applyFilters() {
  const q = state.query.trim().toLowerCase();
  const min = Number(state.minOff);
  let list = deals.filter(
    (d) =>
      (state.category === '' || d.category === state.category) &&
      (state.store === '' || d.store === state.store) &&
      percentOff(d) >= min &&
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'new-low': (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || percentOff(b) - percentOff(a),
  }[state.sort];
  return list.sort(by);
}

function renderList() {
  const list = applyFilters();
  app.innerHTML = listPage(list, state, counts);
  document.title = 'DealScope — Real Black Friday Deals, Checked Today';
  const search = document.getElementById('search');
  const results = document.getElementById('results');
  const countLine = document.querySelector('.result-count');
  const refresh = () => {
    const shown = applyFilters();
    results.innerHTML = dealRows(shown, state.query);
    countLine.innerHTML = `Showing <strong>${shown.length}</strong> of ${counts.total} deals`;
  };
  search.addEventListener('input', () => {
    state.query = search.value;
    refresh();
  });
  for (const [id, key] of [['category', 'category'], ['store', 'store'], ['minOff', 'minOff'], ['sort', 'sort']]) {
    document.getElementById(id).addEventListener('change', (event) => {
      state[key] = event.target.value;
      refresh();
    });
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | DealScope`;
    app.innerHTML = found ? detailPage(found) : notFoundPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
