import {
  sample,
  assess,
  compare,
  prioritize,
  resolve,
  brief,
  limits,
} from './model.mjs';
const el = (id) => document.getElementById(id);
const money = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
const growth = (n) => (n > 0 ? '+' : '') + n + '%';
const colors = ['#a3edbe', '#ff9563', '#466467'];
const marks = [
  ['#ff976b', 'M3 3h19l-5 5H3zm0 7h13l-5 5H3zm0 7h7l-5 5H3z'],
  ['#bfb8ff', 'M2 21V3h5l10 10V3h5v18h-5L7 11v10z'],
  [
    '#ffda77',
    'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M9 12a3 6 35 1 1 6 0 3 6 35 1 1-6 0',
  ],
  ['#b4e4ac', 'M3 4h8v16H3zm10 2 8-3v15l-8 3z'],
  ['#ffb4cc', 'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z'],
  ['#9bd7f3', 'M1 5h6l7 7-7 7H1l7-7zm9 0h6l7 7-7 7h-6l7-7z'],
  ['#dcd4f9', 'M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z'],
  ['#b5e6d4', 'M1 20 12 2l11 18h-7l-4-7-4 7z'],
];
const logo = (i) =>
  `<span class="logo" style="background:${marks[i][0]}"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#173338" fill-rule="evenodd" d="${marks[i][1]}"/></svg></span>`;
const chip = (lane) => `<span class="chip ${lane}">${lane}</span>`;
let accounts = [...sample],
  selected = 0,
  filter = 'All';
const visible = () =>
  prioritize(accounts).filter(
    (a) => filter === 'All' || assess(a).lane === filter,
  );
function draw() {
  const a = accounts[selected],
    d = assess(a);
  const lanes = ['All', 'Recover', 'Expand', 'Monitor'];
  const groups = lanes.map((l) =>
    accounts.filter((r) => l === 'All' || assess(r).lane === l),
  );
  const total = (rows) => money(rows.reduce((n, r) => n + r.arr, 0));
  const metric = (label, rows, desc) =>
    `<div><small>${label}</small><strong>${total(rows)}<span>${desc}</span></strong></div>`;
  el('totals').innerHTML =
    metric('Portfolio ARR', accounts, `${accounts.length} accounts`) +
    metric(
      'ARR in recovery',
      groups[1],
      `${accounts.reduce((s, r) => s + r.stuck, 0)} stuck invites`,
    ) +
    metric('ARR in expansion', groups[2], `${groups[2].length} eligible`);
  const { paused } = compare(accounts);
  el('compare').textContent = paused.length
    ? `${total(paused)} in ARR held back from sales outreach · Compare rules →`
    : 'No expansion candidates on hold · Compare rules →';
  el('filters').innerHTML = lanes
    .map(
      (l, i) =>
        `<button data-filter="${l}" ${groups[i].length ? '' : 'disabled'} aria-pressed="${filter === l}">${l} · ${groups[i].length}</button>`,
    )
    .join('');
  el('list').innerHTML = visible()
    .map(
      (r) =>
        `<button class="row" data-id="${r.id}" aria-pressed="${r.id === selected}"><span class="company">${logo(r.id)}<span>${r.name}<small>${r.industry}</small></span></span>${chip(assess(r).lane)}<span>${money(r.arr)}</span></button>`,
    )
    .join('');
  el('identity').innerHTML =
    `${logo(a.id)}<div><h2>${a.name}</h2><small>${a.industry} · ${money(a.arr)} ARR</small></div>${chip(d.lane)}`;
  el('seatCount').innerHTML =
    `<strong>${a.active}</strong> / ${a.seats} active seats`;
  el('util').textContent = `${+d.usage.toFixed(1)}% adoption`;
  el('meter').innerHTML = Array.from(
    { length: a.seats },
    (_, i) =>
      `<b style="background:${colors[i < a.active ? 0 : i < a.active + a.stuck ? 1 : 2]}"></b>`,
  ).join('');
  el('legend').innerHTML = [
    a.active + ' active',
    a.stuck + ' stuck',
    d.unused + ' unused',
  ]
    .map((t, i) => `<span><i style="background:${colors[i]}"></i>${t}</span>`)
    .join('');
  const reason = a.stuck
    ? `${a.stuck} invited ${a.stuck === 1 ? 'user has' : 'users have'} an open access issue. ${d.ready ? 'Usage and growth qualify for expansion, but access comes first.' : 'Resolve access issues before reviewing capacity.'}`
    : d.ready
      ? `Adoption meets ${limits.usage}% and growth meets ${limits.growth}%. No open invite issues. Check future seat needs with the buyer.`
      : `${d.usage < limits.usage ? 'Adoption is below ' + limits.usage + '%.' : 'Adoption is high.'} Growth is ${growth(a.growth)} over 30 days. Expansion needs both ${limits.usage}% adoption and ${limits.growth}% growth.`;
  el('decision').innerHTML =
    `<div class="eyebrow">NEXT MOVE &nbsp; / &nbsp; ${d.owner.toUpperCase()}</div><h3>${d.action}</h3><p>${reason}</p>`;
  for (const key of ['active', 'stuck', 'growth']) {
    const input = el(key);
    if (key !== 'growth')
      input.max = a.seats - (key === 'active' ? a.stuck : a.active);
    input.value = a[key];
    el(key + 'Out').textContent = key === 'growth' ? growth(a[key]) : a[key];
  }
  el('resolve').disabled = !a.stuck;
  el('resolve').textContent = a.stuck
    ? `Activate ${a.stuck} stuck ${a.stuck === 1 ? 'seat' : 'seats'} →`
    : 'No stuck invites';
  el('tip').textContent = a.stuck
    ? 'Simulate successful onboarding. Watch the owner and queue change.'
    : 'Adjust the sliders to see when the recommendation changes.';
}
function edit(row) {
  accounts[selected] = row;
  if (filter !== 'All' && assess(row).lane !== filter) filter = 'All';
  draw();
}
el('controls').oninput = (e) =>
  edit({ ...accounts[selected], [e.target.id]: Number(e.target.value) });
el('resolve').onclick = () => edit(resolve(accounts[selected]));
el('restore').onclick = () => edit(sample[selected]);
el('reset').onclick = () => {
  accounts = [...sample];
  selected = 0;
  filter = 'All';
  draw();
};
el('filters').onclick = (e) => {
  const name = e.target.dataset.filter;
  if (!name) return;
  filter = name;
  selected = visible()[0].id;
  draw();
  el('list').scrollTop = 0;
  el('filters')
    .querySelector('[aria-pressed=true]')
    .focus({ preventScroll: true });
};
el('list').onclick = (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  selected = Number(button.dataset.id);
  draw();
  el('list')
    .querySelector('[aria-pressed=true]')
    .focus({ preventScroll: true });
  if (matchMedia('(max-width: 960px)').matches)
    el('detail').scrollIntoView({ block: 'start' });
};
function modal(title, body) {
  el('title').textContent = title;
  el('content').innerHTML = body;
  el('dialog').showModal();
}
el('help').onclick = () =>
  modal(
    'How Signal Desk works',
    `<p>Eight fictional software customers. Choose who to contact first using three signals, not just contract size.</p><ol><li><b>Recover:</b> any pending invite with a reported access problem goes to Support first.</li><li><b>Expand:</b> otherwise, Sales gets accounts with at least ${limits.usage}% of seats active and ${limits.growth}% active-user growth over 30 days.</li><li><b>Monitor:</b> Customer Success follows adoption for the rest.</li></ol><p>Within each play, higher annual recurring revenue (ARR) comes first. The totals show <b>existing</b> ARR grouped by play, not forecast sales or losses.</p><p>Each bar is one seat. Active, stuck and unused seats cannot overlap. Growth is an independent scenario input. Changes stay in your tab until reset or reload.</p><p>Try Forma Studio: activate the six stuck seats, then lower growth to 4%. Watch the next move change twice.</p>`,
  );
el('brief').onclick = () => {
  const a = accounts[selected];
  modal(
    'Handoff · ' + a.name,
    '<p id="note"></p><button class="outline" id="copy">Copy brief</button>',
  );
  el('note').textContent = brief(a);
  el('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(brief(a));
      el('copy').textContent = 'Copied ✓';
    } catch {
      el('copy').textContent = 'Select the text above to copy';
    }
  };
};
el('export').onclick = () => {
  const rows = visible().map((a) => [
    a.name,
    a.arr,
    a.seats,
    a.active,
    a.stuck,
    a.growth,
    assess(a).lane,
    assess(a).owner,
  ]);
  const csv = [
    'Fictional account,ARR USD,Seats,Active,Stuck,Growth pct,Play,Owner',
    ...rows.map((r) => r.join(',')),
  ].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'signal-desk-demo.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
draw();

el('compare').onclick = () => {
  const { candidates, paused, eligible } = compare(accounts);
  modal(
    'Which accounts should Sales call?',
    `<p><b>Usage and growth alone</b> would send ${candidates.length} of ${accounts.length} accounts to Sales.</p><p><b>Adding onboarding evidence</b> sends ${eligible} to Sales. ${paused.length ? 'Support goes first for:' : 'No expansion candidates have open access issues.'}</p>${paused.map((a) => `<p><b>${a.name} · ${money(a.arr)} ARR</b><br>${a.active}/${a.seats} active · ${growth(a.growth)} growth · ${a.stuck} stuck</p>`).join('')}<p>These are existing annual contracts, not new revenue. The rule changes who contacts the customer first. It does not predict whether they will buy.</p>`,
  );
};
