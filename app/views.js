// HTML builders for DealScope. Every value from the data is escaped before it
// reaches the page, so a deal title can never break the markup.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

export const checkTime = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }) + ' WIB';

export const VERDICTS = {
  'new-low': { label: 'NEW LOW', hint: 'Lowest price ever tracked' },
  strong: { label: 'STRONG PRICE', hint: 'Genuinely good price' },
  routine: { label: 'ROUTINE SALE', hint: 'A real discount, nothing special' },
};

const verdictBadge = (d) =>
  `<span class="verdict verdict-${d.verdict}" title="${escape(VERDICTS[d.verdict].hint)}">${VERDICTS[d.verdict].label}</span>`;

const priceBlock = (d) => `
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s></p>
  <p class="off">${percentOff(d)}% off &middot; save ${usd(saved(d))}</p>`;

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="category">${escape(d.category)}</span>
  </div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  ${verdictBadge(d)}
  ${priceBlock(d)}
  <p class="checked">Checked ${checkTime(d.checked)}</p>
  <p class="source">Read in: ${escape(d.source)}</p>
  <a class="cta" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a>
</article>`;
}

export function dealRows(list, query) {
  if (list.length === 0) {
    return `<p class="empty">No deal matches${query ? ` “${escape(query)}”` : ''}. Try a different search or clear a filter.</p>`;
  }
  return `<div class="grid">${list.map(dealCard).join('')}</div>`;
}

export function listPage(list, state, counts) {
  const { query, category, store, minOff, sort } = state;
  const cats = counts.categories;
  const stores = counts.stores;
  const option = (value, current, label) =>
    `<option value="${escape(value)}"${value === current ? ' selected' : ''}>${escape(label)}</option>`;
  return `
  <section class="hero">
    <p class="kicker">Black Friday &amp; Cyber Monday &middot; 27&ndash;30 Nov 2026</p>
    <h1>DealScope</h1>
    <p class="tagline">Real Black Friday deals, checked by hand today. Every price was read at the store or in a roundup that names the store, and every deal carries an honest verdict: a true low, a strong price, or just a routine sale.</p>
    <p class="stats"><strong>${counts.total} deals</strong> &middot; <strong>${stores.length} stores</strong> &middot; up to <strong>${counts.maxOff}% off</strong> &middot; total savings <strong>${usd(counts.totalSaved)}</strong></p>
    <p class="checked-note">All prices checked ${escape(counts.checkedLabel)}. Prices can change or sell out; the store page is the final word.</p>
  </section>
  <section class="controls" aria-label="Find a deal">
    <label class="search-label">Search
      <input id="search" type="search" placeholder="Try “AirPods”, “LEGO”, “vacuum”&hellip;" value="${escape(query)}" autocomplete="off">
    </label>
    <label>Category
      <select id="category">
        ${option('', category, 'All categories')}
        ${cats.map(([c, n]) => option(c, category, `${c} (${n})`)).join('')}
      </select>
    </label>
    <label>Store
      <select id="store">
        ${option('', store, 'All stores')}
        ${stores.map(([s, n]) => option(s, store, `${s} (${n})`)).join('')}
      </select>
    </label>
    <label>Discount
      <select id="minOff">
        ${option('0', minOff, 'Any discount')}
        ${option('20', minOff, '20% off or more')}
        ${option('40', minOff, '40% off or more')}
        ${option('50', minOff, '50% off or more')}
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        ${option('off', sort, 'Biggest discount')}
        ${option('saved', sort, 'Biggest saving ($)')}
        ${option('price-asc', sort, 'Lowest price')}
        ${option('price-desc', sort, 'Highest price')}
        ${option('new-low', sort, 'New lows first')}
      </select>
    </label>
  </section>
  <p class="result-count" role="status">Showing <strong>${list.length}</strong> of ${counts.total} deals</p>
  <section id="results" aria-live="polite">${dealRows(list, query)}</section>`;
}

export function detailPage(d) {
  return `
  <p class="back"><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <div class="card-top">
      <span class="store">${escape(d.store)}</span>
      <span class="category">${escape(d.category)}</span>
    </div>
    <h1>${escape(d.title)}</h1>
    ${verdictBadge(d)}
    ${priceBlock(d)}
    <dl>
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd>${usd(d.price)}</dd>
      <dt>Usual price</dt><dd>${usd(d.was)}</dd>
      <dt>Discount</dt><dd>${percentOff(d)}% off, saving ${usd(saved(d))}</dd>
      <dt>Price checked</dt><dd>${checkTime(d.checked)}</dd>
      <dt>Read in</dt><dd>${escape(d.source)}</dd>
      <dt>Is it really a deal?</dt><dd><strong>${VERDICTS[d.verdict].label}</strong> &mdash; ${escape(d.evidence)}</dd>
    </dl>
    <p><a class="cta cta-big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
    <p class="fineprint">Price checked by hand on 27 Nov 2026. Stores can change prices or sell out; the store page is the final word.</p>
  </article>`;
}

export function notFoundPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
