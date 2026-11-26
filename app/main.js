// HomeLedger app: hash router + event wiring. No network, no framework.
// State lives in localStorage (see data.js); every control re-renders the current page.

import { MONTHS, loadState, saveState, resetState, monthLabel, uid } from './data.js';
import { viewDashboard, viewPlanner, viewTransactions, viewGoals, viewBills, viewReports } from './views.js';

let state = loadState();
let txFilter = { type: 'all', category: 'all', q: '' };

const viewEl = document.getElementById('view');
const monthSelect = document.getElementById('month-select');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function fillMonthSelect() {
  monthSelect.innerHTML = MONTHS.map((m) => `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`).join('');
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '') || '';
  const page = hash.split('/')[0] || 'dashboard';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === page);
  });
  const pages = {
    dashboard: () => viewDashboard(state),
    planner: () => viewPlanner(state),
    transactions: () => viewTransactions(state, txFilter),
    goals: () => viewGoals(state),
    bills: () => viewBills(state),
    reports: () => viewReports(state),
  };
  const render = pages[page] || pages.dashboard;
  viewEl.innerHTML = render();
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  route();
}

function formData(form) {
  const out = {};
  new FormData(form).forEach((v, k) => { out[k] = String(v).trim(); });
  return out;
}

function validAmount(v) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

// ---- form submits (delegated: forms are re-created on every render) ----
document.addEventListener('submit', (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  e.preventDefault();
  const d = formData(form);

  if (form.id === 'quick-add' || form.id === 'add-tx') {
    const amount = validAmount(d.amount);
    if (!amount) return toast('Enter an amount above $0.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '')) return toast('Pick a valid date.');
    state.transactions.push({
      id: uid('t'),
      date: d.date,
      desc: d.desc,
      category: form.id === 'quick-add' ? d.category : (d.type === 'income' ? 'Income' : d.category),
      amount,
      type: form.id === 'quick-add' ? 'expense' : d.type,
    });
    rerender();
    return toast(`Added ${d.desc} — $${amount.toFixed(2)}.`);
  }

  if (form.id === 'add-income') {
    const amount = validAmount(d.amount);
    if (!amount) return toast('Enter a planned amount above $0.');
    state.incomeSources.push({ id: uid('inc'), label: d.label, planned: amount });
    rerender();
    return toast(`Income source “${d.label}” added.`);
  }

  if (form.id === 'add-category') {
    const amount = Number(d.amount);
    if (!Number.isFinite(amount) || amount < 0) return toast('Enter a planned amount of $0 or more.');
    if (state.categories.some((c) => c.label.toLowerCase() === d.label.toLowerCase())) {
      return toast('That category already exists.');
    }
    state.categories.push({ id: uid('cat'), label: d.label, planned: Math.round(amount * 100) / 100 });
    rerender();
    return toast(`Category “${d.label}” added.`);
  }

  if (form.id === 'tx-filter') {
    txFilter = { q: d.q || '', type: d.type || 'all', category: d.category || 'all' };
    route();
    return;
  }

  if (form.id === 'add-goal') {
    const target = validAmount(d.target);
    const monthly = Number(d.monthly);
    if (!target) return toast('Enter a target above $0.');
    if (!Number.isFinite(monthly) || monthly < 0) return toast('Enter a monthly amount of $0 or more.');
    state.goals.push({ id: uid('g'), name: d.name, note: d.note || '', target, saved: 0, monthly: Math.round(monthly * 100) / 100 });
    rerender();
    return toast(`Goal “${d.name}” created.`);
  }

  if (form.dataset.addFunds) {
    const amount = validAmount(d.amount);
    if (!amount) return toast('Enter an amount above $0.');
    const goal = state.goals.find((g) => g.id === form.dataset.addFunds);
    if (!goal) return;
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    rerender();
    return toast(`Added $${amount.toFixed(2)} to “${goal.name}”.`);
  }

  if (form.id === 'add-bill') {
    const amount = validAmount(d.amount);
    const dueDay = Number(d.dueDay);
    if (!amount) return toast('Enter an amount above $0.');
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 28) return toast('Due day must be 1–28.');
    state.bills.push({ id: uid('b'), label: d.label, amount, dueDay, category: d.category, autopay: d.autopay === 'yes', paidMonths: [] });
    rerender();
    return toast(`Bill “${d.label}” added.`);
  }
});

// ---- button clicks (delegated) ----
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const { action, id } = btn.dataset;

  if (action === 'pay-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (!bill || bill.paidMonths.includes(state.month)) return;
    bill.paidMonths.push(state.month);
    rerender();
    return toast(`“${bill.label}” marked paid for ${monthLabel(state.month)}.`);
  }
  if (action === 'unpay-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (!bill) return;
    bill.paidMonths = bill.paidMonths.filter((m) => m !== state.month);
    rerender();
    return toast(`“${bill.label}” marked unpaid again.`);
  }
  if (action === 'remove-tx') {
    const tx = state.transactions.find((t) => t.id === id);
    if (!tx) return;
    state.transactions = state.transactions.filter((t) => t.id !== id);
    rerender();
    return toast(`Deleted “${tx.desc}”.`);
  }
  if (action === 'remove-category') {
    const cat = state.categories.find((c) => c.id === id);
    if (!cat) return;
    if (state.transactions.some((t) => t.category === cat.label)) return toast('That category has transactions and cannot be removed.');
    state.categories = state.categories.filter((c) => c.id !== id);
    rerender();
    return toast(`Category “${cat.label}” removed.`);
  }
});

// ---- planned amounts: edit in place on the planner ----
document.addEventListener('change', (e) => {
  const input = e.target;
  if (input.matches('[data-planned-for]')) {
    const cat = state.categories.find((c) => c.id === input.dataset.plannedFor);
    const n = Number(input.value);
    if (!cat || !Number.isFinite(n) || n < 0) { route(); return; }
    cat.planned = Math.round(n * 100) / 100;
    rerender();
    toast(`Planned amount for “${cat.label}” set to $${cat.planned.toFixed(2)}.`);
  }
});

monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  txFilter = { type: 'all', category: 'all', q: '' };
  rerender();
});

document.getElementById('reset-demo').addEventListener('click', () => {
  state = resetState();
  txFilter = { type: 'all', category: 'all', q: '' };
  fillMonthSelect();
  rerender();
  toast('Demo data reset.');
});

window.addEventListener('hashchange', route);

fillMonthSelect();
route();
