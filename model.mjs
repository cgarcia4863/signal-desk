// All records are fictional. The three seat states are mutually exclusive.
export const sample = [
  ['Forma Studio', 'Design', 100, 92, 6, 12, 48000],
  ['Northline', 'Logistics', 80, 75, 0, 18, 38400],
  ['Orbital', 'Software', 60, 37, 7, 3, 21600],
  ['Fieldnote', 'Publishing', 50, 35, 0, 5, 18000],
  ['Palma Labs', 'Research', 40, 38, 0, 9, 14400],
  ['Relay Works', 'Operations', 30, 28, 0, 1, 10800],
  ['Mosaic', 'Education', 25, 11, 0, -2, 9000],
  ['Cairn', 'Travel', 20, 16, 2, 6, 7200],
].map(([name, industry, seats, active, stuck, growth, arr], id) =>
  Object.freeze({ id, name, industry, seats, active, stuck, growth, arr }),
);

export const limits = { usage: 90, growth: 5 };
export function assess(a) {
  const { seats, active, stuck, growth, arr } = a;
  if (
    ![seats, active, stuck, growth, arr].every(Number.isSafeInteger) ||
    seats < 1 ||
    active < 0 ||
    stuck < 0 ||
    active + stuck > seats ||
    arr < 0
  )
    throw new RangeError('Check seat, revenue and growth data');
  const usage = (100 * active) / seats;
  const ready = usage >= limits.usage && growth >= limits.growth;
  const lane = stuck > 0 ? 'Recover' : ready ? 'Expand' : 'Monitor';
  const owner = {
    Recover: 'Support',
    Expand: 'Sales',
    Monitor: 'Customer Success',
  }[lane];
  const action = {
    Recover: ready
      ? 'Fix onboarding before pitching more seats.'
      : 'Help invited users get started.',
    Expand: 'Ask about the next team rollout.',
    Monitor:
      usage < limits.usage
        ? 'Focus on adoption, not more seats.'
        : 'Check whether demand is growing.',
  }[lane];
  return { usage, ready, lane, owner, action, unused: seats - active - stuck };
}

export function prioritize(accounts) {
  const order = ['Recover', 'Expand', 'Monitor'];
  return [...accounts].sort(
    (a, b) =>
      order.indexOf(assess(a).lane) - order.indexOf(assess(b).lane) ||
      b.arr - a.arr ||
      a.id - b.id,
  );
}

export function resolve(a) {
  assess(a);
  return { ...a, active: a.active + a.stuck, stuck: 0 };
}

export function brief(a) {
  const d = assess(a);
  return `${a.name} · ${d.owner} · ${d.lane}\n${a.active}/${a.seats} active seats, ${a.stuck} invited users with open access issues, ${a.growth > 0 ? '+' : ''}${a.growth}% active-user growth over 30 days.\n${d.action} ${d.lane === 'Recover' ? 'Confirm successful access with the customer before handing off.' : d.lane === 'Expand' ? 'Confirm hiring plans before proposing a change.' : 'Review adoption again in two weeks.'}\nSignal Desk · fictional scenario`;
}

// Counterfactual: which accounts would a usage-and-growth sales model pitch too early?
export function compare(accounts) {
  const candidates = accounts.filter((a) => assess(a).ready);
  const paused = candidates.filter((a) => a.stuck > 0);
  return { candidates, paused, eligible: candidates.length - paused.length };
}
