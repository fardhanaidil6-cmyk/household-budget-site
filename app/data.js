// HomeLedger data: sample household figures + a tiny localStorage store.
// All figures are realistic sample data for a two-adult household (USD, November 2026).

export const STORE_KEY = 'homeledger-v1';
export const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

export const CATEGORY_COLORS = {
  'Housing': '#1d5c43',
  'Groceries': '#e8a13a',
  'Utilities': '#2f6f8f',
  'Transport': '#7a5ea8',
  'Dining Out': '#c65d3a',
  'Entertainment': '#4a9b7f',
  'Health': '#b3382e',
  'Kids & School': '#8a6d1f',
  'Clothing': '#5b7a99',
  'Personal': '#a85d8a',
  'Subscriptions': '#6b7f59',
  'Other': '#8a8f8c',
};

function sampleState() {
  return {
    month: '2026-11',
    household: 'The Alvarez household — Maya & Jordan, two kids, one dog',
    incomeSources: [
      { id: 'inc-salary-maya', label: 'Salary — Maya (teacher)', planned: 3400, match: 'Salary — Maya' },
      { id: 'inc-salary-jordan', label: 'Salary — Jordan (electrician)', planned: 1450, match: 'Salary — Jordan' },
      { id: 'inc-market', label: 'Weekend market stall', planned: 320, match: 'market stall' },
    ],
    categories: [
      { id: 'cat-housing', label: 'Housing', planned: 1450 },
      { id: 'cat-groceries', label: 'Groceries', planned: 720 },
      { id: 'cat-utilities', label: 'Utilities', planned: 310 },
      { id: 'cat-transport', label: 'Transport', planned: 380 },
      { id: 'cat-dining', label: 'Dining Out', planned: 220 },
      { id: 'cat-entertainment', label: 'Entertainment', planned: 150 },
      { id: 'cat-health', label: 'Health', planned: 260 },
      { id: 'cat-kids', label: 'Kids & School', planned: 300 },
      { id: 'cat-clothing', label: 'Clothing', planned: 120 },
      { id: 'cat-personal', label: 'Personal', planned: 140 },
      { id: 'cat-subscriptions', label: 'Subscriptions', planned: 85 },
      { id: 'cat-other', label: 'Other', planned: 100 },
    ],
    transactions: [
      // November 2026 — income
      { id: 't01', date: '2026-11-01', desc: 'Salary — Maya (teacher)', category: 'Income', amount: 3400, type: 'income' },
      { id: 't02', date: '2026-11-01', desc: 'Salary — Jordan (electrician)', category: 'Income', amount: 1450, type: 'income' },
      { id: 't03', date: '2026-11-07', desc: 'Saturday market stall', category: 'Income', amount: 168, type: 'income' },
      { id: 't04', date: '2026-11-14', desc: 'Saturday market stall', category: 'Income', amount: 142, type: 'income' },
      { id: 't05', date: '2026-11-21', desc: 'Saturday market stall', category: 'Income', amount: 155, type: 'income' },
      // November 2026 — spending
      { id: 't06', date: '2026-11-01', desc: 'Monthly rent', category: 'Housing', amount: 1450, type: 'expense' },
      { id: 't07', date: '2026-11-02', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 164.2, type: 'expense' },
      { id: 't08', date: '2026-11-03', desc: 'Gym membership', category: 'Health', amount: 39, type: 'expense' },
      { id: 't09', date: '2026-11-04', desc: 'Fuel — Shell station', category: 'Transport', amount: 52.4, type: 'expense' },
      { id: 't10', date: '2026-11-05', desc: 'Car insurance (monthly)', category: 'Transport', amount: 210, type: 'expense' },
      { id: 't11', date: '2026-11-06', desc: 'School lunch money — Leo', category: 'Kids & School', amount: 45, type: 'expense' },
      { id: 't12', date: '2026-11-07', desc: 'Pizza night with the kids', category: 'Dining Out', amount: 38.5, type: 'expense' },
      { id: 't13', date: '2026-11-08', desc: 'Internet bill', category: 'Utilities', amount: 65, type: 'expense' },
      { id: 't14', date: '2026-11-09', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 148.75, type: 'expense' },
      { id: 't15', date: '2026-11-10', desc: 'Pharmacy — cold medicine', category: 'Health', amount: 24.6, type: 'expense' },
      { id: 't16', date: '2026-11-11', desc: 'Cinema — family movie', category: 'Entertainment', amount: 46, type: 'expense' },
      { id: 't17', date: '2026-11-12', desc: 'Electricity bill', category: 'Utilities', amount: 132, type: 'expense' },
      { id: 't18', date: '2026-11-13', desc: 'Kids’ winter jackets', category: 'Clothing', amount: 86.4, type: 'expense' },
      { id: 't19', date: '2026-11-14', desc: 'Bus passes — Maya & Jordan', category: 'Transport', amount: 64, type: 'expense' },
      { id: 't20', date: '2026-11-15', desc: 'Water bill', category: 'Utilities', amount: 48, type: 'expense' },
      { id: 't21', date: '2026-11-16', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 172.9, type: 'expense' },
      { id: 't22', date: '2026-11-17', desc: 'Streaming bundle', category: 'Subscriptions', amount: 24, type: 'expense' },
      { id: 't23', date: '2026-11-18', desc: 'Dentist check-up — Ana', category: 'Health', amount: 85, type: 'expense' },
      { id: 't24', date: '2026-11-19', desc: 'Takeaway — Thai', category: 'Dining Out', amount: 42.8, type: 'expense' },
      { id: 't25', date: '2026-11-20', desc: 'Mobile plan — Jordan', category: 'Utilities', amount: 46, type: 'expense' },
      { id: 't26', date: '2026-11-21', desc: 'Haircut — Maya & Leo', category: 'Personal', amount: 58, type: 'expense' },
      { id: 't27', date: '2026-11-22', desc: 'School trip contribution', category: 'Kids & School', amount: 60, type: 'expense' },
      { id: 't28', date: '2026-11-23', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 158.3, type: 'expense' },
      { id: 't29', date: '2026-11-24', desc: 'Fuel — Shell station', category: 'Transport', amount: 48.9, type: 'expense' },
      { id: 't30', date: '2026-11-25', desc: 'Board game night supplies', category: 'Entertainment', amount: 32.5, type: 'expense' },
      { id: 't31', date: '2026-11-25', desc: 'Dog food & vet treats', category: 'Other', amount: 41.2, type: 'expense' },
      // October 2026 — a smaller set so the month switch shows real change
      { id: 't40', date: '2026-10-01', desc: 'Salary — Maya (teacher)', category: 'Income', amount: 3400, type: 'income' },
      { id: 't41', date: '2026-10-01', desc: 'Salary — Jordan (electrician)', category: 'Income', amount: 1450, type: 'income' },
      { id: 't42', date: '2026-10-01', desc: 'Monthly rent', category: 'Housing', amount: 1450, type: 'expense' },
      { id: 't43', date: '2026-10-05', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 171.5, type: 'expense' },
      { id: 't44', date: '2026-10-12', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 159.2, type: 'expense' },
      { id: 't45', date: '2026-10-19', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 166.8, type: 'expense' },
      { id: 't46', date: '2026-10-26', desc: 'Weekly shop — FreshMart', category: 'Groceries', amount: 149.4, type: 'expense' },
      { id: 't47', date: '2026-10-08', desc: 'Internet bill', category: 'Utilities', amount: 65, type: 'expense' },
      { id: 't48', date: '2026-10-12', desc: 'Electricity bill', category: 'Utilities', amount: 118, type: 'expense' },
      { id: 't49', date: '2026-10-15', desc: 'Water bill', category: 'Utilities', amount: 44, type: 'expense' },
      { id: 't50', date: '2026-10-10', desc: 'Birthday dinner — Jordan', category: 'Dining Out', amount: 96.3, type: 'expense' },
      { id: 't51', date: '2026-10-21', desc: 'Fuel — Shell station', category: 'Transport', amount: 55.1, type: 'expense' },
      { id: 't52', date: '2026-10-24', desc: 'School books — Ana', category: 'Kids & School', amount: 74.5, type: 'expense' },
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials, for peace of mind.', target: 10000, saved: 6250, monthly: 300 },
      { id: 'g2', name: 'Summer family vacation', note: 'A week by the coast — train tickets, a small cottage, ice cream budget included.', target: 3000, saved: 1850, monthly: 200 },
      { id: 'g3', name: 'New washing machine', note: 'The old one leaks. Mid-range, energy-efficient, installed.', target: 900, saved: 420, monthly: 120 },
      { id: 'g4', name: 'Kids’ school fund', note: 'Books, trips and after-school clubs for Leo and Ana.', target: 2400, saved: 1100, monthly: 150 },
    ],
    bills: [
      { id: 'b1', label: 'Rent', amount: 1450, dueDay: 1, category: 'Housing', autopay: true, paidMonths: ['2026-10', '2026-11'] },
      { id: 'b2', label: 'Gym membership', amount: 39, dueDay: 3, category: 'Health', autopay: true, paidMonths: ['2026-10', '2026-11'] },
      { id: 'b3', label: 'Car insurance', amount: 210, dueDay: 5, category: 'Transport', autopay: true, paidMonths: ['2026-10', '2026-11'] },
      { id: 'b4', label: 'Internet', amount: 65, dueDay: 8, category: 'Utilities', autopay: false, paidMonths: ['2026-10', '2026-11'] },
      { id: 'b5', label: 'Electricity', amount: 132, dueDay: 12, category: 'Utilities', autopay: false, paidMonths: ['2026-10'] },
      { id: 'b6', label: 'Water', amount: 48, dueDay: 15, category: 'Utilities', autopay: false, paidMonths: ['2026-10', '2026-11'] },
      { id: 'b7', label: 'Streaming bundle', amount: 24, dueDay: 17, category: 'Subscriptions', autopay: true, paidMonths: ['2026-10', '2026-11'] },
      { id: 'b8', label: 'Mobile — Jordan', amount: 46, dueDay: 20, category: 'Utilities', autopay: false, paidMonths: ['2026-10', '2026-11'] },
      { id: 'b9', label: 'Mobile — Maya', amount: 46, dueDay: 20, category: 'Utilities', autopay: false, paidMonths: ['2026-10'] },
      { id: 'b10', label: 'Health insurance', amount: 340, dueDay: 28, category: 'Health', autopay: true, paidMonths: ['2026-10'] },
    ],
    trend: [
      { month: '2026-06', income: 5120, spent: 4410 },
      { month: '2026-07', income: 5180, spent: 4625 },
      { month: '2026-08', income: 5090, spent: 4890 },
      { month: '2026-09', income: 5240, spent: 4475 },
      { month: '2026-10', income: 4850, spent: 4288 },
      { month: '2026-11', income: 5315, spent: 3383 },
    ],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    }
  } catch { /* corrupted storage: fall through to sample data */ }
  return sampleState();
}

export function saveState(state) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}

export function resetState() {
  const fresh = sampleState();
  saveState(fresh);
  return fresh;
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function money(n) {
  return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n || 0)).toLocaleString('en-US');
}

export function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}
