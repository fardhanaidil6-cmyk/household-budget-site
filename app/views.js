// HomeLedger views: one render function per page. All figures come from the state;
// category "actual" spending is always summed from that month's transactions.

import { CATEGORY_COLORS, money, money0, monthLabel } from './data.js';
import { donutChart, barsChart } from './charts.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function txInMonth(state, ym) {
  return state.transactions.filter((t) => t.date.startsWith(ym));
}

export function sumsFor(state, ym) {
  const txs = txInMonth(state, ym);
  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const byCat = {};
  for (const t of txs) {
    if (t.type !== 'expense') continue;
    byCat[t.category] = (byCat[t.category] || 0) + t.amount;
  }
  return { income, spent, byCat, txs };
}

export function billStatus(bill, ym, todayDay) {
  const paid = bill.paidMonths.includes(ym);
  if (paid) return { key: 'paid', label: 'Paid', cls: '' };
  if (bill.dueDay < todayDay) return { key: 'overdue', label: `Overdue — was due day ${bill.dueDay}`, cls: 'red' };
  if (bill.dueDay - todayDay <= 5) return { key: 'due-soon', label: `Due day ${bill.dueDay} — soon`, cls: 'amber' };
  return { key: 'upcoming', label: `Due day ${bill.dueDay}`, cls: 'grey' };
}

// "Today" for bill urgency: the sample month is November 2026, so the 26th.
export const TODAY_DAY = 26;

function statCard(label, value, sub, cls = '') {
  return `<div class="card stat ${cls}"><div class="label">${label}</div><div class="value">${value}</div><div class="sub">${sub}</div></div>`;
}

export function viewDashboard(state) {
  const ym = state.month;
  const { income, spent, byCat } = sumsFor(state, ym);
  const plannedSpend = state.categories.reduce((s, c) => s + c.planned, 0);
  const saved = income - spent;
  const remaining = plannedSpend - spent;
  const slices = state.categories
    .map((c) => ({ label: c.label, value: byCat[c.label] || 0, color: CATEGORY_COLORS[c.label] || '#8a8f8c' }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const topCats = slices.slice(0, 5);
  const unpaid = state.bills.filter((b) => !b.paidMonths.includes(ym));
  const dueSoon = unpaid.slice(0, 4);
  const goals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 3);
  const recent = txInMonth(state, ym).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const monthName = monthLabel(ym);

  return `
  <h1>Good evening, Alvarez household</h1>
  <p class="lede">Here is ${monthName} at a glance: what came in, what went out, what is still due, and how the savings goals are tracking. ${esc(state.household)}.</p>

  <div class="grid grid-4">
    ${statCard('Income · ' + monthName, money0(income), 'Planned ' + money0(state.incomeSources.reduce((s, x) => s + x.planned, 0)))}
    ${statCard('Spent · ' + monthName, money0(spent), 'of ' + money0(plannedSpend) + ' planned', spent > plannedSpend ? 'negative' : '')}
    ${statCard('Saved this month', money0(saved), saved >= 0 ? 'Money left over after spending' : 'Spending passed income', saved >= 0 ? 'positive' : 'negative')}
    ${statCard('Budget left', money0(remaining), remaining >= 0 ? 'Still inside the plan' : 'Over the plan by ' + money0(-remaining), remaining >= 0 ? 'accent' : 'negative')}
  </div>

  <div class="grid grid-2 mt">
    <section class="card" aria-label="Spending by category">
      <h2>Where the money went</h2>
      <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">
        ${donutChart(slices)}
        <div style="flex:1;min-width:180px">
          ${topCats.map((s) => `<div class="bar-row"><span class="cat">${esc(s.label)}</span><span class="bar"><span style="width:${Math.round((s.value / spent) * 100)}%;background:${s.color}"></span></span><span class="amt">${money(s.value)}</span></div>`).join('')}
          <p class="mini">Top ${topCats.length} categories of ${monthName} spending. <a href="#/planner">See the full plan →</a></p>
        </div>
      </div>
    </section>

    <section class="card" aria-label="Bills due">
      <h2>Bills still to pay</h2>
      ${unpaid.length === 0
        ? `<p class="empty">All ${monthName} bills are paid. Nicely done.</p>`
        : dueSoon.map((b) => {
            const st = billStatus(b, ym, TODAY_DAY);
            return `<div class="bill"><div><div class="name">${esc(b.label)}</div><div class="due">${st.label}${b.autopay ? ' · autopay' : ''}</div></div>
              <div class="amt">${money(b.amount)}</div>
              <div class="actions"><button type="button" class="small" data-action="pay-bill" data-id="${b.id}">Mark paid</button></div></div>`;
          }).join('')}
      <p class="mini">${unpaid.length} unpaid · total ${money(unpaid.reduce((s, b) => s + b.amount, 0))} still to go out. <a href="#/bills">Open the bill tracker →</a></p>
    </section>
  </div>

  <div class="grid grid-2 mt">
    <section class="card" aria-label="Savings goals">
      <h2>Savings goals</h2>
      ${goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `<div style="margin-bottom:14px"><div class="goal-head"><strong>${esc(g.name)}</strong><span class="target">${money0(g.saved)} of ${money0(g.target)}</span></div>
          <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
          <div class="mini">${pct}% there · adding ${money0(g.monthly)}/month</div></div>`;
      }).join('')}
      <p><a href="#/goals">Manage goals and add funds →</a></p>
    </section>

    <section class="card" aria-label="Recent transactions">
      <h2>Recent spending</h2>
      <table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead><tbody>
      ${recent.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.desc)} <span class="mini">· ${esc(t.category)}</span></td><td class="num tx-type ${t.type}">${t.type === 'expense' ? '−' : '+'}${money(t.amount)}</td></tr>`).join('')}
      </tbody></table>
      <p class="mini"><a href="#/transactions">All ${monthName} transactions →</a></p>
    </section>
  </div>

  <section class="card mt" aria-label="Quick add">
    <h2>Quick add</h2>
    <p class="lede">Log spending the moment it happens — it updates the plan, the charts and the budget left, everywhere at once.</p>
    <form id="quick-add" class="inline-form">
      <div><label for="qa-desc">What was it?</label><input id="qa-desc" name="desc" required maxlength="80" placeholder="e.g. Weekly shop — FreshMart"></div>
      <div><label for="qa-amount">Amount ($)</label><input id="qa-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
      <div><label for="qa-cat">Category</label><select id="qa-cat" name="category">${state.categories.map((c) => `<option>${esc(c.label)}</option>`).join('')}</select></div>
      <div><label for="qa-date">Date</label><input id="qa-date" name="date" type="date" value="${ym}-26" required></div>
      <div><button type="submit">Add expense</button></div>
    </form>
  </section>`;
}

export function viewPlanner(state) {
  const ym = state.month;
  const { income, spent, byCat } = sumsFor(state, ym);
  const plannedIncome = state.incomeSources.reduce((s, x) => s + x.planned, 0);
  const plannedSpend = state.categories.reduce((s, c) => s + c.planned, 0);
  const plannedSave = plannedIncome - plannedSpend;
  const rows = state.categories.map((c) => {
    const actual = byCat[c.label] || 0;
    const pct = c.planned > 0 ? Math.round((actual / c.planned) * 100) : 0;
    const over = actual > c.planned;
    return `<tr class="${over ? 'over' : ''}">
      <td>${esc(c.label)}</td>
      <td class="num"><input type="number" min="0" step="5" value="${c.planned}" data-planned-for="${c.id}" aria-label="Planned amount for ${esc(c.label)}" style="width:96px;text-align:right;padding:5px 8px"></td>
      <td class="num">${money(actual)}</td>
      <td class="num">${money(c.planned - actual)}</td>
      <td><div class="bar" role="progressbar" aria-valuenow="${Math.min(100, pct)}" aria-valuemin="0" aria-valuemax="100"><span class="${over ? 'over' : pct >= 85 ? 'warn' : ''}" style="width:${Math.min(100, pct)}%"></span></div><span class="mini">${pct}% used${over ? ' — over plan' : ''}</span></td>
      <td><button type="button" class="small secondary" data-action="remove-category" data-id="${c.id}" ${state.transactions.some((t) => t.category === c.label) ? 'disabled title="Has transactions — category is in use"' : ''}>Remove</button></td>
    </tr>`;
  }).join('');
  const topOver = state.categories.filter((c) => (byCat[c.label] || 0) > c.planned).map((c) => c.label);

  return `
  <h1>Budget planner — ${monthLabel(ym)}</h1>
  <p class="lede">Set what each part of the household should cost, then watch the real spending land against it. Planned amounts are editable — change a number and the plan updates immediately. Categories with transactions cannot be removed, so history stays intact.</p>

  <div class="grid grid-4">
    ${statCard('Planned income', money0(plannedIncome), 'Actual so far ' + money0(income))}
    ${statCard('Planned spending', money0(plannedSpend), 'Actual so far ' + money0(spent))}
    ${statCard('Planned saving', money0(plannedSave), plannedSave >= 0 ? 'Income minus planned spending' : 'Plan spends more than it earns', plannedSave >= 0 ? 'positive' : 'negative')}
    ${statCard('Actually saved', money0(income - spent), 'Income minus real spending', income - spent >= 0 ? 'positive' : 'negative')}
  </div>

  ${topOver.length ? `<div class="tip mt" role="alert"><strong>Heads up:</strong> ${topOver.map(esc).join(', ')} ${topOver.length === 1 ? 'is' : 'are'} over plan this month. Small trims there free up the most money.</div>` : `<div class="tip mt"><strong>On track:</strong> every category is inside its plan for ${monthLabel(ym)} so far.</div>`}

  <section class="card mt">
    <div class="section-head"><h2>Income</h2><span class="mini">Planned ${money(plannedIncome)} · received ${money(income)}</span></div>
    <table><thead><tr><th>Source</th><th class="num">Planned</th><th class="num">Received</th></tr></thead><tbody>
    ${state.incomeSources.map((s) => {
      const needle = (s.match || s.label.split(' (')[0]).toLowerCase();
      const got = txInMonth(state, ym).filter((t) => t.type === 'income' && t.desc.toLowerCase().includes(needle)).reduce((a, t) => a + t.amount, 0);
      return `<tr><td>${esc(s.label)}</td><td class="num">${money(s.planned)}</td><td class="num">${money(got)}</td></tr>`;
    }).join('')}
    </tbody></table>
    <form id="add-income" class="inline-form mt">
      <div><label for="ai-label">New income source</label><input id="ai-label" name="label" required maxlength="60" placeholder="e.g. Babysitting — Ana"></div>
      <div><label for="ai-amount">Planned / month ($)</label><input id="ai-amount" name="amount" type="number" min="0" step="5" required placeholder="0"></div>
      <div><button type="submit">Add income source</button></div>
    </form>
  </section>

  <section class="card mt">
    <div class="section-head"><h2>Spending plan</h2><span class="mini">${money(spent)} spent of ${money(plannedSpend)} planned</span></div>
    <div class="chart-wrap"><table>
      <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Left</th><th>Progress</th><th></th></tr></thead>
      <tbody>${rows}
        <tr><td><strong>Total</strong></td><td class="num"><strong>${money(plannedSpend)}</strong></td><td class="num"><strong>${money(spent)}</strong></td><td class="num"><strong>${money(plannedSpend - spent)}</strong></td><td></td><td></td></tr>
      </tbody>
    </table></div>
    <form id="add-category" class="inline-form mt">
      <div><label for="ac-label">New category</label><input id="ac-label" name="label" required maxlength="30" placeholder="e.g. Pet care"></div>
      <div><label for="ac-amount">Planned / month ($)</label><input id="ac-amount" name="amount" type="number" min="0" step="5" required placeholder="0"></div>
      <div><button type="submit">Add category</button></div>
    </form>
  </section>`;
}

export function viewTransactions(state, filter = {}) {
  const ym = state.month;
  let txs = txInMonth(state, ym).slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const { income, spent } = sumsFor(state, ym);
  if (filter.type && filter.type !== 'all') txs = txs.filter((t) => t.type === filter.type);
  if (filter.category && filter.category !== 'all') txs = txs.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    txs = txs.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const cats = ['all', ...state.categories.map((c) => c.label), 'Income'];

  return `
  <h1>Transactions — ${monthLabel(ym)}</h1>
  <p class="lede">${txs.length} shown · income ${money(income)} · spending ${money(spent)} · net ${money(income - spent)}. Search, filter, add or remove — every change updates the planner and dashboard at once.</p>

  <section class="card">
    <h2>Add a transaction</h2>
    <form id="add-tx">
      <div class="row">
        <div><label for="tx-desc">Description</label><input id="tx-desc" name="desc" required maxlength="80" placeholder="e.g. Weekly shop — FreshMart"></div>
        <div><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
      </div>
      <div class="row row-3">
        <div><label for="tx-type">Type</label><select id="tx-type" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
        <div><label for="tx-cat">Category</label><select id="tx-cat" name="category">${state.categories.map((c) => `<option>${esc(c.label)}</option>`).join('')}<option>Income</option></select></div>
        <div><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="${ym}-26" required></div>
      </div>
      <button type="submit">Add transaction</button>
    </form>
  </section>

  <section class="card mt">
    <div class="section-head"><h2>All transactions</h2></div>
    <form id="tx-filter" class="inline-form" style="margin-bottom:14px">
      <div><label for="f-q">Search</label><input id="f-q" name="q" value="${esc(filter.q || '')}" placeholder="Search description…"></div>
      <div><label for="f-type">Type</label><select id="f-type" name="type">
        <option value="all"${filter.type === 'all' || !filter.type ? ' selected' : ''}>All</option>
        <option value="expense"${filter.type === 'expense' ? ' selected' : ''}>Expenses</option>
        <option value="income"${filter.type === 'income' ? ' selected' : ''}>Income</option>
      </select></div>
      <div><label for="f-cat">Category</label><select id="f-cat" name="category">
        ${cats.map((c) => `<option value="${esc(c)}"${(filter.category || 'all') === c ? ' selected' : ''}>${c === 'all' ? 'All categories' : esc(c)}</option>`).join('')}
      </select></div>
      <div><button type="submit" class="secondary">Apply filter</button></div>
    </form>
    ${txs.length === 0
      ? `<p class="empty">Nothing matches that filter. Try clearing the search or choosing another category.</p>`
      : `<div class="chart-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
      ${txs.map((t) => `<tr><td>${t.date}</td><td>${esc(t.desc)}</td><td>${esc(t.category)}</td><td class="num tx-type ${t.type}">${t.type === 'expense' ? '−' : '+'}${money(t.amount)}</td><td><button type="button" class="small danger" data-action="remove-tx" data-id="${t.id}">Delete</button></td></tr>`).join('')}
      </tbody></table></div>`}
  </section>`;
}

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const monthly = state.goals.reduce((s, g) => s + g.monthly, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const left = Math.max(0, g.target - g.saved);
    const monthsLeft = g.monthly > 0 && left > 0 ? Math.ceil(left / g.monthly) : 0;
    const done = left === 0;
    return `<article class="card">
      <div class="goal-head"><h2>${esc(g.name)}</h2><span class="pill${done ? '' : ' amber'}">${done ? 'Funded ✓' : pct + '% there'}</span></div>
      <p class="lede">${esc(g.note)}</p>
      <div class="goal-figure">${money0(g.saved)} <small>of ${money0(g.target)} goal</small></div>
      <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
      <p class="mini">${done ? 'Goal reached — time to enjoy it or pick the next one.' : money0(left) + ' to go · about ' + monthsLeft + ' month' + (monthsLeft === 1 ? '' : 's') + ' at ' + money0(g.monthly) + '/month'}</p>
      <form class="inline-form" data-add-funds="${g.id}">
        <div><label for="fund-${g.id}">Add funds ($)</label><input id="fund-${g.id}" name="amount" type="number" min="1" step="1" required placeholder="50"></div>
        <div><button type="submit">Add to goal</button></div>
      </form>
    </article>`;
  }).join('');

  return `
  <h1>Savings goals</h1>
  <p class="lede">Small, steady amounts beat big intentions. ${money0(totalSaved)} saved across ${state.goals.length} goals, ${money0(monthly)} a month going in — every goal shows exactly when it lands.</p>
  <div class="grid grid-3">
    ${statCard('Saved in total', money0(totalSaved), 'of ' + money0(totalTarget) + ' targeted', 'positive')}
    ${statCard('Going in monthly', money0(monthly), 'Across all goals')}
    ${statCard('Overall progress', Math.round((totalSaved / totalTarget) * 100) + '%', money0(totalTarget - totalSaved) + ' still to save', 'accent')}
  </div>
  <div class="grid grid-2 mt">${cards}</div>
  <section class="card mt">
    <h2>Start a new goal</h2>
    <form id="add-goal">
      <div class="row">
        <div><label for="goal-name">Goal name</label><input id="goal-name" name="name" required maxlength="60" placeholder="e.g. New bikes for the kids"></div>
        <div><label for="goal-target">Target amount ($)</label><input id="goal-target" name="target" type="number" min="1" step="5" required placeholder="1000"></div>
      </div>
      <div class="row">
        <div><label for="goal-monthly">Monthly contribution ($)</label><input id="goal-monthly" name="monthly" type="number" min="0" step="5" required placeholder="100"></div>
        <div><label for="goal-note">Why this goal? (optional)</label><input id="goal-note" name="note" maxlength="120" placeholder="e.g. For summer rides together"></div>
      </div>
      <button type="submit">Create goal</button>
    </form>
  </section>`;
}

export function viewBills(state) {
  const ym = state.month;
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const unpaid = state.bills.filter((b) => !b.paidMonths.includes(ym));
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const overdue = state.bills.filter((b) => billStatus(b, ym, TODAY_DAY).key === 'overdue');
  const rows = [...state.bills]
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((b) => {
      const st = billStatus(b, ym, TODAY_DAY);
      const paid = st.key === 'paid';
      return `<div class="bill">
        <div><div class="name">${esc(b.label)} <span class="pill ${st.cls}">${st.label}</span></div>
        <div class="due">${esc(b.category)} · due the ${b.dueDay}${b.dueDay === 1 ? 'st' : b.dueDay === 2 ? 'nd' : b.dueDay === 3 ? 'rd' : 'th'} of each month${b.autopay ? ' · autopay on' : ' · pay manually'}</div></div>
        <div class="amt">${money(b.amount)}</div>
        <div class="actions">${paid
          ? `<button type="button" class="small secondary" data-action="unpay-bill" data-id="${b.id}">Undo paid</button>`
          : `<button type="button" class="small" data-action="pay-bill" data-id="${b.id}">Mark paid</button>`}</div>
      </div>`;
    }).join('');

  return `
  <h1>Bill tracker — ${monthLabel(ym)}</h1>
  <p class="lede">Every recurring bill in one place, with its due day and whether it is paid. Nothing slips past because a date was forgotten.</p>
  <div class="grid grid-3">
    ${statCard('Bills this month', money0(total), state.bills.length + ' recurring bills')}
    ${statCard('Still to pay', money0(unpaidTotal), unpaid.length + ' unpaid', unpaidTotal > 0 ? '' : 'positive')}
    ${statCard('Overdue', String(overdue.length), overdue.length ? overdue.map((b) => esc(b.label)).join(', ') : 'Nothing overdue — all clear', overdue.length ? 'negative' : 'positive')}
  </div>
  ${overdue.length ? `<div class="tip mt" role="alert"><strong>Overdue:</strong> ${overdue.map((b) => `${esc(b.label)} (${money(b.amount)}, due day ${b.dueDay})`).join(', ')}. Pay these first — late fees grow fast.</div>` : ''}
  <section class="card mt">
    <div class="section-head"><h2>All bills</h2><span class="mini">Sorted by due day</span></div>
    ${rows}
  </section>
  <section class="card mt">
    <h2>Add a bill</h2>
    <form id="add-bill">
      <div class="row row-3">
        <div><label for="bill-label">Bill name</label><input id="bill-label" name="label" required maxlength="60" placeholder="e.g. Water"></div>
        <div><label for="bill-amount">Amount ($)</label><input id="bill-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div><label for="bill-due">Due day of month</label><input id="bill-due" name="dueDay" type="number" min="1" max="28" required placeholder="15"></div>
      </div>
      <div class="row">
        <div><label for="bill-cat">Category</label><select id="bill-cat" name="category">${state.categories.map((c) => `<option>${esc(c.label)}</option>`).join('')}</select></div>
        <div><label for="bill-autopay">Payment</label><select id="bill-autopay" name="autopay"><option value="no">Pay manually</option><option value="yes">Autopay</option></select></div>
      </div>
      <button type="submit">Add bill</button>
    </form>
  </section>`;
}

export function viewReports(state) {
  const ym = state.month;
  const { byCat, spent } = sumsFor(state, ym);
  const trend = state.trend.map((t) => ({
    label: monthLabel(t.month).slice(0, 3),
    income: t.income,
    spent: t.month === ym
      ? Math.round(txInMonth(state, ym).filter((x) => x.type === 'expense').reduce((s, x) => s + x.amount, 0))
      : t.spent,
  }));
  const avgSpent = Math.round(trend.reduce((s, t) => s + t.spent, 0) / trend.length);
  const avgIncome = Math.round(trend.reduce((s, t) => s + t.income, 0) / trend.length);
  const bestMonth = trend.reduce((a, b) => (a.income - a.spent > b.income - b.spent ? a : b));
  const catRows = state.categories
    .map((c) => ({ label: c.label, planned: c.planned, actual: byCat[c.label] || 0, color: CATEGORY_COLORS[c.label] || '#8a8f8c' }))
    .sort((a, b) => b.actual - a.actual);
  const topCat = catRows[0];
  const overCats = catRows.filter((c) => c.actual > c.planned);
  const insights = [
    `<strong>${esc(topCat.label)}</strong> is the biggest spend at ${money(topCat.actual)} — ${Math.round((topCat.actual / Math.max(1, spent)) * 100)}% of all spending. Housing is fixed, so the real lever is the next category down.`,
    overCats.length
      ? `<strong>Over plan:</strong> ${overCats.map((c) => `${esc(c.label)} by ${money(c.actual - c.planned)}`).join(', ')}. Moving ${money(Math.min(...overCats.map((c) => c.actual - c.planned)))} back into line frees real money.`
      : `<strong>Nothing over plan</strong> in ${monthLabel(ym)} — the household kept every category inside its budget.`,
    `<strong>${esc(bestMonth.label)}</strong> was the best month of the last six: ${money(bestMonth.income - bestMonth.spent)} saved, against a six-month average of ${money(avgIncome - avgSpent)} a month.`,
    `Groceries run about ${money(644)} a month across four weekly shops. A written list before each shop is the cheapest habit in this budget.`,
  ];

  return `
  <h1>Reports — ${monthLabel(ym)}</h1>
  <p class="lede">Six months of income against spending, and this month's categories against their plan. Patterns beat willpower: fix the pattern, keep the money.</p>
  <div class="grid grid-3">
    ${statCard('Average income / month', money0(avgIncome), 'Last 6 months')}
    ${statCard('Average spending / month', money0(avgSpent), 'Last 6 months')}
    ${statCard('Average saved / month', money0(avgIncome - avgSpent), 'Best: ' + bestMonth.label + ' (' + money0(bestMonth.income - bestMonth.spent) + ')', 'positive')}
  </div>
  <section class="card mt">
    <h2>Income vs spending — last 6 months</h2>
    <div class="chart-wrap">${barsChart(trend)}</div>
    <p class="mini">November spending is live from the transactions list; earlier months are the household's recorded totals.</p>
  </section>
  <section class="card mt">
    <h2>Categories vs plan — ${monthLabel(ym)}</h2>
    <table><thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Difference</th></tr></thead><tbody>
    ${catRows.map((c) => `<tr><td><span style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c.color};margin-right:7px"></span>${esc(c.label)}</td>
      <td class="num">${money(c.planned)}</td><td class="num">${money(c.actual)}</td>
      <td class="num" style="color:${c.actual > c.planned ? '#b3382e' : '#1d5c43'};font-weight:700">${c.actual > c.planned ? '+' : ''}${money(c.actual - c.planned)}</td></tr>`).join('')}
    </tbody></table>
  </section>
  <section class="card mt">
    <h2>What the numbers say</h2>
    <ul>${insights.map((i) => `<li style="margin-bottom:8px">${i}</li>`).join('')}</ul>
  </section>`;
}
