import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  HandCoins,
  Users,
  UserPlus,
  Receipt,
  Trash2,
  ArrowRight,
  Search,
  RotateCcw,
  CheckCircle2,
  X,
  PieChart,
  Utensils,
  Home,
  Bus,
  ShoppingBag,
  Sparkles,
  Wallet,
  Layers,
  LayoutGrid
} from 'lucide-react';

// ============================================================================
// CONSTANTS & SAMPLE NPR DATA (100 PAISA = रू 1.00)
// ============================================================================

const CATEGORIES = [
  { name: 'Food', icon: Utensils, pill: 'bg-amber-50 text-amber-800 border-amber-200/80', bar: 'bg-amber-400' },
  { name: 'Groceries', icon: ShoppingBag, pill: 'bg-emerald-50 text-emerald-800 border-emerald-200/80', bar: 'bg-emerald-500' },
  { name: 'Travel', icon: Bus, pill: 'bg-sky-50 text-sky-800 border-sky-200/80', bar: 'bg-sky-500' },
  { name: 'Rent', icon: Home, pill: 'bg-indigo-50 text-indigo-800 border-indigo-200/80', bar: 'bg-indigo-500' },
  { name: 'Settlement', icon: HandCoins, pill: 'bg-teal-50 text-teal-800 border-teal-200/80', bar: 'bg-teal-500' }
];

const AVATAR_TONES = [
  'bg-emerald-100 text-emerald-800',
  'bg-sky-100 text-sky-800',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800',
  'bg-indigo-100 text-indigo-800'
];

const INITIAL_USERS = [
  { id: 'u1', name: 'Aarav', email: 'aarav@hisaab.np', toneIdx: 0 },
  { id: 'u2', name: 'Nischal', email: 'nischal@hisaab.np', toneIdx: 1 },
  { id: 'u3', name: 'Priya', email: 'priya@hisaab.np', toneIdx: 2 },
  { id: 'u4', name: 'Sita', email: 'sita@hisaab.np', toneIdx: 3 }
];

const INITIAL_GROUPS = [
  {
    id: 'g1',
    name: 'Pokhara Weekend Trip',
    members: ['u1', 'u2', 'u3', 'u4']
  },
  {
    id: 'g2',
    name: 'Thimi Flatmates',
    members: ['u1', 'u2', 'u4']
  },
  {
    id: 'g3',
    name: 'Evening Hangouts',
    members: ['u1', 'u3', 'u4']
  }
];

// All amounts stored as integer paisa (e.g., रू 450.00 = 45000 paisa)
const INITIAL_EXPENSES = [
  {
    id: 'e1',
    description: 'Momo & Chiya',
    amount: 45000, // रू 450.00
    paidBy: 'u1',
    groupId: 'g3',
    category: 'Food',
    splitType: 'EQUAL',
    splits: [
      { userId: 'u1', amountOwed: 15000 },
      { userId: 'u3', amountOwed: 15000 },
      { userId: 'u4', amountOwed: 15000 }
    ],
    date: '2026-12-10T17:15:00Z'
  },
  {
    id: 'e2',
    description: 'Bhatbhateni Groceries',
    amount: 360000, // रू 3,600.00
    paidBy: 'u2',
    groupId: 'g2',
    category: 'Groceries',
    splitType: 'EQUAL',
    splits: [
      { userId: 'u1', amountOwed: 120000 },
      { userId: 'u2', amountOwed: 120000 },
      { userId: 'u4', amountOwed: 120000 }
    ],
    date: '2026-12-09T18:30:00Z'
  },
  {
    id: 'e3',
    description: 'Pokhara Bus Ticket',
    amount: 480000, // रू 4,800.00
    paidBy: 'u1',
    groupId: 'g1',
    category: 'Travel',
    splitType: 'EQUAL',
    splits: [
      { userId: 'u1', amountOwed: 120000 },
      { userId: 'u2', amountOwed: 120000 },
      { userId: 'u3', amountOwed: 120000 },
      { userId: 'u4', amountOwed: 120000 }
    ],
    date: '2026-12-07T06:45:00Z'
  },
  {
    id: 'e4',
    description: 'Lakeside Dinner & Boating',
    amount: 300000, // रू 3,000.00
    paidBy: 'u3',
    groupId: 'g1',
    category: 'Food',
    splitType: 'EXACT',
    splits: [
      { userId: 'u1', amountOwed: 100000 },
      { userId: 'u2', amountOwed: 100000 },
      { userId: 'u3', amountOwed: 100000 }
    ],
    date: '2026-12-07T20:10:00Z'
  },
  {
    id: 'e5',
    description: 'Flat Rent',
    amount: 2400000, // रू 24,000.00
    paidBy: 'u1',
    groupId: 'g2',
    category: 'Rent',
    splitType: 'PERCENTAGE',
    splits: [
      { userId: 'u1', amountOwed: 960000 }, // 40%
      { userId: 'u2', amountOwed: 720000 }, // 30%
      { userId: 'u4', amountOwed: 720000 }  // 30%
    ],
    date: '2026-12-02T09:00:00Z'
  },
  {
    id: 'e6',
    description: 'Coffee & Bakery Break',
    amount: 120000, // रू 1,200.00
    paidBy: 'u4',
    groupId: null,
    category: 'Food',
    splitType: 'EQUAL',
    splits: [
      { userId: 'u1', amountOwed: 60000 },
      { userId: 'u4', amountOwed: 60000 }
    ],
    date: '2026-12-05T11:20:00Z'
  }
];

// ============================================================================
// PAISA FORMATTING & DEBT SIMPLIFICATION HELPERS
// ============================================================================

/**
 * Formats integer paisa into NPR (100 paisa = रू 1.00).
 * Shows decimals only when paisa remainder exists or for exact currency clarity.
 */
function formatNPR(paisa, options = {}) {
  const { showSign = false, compact = false } = options;
  const absPaisa = Math.abs(Math.round(paisa));
  const rupees = Math.floor(absPaisa / 100);
  const remPaisa = absPaisa % 100;

  const formattedRupees = rupees.toLocaleString('en-IN');
  const numStr =
    compact && remPaisa === 0
      ? `रू ${formattedRupees}`
      : `रू ${formattedRupees}.${String(remPaisa).padStart(2, '0')}`;

  if (!showSign) return numStr;
  if (paisa > 0) return `+${numStr}`;
  if (paisa < 0) return `-${numStr}`;
  return numStr;
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Computes net balances and simplified minimum transfers in integer paisa.
 */
function simplifyGroupDebts(expenses) {
  const netBalances = {};

  expenses.forEach((exp) => {
    netBalances[exp.paidBy] = (netBalances[exp.paidBy] || 0) + exp.amount;
    exp.splits.forEach((split) => {
      netBalances[split.userId] = (netBalances[split.userId] || 0) - split.amountOwed;
    });
  });

  const debtors = [];
  const creditors = [];

  Object.entries(netBalances).forEach(([userId, bal]) => {
    if (bal < 0) debtors.push({ userId, amount: -bal });
    else if (bal > 0) creditors.push({ userId, amount: bal });
  });

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const settleAmount = Math.min(debtors[i].amount, creditors[j].amount);
    if (settleAmount > 0) {
      transfers.push({
        from: debtors[i].userId,
        to: creditors[j].userId,
        amount: settleAmount
      });
    }
    debtors[i].amount -= settleAmount;
    creditors[j].amount -= settleAmount;

    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }

  return { netBalances, transfers };
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function App() {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('hisaab_npr_users');
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  const [groups, setGroups] = useState(() => {
    try {
      const saved = localStorage.getItem('hisaab_npr_groups');
      return saved ? JSON.parse(saved) : INITIAL_GROUPS;
    } catch {
      return INITIAL_GROUPS;
    }
  });

  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('hisaab_npr_expenses');
      return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  const [activeUserId, setActiveUserId] = useState(() => {
    return localStorage.getItem('hisaab_npr_active_user') || 'u1';
  });

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'groups' | 'friends' | 'spending'
  const [selectedGroupId, setSelectedGroupId] = useState('g1');
  const [friendFilterId, setFriendFilterId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Notice
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [settlePreset, setSettlePreset] = useState(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem('hisaab_npr_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('hisaab_npr_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('hisaab_npr_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('hisaab_npr_active_user', activeUserId);
  }, [activeUserId]);

  const notify = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  const userMap = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      map[u.id] = {
        ...u,
        tone: AVATAR_TONES[u.toneIdx % AVATAR_TONES.length]
      };
    });
    return map;
  }, [users]);

  const activeUser = userMap[activeUserId] || userMap[users[0].id];

  // Balances & category spend for active user
  const summary = useMemo(() => {
    const pairwise = {}; // otherId -> net paisa (+ owes activeUser, - activeUser owes)
    const categorySpend = {};
    let totalSpent = 0;

    expenses.forEach((exp) => {
      const payer = exp.paidBy;
      exp.splits.forEach((sp) => {
        if (payer === sp.userId) return;
        if (payer === activeUserId) {
          pairwise[sp.userId] = (pairwise[sp.userId] || 0) + sp.amountOwed;
        } else if (sp.userId === activeUserId) {
          pairwise[payer] = (pairwise[payer] || 0) - sp.amountOwed;
        }
      });

      if (exp.category !== 'Settlement') {
        const mine = exp.splits.find((s) => s.userId === activeUserId);
        if (mine) {
          categorySpend[exp.category] = (categorySpend[exp.category] || 0) + mine.amountOwed;
          totalSpent += mine.amountOwed;
        }
      }
    });

    let owedToYou = 0;
    let youOwe = 0;
    const friends = [];

    Object.entries(pairwise).forEach(([otherId, net]) => {
      if (net > 0) owedToYou += net;
      if (net < 0) youOwe += Math.abs(net);
      if (userMap[otherId]) {
        friends.push({ user: userMap[otherId], net });
      }
    });

    friends.sort((a, b) => Math.abs(b.net) - Math.abs(a.net));

    return {
      owedToYou,
      youOwe,
      netBalance: owedToYou - youOwe,
      pairwise,
      friends,
      categorySpend,
      totalSpent
    };
  }, [expenses, activeUserId, userMap]);

  // Filtered recent records for Overview
  const recentRecords = useMemo(() => {
    let list = expenses.filter(
      (e) => e.paidBy === activeUserId || e.splits.some((s) => s.userId === activeUserId)
    );

    if (friendFilterId) {
      list = list.filter(
        (e) =>
          (e.paidBy === activeUserId && e.splits.some((s) => s.userId === friendFilterId)) ||
          (e.paidBy === friendFilterId && e.splits.some((s) => s.userId === activeUserId))
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          userMap[e.paidBy]?.name.toLowerCase().includes(q)
      );
    }

    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [expenses, activeUserId, friendFilterId, searchQuery, userMap]);

  const selectedGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) || groups[0] || null,
    [groups, selectedGroupId]
  );

  const groupDetail = useMemo(() => {
    if (!selectedGroup) return { expenses: [], netBalances: {}, transfers: [] };
    const list = expenses
      .filter((e) => e.groupId === selectedGroup.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    const { netBalances, transfers } = simplifyGroupDebts(list);
    return { expenses: list, netBalances, transfers };
  }, [selectedGroup, expenses]);

  // Actions
  const handleSaveExpense = (record) => {
    setExpenses((prev) => [record, ...prev]);
    notify(`Added "${record.description}" (${formatNPR(record.amount)})`);
  };

  const handleDeleteExpense = (id) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    notify('Expense removed');
  };

  const handleCreateGroup = (name, memberIds) => {
    const created = { id: `g_${Date.now()}`, name, members: memberIds };
    setGroups((prev) => [...prev, created]);
    setSelectedGroupId(created.id);
    setActiveTab('groups');
    notify(`Created group "${name}"`);
  };

  const handleAddFriend = (name, email) => {
    const newFriend = {
      id: `u_${Date.now()}`,
      name: name.trim(),
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@hisaab.np`,
      toneIdx: users.length % AVATAR_TONES.length
    };
    setUsers((prev) => [...prev, newFriend]);
    notify(`Added ${newFriend.name}`);
  };

  const handleReset = () => {
    setUsers(INITIAL_USERS);
    setGroups(INITIAL_GROUPS);
    setExpenses(INITIAL_EXPENSES);
    setActiveUserId('u1');
    setFriendFilterId(null);
    setSearchQuery('');
    setActiveTab('overview');
    notify('Reset to sample NPR expenses');
  };

  const triggerSettle = (fromId, toId, amountPaisa, groupId = null) => {
    setSettlePreset({ fromId, toId, amountPaisa, groupId });
    setIsSettleOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-900">
      {/* Subtle Toast Notice */}
      {notice && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* ====================================================================
          TOP NAVIGATION BAR
      ==================================================================== */}
      <header className="bg-white/90 backdrop-blur border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand + View Tabs */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                setActiveTab('overview');
                setFriendFilterId(null);
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight text-slate-900 block leading-none">
                  Hisaab
                </span>
                <span className="text-[11px] text-slate-400 font-medium">NPR Splitter</span>
              </div>
            </button>

            <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl">
              {[
                { id: 'overview', label: 'Overview', icon: LayoutGrid },
                { id: 'groups', label: 'Groups', icon: Layers },
                { id: 'friends', label: 'Friends', icon: Users },
                { id: 'spending', label: 'Spending', icon: PieChart }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: User Switcher + Add Expense + Settle */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 rounded-xl transition">
              <span className={`w-2 h-2 rounded-full bg-emerald-500`} />
              <select
                value={activeUserId}
                onChange={(e) => {
                  setActiveUserId(e.target.value);
                  setFriendFilterId(null);
                }}
                aria-label="Switch user"
                className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setIsAddOpen(true)}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Expense</span>
            </button>

            <button
              onClick={() => {
                setSettlePreset(null);
                setIsSettleOpen(true);
              }}
              className="hidden sm:flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <HandCoins className="w-4 h-4 text-emerald-600" />
              <span>Settle</span>
            </button>

            <button
              onClick={handleReset}
              title="Reset sample data"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile View Tabs */}
        <div className="flex md:hidden border-t border-slate-100 px-2 py-1.5 gap-1 overflow-x-auto bg-white">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'groups', label: 'Groups' },
            { id: 'friends', label: 'Friends' },
            { id: 'spending', label: 'Spending' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ====================================================================
          MAIN CONTENT CONTAINER
      ==================================================================== */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* ------------------------------------------------------------------
            1. OVERVIEW TAB (CLEAN BALANCE STRIP + 2-COLUMN LAYOUT)
        ------------------------------------------------------------------ */}
        {activeTab === 'overview' && (
          <>
            {/* Compact, Airy Balance Strip */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs">
                <p className="text-xs font-medium text-slate-500">Net Balance</p>
                <p
                  className={`text-2xl font-bold tabular-nums mt-1 ${
                    summary.netBalance > 0
                      ? 'text-emerald-600'
                      : summary.netBalance < 0
                      ? 'text-rose-600'
                      : 'text-slate-800'
                  }`}
                >
                  {formatNPR(summary.netBalance, { showSign: true })}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {summary.netBalance > 0
                    ? 'Overall you are owed'
                    : summary.netBalance < 0
                    ? 'Overall you owe'
                    : 'All settled up'}
                </p>
              </div>

              <div className="bg-rose-50/50 rounded-2xl p-5 border border-rose-100 shadow-2xs">
                <p className="text-xs font-medium text-rose-700/80">You Owe</p>
                <p className="text-2xl font-bold tabular-nums text-rose-600 mt-1">
                  {formatNPR(summary.youOwe)}
                </p>
                <p className="text-xs text-rose-600/60 mt-1">Pending payments</p>
              </div>

              <div className="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100 shadow-2xs">
                <p className="text-xs font-medium text-emerald-700/80">Owed to You</p>
                <p className="text-2xl font-bold tabular-nums text-emerald-600 mt-1">
                  {formatNPR(summary.owedToYou)}
                </p>
                <p className="text-xs text-emerald-600/60 mt-1">To be collected</p>
              </div>
            </section>

            {/* Clean 2-Column Layout */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Concise Friend & Group Balance Pills/Rows */}
              <div className="lg:col-span-4 space-y-5">
                {/* Friends */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs">
                  <div className="flex items-center justify-between mb-3.5">
                    <h2 className="text-sm font-semibold text-slate-800">Friends</h2>
                    <button
                      onClick={() => setIsFriendModalOpen(true)}
                      className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>

                  <div className="space-y-2">
                    {summary.friends.map(({ user: friend, net }) => {
                      const selected = friendFilterId === friend.id;
                      return (
                        <div
                          key={friend.id}
                          className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition ${
                            selected
                              ? 'bg-emerald-50/90 ring-1 ring-emerald-200'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <button
                            onClick={() => setFriendFilterId(selected ? null : friend.id)}
                            className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <span
                              className={`w-8 h-8 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${friend.tone}`}
                            >
                              {getInitials(friend.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-800 truncate">
                                {friend.name}
                              </p>
                              <p
                                className={`text-xs tabular-nums ${
                                  net > 0
                                    ? 'text-emerald-600 font-medium'
                                    : net < 0
                                    ? 'text-rose-600 font-medium'
                                    : 'text-slate-400'
                                }`}
                              >
                                {net > 0
                                  ? `owes you ${formatNPR(net)}`
                                  : net < 0
                                  ? `you owe ${formatNPR(Math.abs(net))}`
                                  : 'settled'}
                              </p>
                            </div>
                          </button>

                          {net !== 0 && (
                            <button
                              onClick={() =>
                                triggerSettle(
                                  net < 0 ? activeUserId : friend.id,
                                  net < 0 ? friend.id : activeUserId,
                                  Math.abs(net)
                                )
                              }
                              className="text-xs font-medium text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-2.5 py-1 rounded-lg transition cursor-pointer shrink-0"
                            >
                              Settle
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Groups */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs">
                  <div className="flex items-center justify-between mb-3.5">
                    <h2 className="text-sm font-semibold text-slate-800">Groups</h2>
                    <button
                      onClick={() => setIsGroupModalOpen(true)}
                      className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> New
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {groups.map((grp) => (
                      <button
                        key={grp.id}
                        onClick={() => {
                          setSelectedGroupId(grp.id);
                          setActiveTab('groups');
                        }}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left transition cursor-pointer group"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-800">{grp.name}</p>
                          <p className="text-xs text-slate-400">{grp.members.length} members</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Clean, Scannable Recent NPR Expense / Payment List */}
              <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/70 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900">
                      {friendFilterId
                        ? `Expenses with ${userMap[friendFilterId]?.name}`
                        : 'Recent Expenses'}
                    </h2>
                    {friendFilterId && (
                      <button
                        onClick={() => setFriendFilterId(null)}
                        className="text-xs text-slate-500 hover:text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1 cursor-pointer"
                      >
                        Reset <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search expenses..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-400 transition"
                    />
                  </div>
                </div>

                {recentRecords.length === 0 ? (
                  <div className="py-12 text-center text-slate-400">
                    <Receipt className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-medium text-slate-600">No expenses found</p>
                    <p className="text-xs mt-0.5">Add a new expense to start tracking in NPR.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentRecords.map((item) => {
                      const cat = CATEGORIES.find((c) => c.name === item.category) || CATEGORIES[0];
                      const Icon = cat.icon;
                      const payer = userMap[item.paidBy];
                      const grp = item.groupId ? groups.find((g) => g.id === item.groupId) : null;
                      const mySplit = item.splits.find((s) => s.userId === activeUserId);
                      const iPaid = item.paidBy === activeUserId;

                      let impact = 0;
                      if (iPaid) {
                        impact = item.splits
                          .filter((s) => s.userId !== activeUserId)
                          .reduce((sum, s) => sum + s.amountOwed, 0);
                      } else if (mySplit) {
                        impact = -mySplit.amountOwed;
                      }

                      return (
                        <div
                          key={item.id}
                          className="py-3.5 flex items-center justify-between gap-3 group"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${cat.pill}`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-sm font-semibold text-slate-900 truncate">
                                  {item.description}
                                </p>
                                <span
                                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${cat.pill}`}
                                >
                                  {item.category}
                                </span>
                                {grp && (
                                  <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                    {grp.name}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-400 mt-0.5">
                                Paid by {iPaid ? 'you' : payer?.name} • Total{' '}
                                <span className="tabular-nums text-slate-600 font-medium">
                                  {formatNPR(item.amount)}
                                </span>{' '}
                                • Split {item.splits.length} ways
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              {impact > 0 ? (
                                <>
                                  <span className="text-[11px] text-emerald-600 block">
                                    {item.category === 'Settlement' ? 'you sent' : 'you lent'}
                                  </span>
                                  <span className="text-sm font-bold tabular-nums text-emerald-600">
                                    +{formatNPR(impact)}
                                  </span>
                                </>
                              ) : impact < 0 ? (
                                <>
                                  <span className="text-[11px] text-rose-600 block">
                                    {item.category === 'Settlement' ? 'you got' : 'you owe'}
                                  </span>
                                  <span className="text-sm font-bold tabular-nums text-rose-600">
                                    {formatNPR(Math.abs(impact))}
                                  </span>
                                </>
                              ) : (
                                <span className="text-xs text-slate-400 tabular-nums">
                                  {formatNPR(item.amount)}
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() => handleDeleteExpense(item.id)}
                              title="Delete expense"
                              className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* ------------------------------------------------------------------
            2. GROUPS VIEW (DEBT SIMPLIFICATION IN NPR + ONE-CLICK SETTLE UP)
        ------------------------------------------------------------------ */}
        {activeTab === 'groups' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {groups.map((grp) => (
                  <button
                    key={grp.id}
                    onClick={() => setSelectedGroupId(grp.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      selectedGroup?.id === grp.id
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    {grp.name}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setIsGroupModalOpen(true)}
                className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-emerald-600" /> Create Group
              </button>
            </div>

            {selectedGroup && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Simplified Settlements */}
                <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Simplified Settlements
                      </h2>
                      <p className="text-xs text-slate-400">
                        Minimum transfers to clear {selectedGroup.name}
                      </p>
                    </div>
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                  </div>

                  {groupDetail.transfers.length === 0 ? (
                    <div className="py-8 text-center bg-emerald-50/50 rounded-xl border border-emerald-100">
                      <p className="text-sm font-medium text-emerald-700">
                        All settled in {selectedGroup.name}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {groupDetail.transfers.map((tx, idx) => {
                        const fromU = userMap[tx.from];
                        const toU = userMap[tx.to];
                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100"
                          >
                            <div className="text-xs sm:text-sm flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-slate-800">{fromU?.name}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-semibold text-slate-800">{toU?.name}</span>
                              <span className="font-bold tabular-nums text-emerald-700 ml-1">
                                {formatNPR(tx.amount)}
                              </span>
                            </div>

                            <button
                              onClick={() =>
                                triggerSettle(tx.from, tx.to, tx.amount, selectedGroup.id)
                              }
                              className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
                            >
                              Settle Up
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Member Balances */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <p className="text-xs font-medium text-slate-500">Member Net Balances</p>
                    {selectedGroup.members.map((mId) => {
                      const m = userMap[mId];
                      const bal = groupDetail.netBalances[mId] || 0;
                      return (
                        <div key={mId} className="flex items-center justify-between text-xs py-1">
                          <span className="font-medium text-slate-700">{m?.name}</span>
                          <span
                            className={`font-semibold tabular-nums ${
                              bal > 0
                                ? 'text-emerald-600'
                                : bal < 0
                                ? 'text-rose-600'
                                : 'text-slate-400'
                            }`}
                          >
                            {bal === 0 ? formatNPR(0) : formatNPR(bal, { showSign: true })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Group Expenses */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-slate-900">
                      {selectedGroup.name} Expenses
                    </h2>
                    <button
                      onClick={() => setIsAddOpen(true)}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add to Group
                    </button>
                  </div>

                  {groupDetail.expenses.length === 0 ? (
                    <p className="text-sm text-slate-400 py-8 text-center">
                      No expenses recorded in this group yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {groupDetail.expenses.map((exp) => (
                        <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{exp.description}</p>
                            <p className="text-xs text-slate-400">
                              Paid by {userMap[exp.paidBy]?.name} • {exp.category}
                            </p>
                          </div>
                          <span className="text-sm font-bold tabular-nums text-slate-900">
                            {formatNPR(exp.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ------------------------------------------------------------------
            3. FRIENDS VIEW (ADD FRIEND + DIRECT BALANCES)
        ------------------------------------------------------------------ */}
        {activeTab === 'friends' && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-slate-900">Friends</h1>
                <p className="text-xs text-slate-500">
                  Manage your friend list and settle direct NPR balances
                </p>
              </div>
              <button
                onClick={() => setIsFriendModalOpen(true)}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
              >
                <UserPlus className="w-4 h-4" /> Add Friend
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {users
                .filter((u) => u.id !== activeUserId)
                .map((u) => {
                  const friend = userMap[u.id];
                  const net = summary.pairwise[friend.id] || 0;
                  return (
                    <div
                      key={friend.id}
                      className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-10 h-10 rounded-full text-sm font-bold flex items-center justify-center ${friend.tone}`}
                        >
                          {getInitials(friend.name)}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{friend.name}</p>
                          <p className="text-xs text-slate-400">{friend.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <span
                          className={`text-sm font-bold tabular-nums ${
                            net > 0
                              ? 'text-emerald-600'
                              : net < 0
                              ? 'text-rose-600'
                              : 'text-slate-400'
                          }`}
                        >
                          {net > 0
                            ? `Owes you ${formatNPR(net)}`
                            : net < 0
                            ? `You owe ${formatNPR(Math.abs(net))}`
                            : 'Settled'}
                        </span>

                        {net !== 0 && (
                          <button
                            onClick={() =>
                              triggerSettle(
                                net < 0 ? activeUserId : friend.id,
                                net < 0 ? friend.id : activeUserId,
                                Math.abs(net)
                              )
                            }
                            className="text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            Settle Up
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------------
            4. SPENDING VIEW (CATEGORY BREAKDOWN IN NPR)
        ------------------------------------------------------------------ */}
        {activeTab === 'spending' && (
          <section className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  {activeUser.name}&apos;s Spending Breakdown
                </h1>
                <p className="text-xs text-slate-500">
                  Your personal share across categories (excluding settlements)
                </p>
              </div>
              <div className="bg-slate-50 px-4 py-2 rounded-xl border border-slate-200/70">
                <span className="text-xs text-slate-500 mr-2">Total Share:</span>
                <span className="text-base font-bold tabular-nums text-slate-900">
                  {formatNPR(summary.totalSpent)}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {CATEGORIES.filter((c) => c.name !== 'Settlement').map((cat) => {
                const spent = summary.categorySpend[cat.name] || 0;
                const pct =
                  summary.totalSpent > 0 ? Math.round((spent / summary.totalSpent) * 100) : 0;
                const Icon = cat.icon;

                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 font-medium text-slate-700">
                        <span className={`p-1.5 rounded-lg border ${cat.pill}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span>{cat.name}</span>
                      </div>
                      <div className="tabular-nums font-semibold text-slate-800">
                        {formatNPR(spent)}{' '}
                        <span className="text-xs font-normal text-slate-400 ml-1">({pct}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full ${cat.bar} rounded-full transition-all duration-300`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* ====================================================================
          ADD EXPENSE MODAL (PAISA-SAFE INTEGER MATH IN NPR)
      ==================================================================== */}
      <AddExpenseModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSave={handleSaveExpense}
        users={users}
        groups={groups}
        activeUserId={activeUserId}
        defaultGroupId={activeTab === 'groups' && selectedGroup ? selectedGroup.id : ''}
      />

      {/* ====================================================================
          SETTLE UP MODAL (NPR)
      ==================================================================== */}
      <SettleModal
        isOpen={isSettleOpen}
        onClose={() => setIsSettleOpen(false)}
        onSave={handleSaveExpense}
        users={users}
        activeUserId={activeUserId}
        preset={settlePreset}
        defaultGroupId={activeTab === 'groups' && selectedGroup ? selectedGroup.id : null}
      />

      {/* ====================================================================
          CREATE GROUP & ADD FRIEND MODALS
      ==================================================================== */}
      <SimpleCreateModal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        title="Create Group"
        placeholder="e.g., Nagarkot Hike"
        users={users}
        activeUserId={activeUserId}
        requireMembers
        onSubmit={(name, _, members) => handleCreateGroup(name, members)}
      />

      <SimpleCreateModal
        isOpen={isFriendModalOpen}
        onClose={() => setIsFriendModalOpen(false)}
        title="Add Friend"
        placeholder="Friend's name"
        withEmail
        onSubmit={(name, email) => handleAddFriend(name, email)}
      />
    </div>
  );
}

// ============================================================================
// ADD EXPENSE MODAL (100 PAISA = रू 1.00, EQUAL / EXACT रू / PERCENTAGE %)
// ============================================================================

function AddExpenseModal({ isOpen, onClose, onSave, users, groups, activeUserId, defaultGroupId }) {
  const [description, setDescription] = useState('');
  const [nprInput, setNprInput] = useState('');
  const [category, setCategory] = useState('Food');
  const [groupId, setGroupId] = useState(defaultGroupId || '');
  const [paidBy, setPaidBy] = useState(activeUserId);
  const [splitType, setSplitType] = useState('EQUAL'); // 'EQUAL' | 'EXACT' | 'PERCENTAGE'
  const [selectedIds, setSelectedIds] = useState([]);
  const [customInputs, setCustomInputs] = useState({});

  useEffect(() => {
    if (isOpen) {
      setDescription('');
      setNprInput('');
      setCategory('Food');
      setGroupId(defaultGroupId || '');
      setPaidBy(activeUserId);
      setSplitType('EQUAL');
      setCustomInputs({});

      if (defaultGroupId) {
        const g = groups.find((grp) => grp.id === defaultGroupId);
        setSelectedIds(g ? g.members : [activeUserId]);
      } else {
        const other = users.find((u) => u.id !== activeUserId);
        setSelectedIds(other ? [activeUserId, other.id] : [activeUserId]);
      }
    }
  }, [isOpen, defaultGroupId, activeUserId, groups, users]);

  const participants = useMemo(() => {
    if (groupId) {
      const g = groups.find((grp) => grp.id === groupId);
      return g ? users.filter((u) => g.members.includes(u.id)) : users;
    }
    return users;
  }, [groupId, groups, users]);

  const handleGroupSelect = (newGrpId) => {
    setGroupId(newGrpId);
    setCustomInputs({});
    if (newGrpId) {
      const g = groups.find((grp) => grp.id === newGrpId);
      if (g) {
        setSelectedIds(g.members);
        if (!g.members.includes(paidBy)) setPaidBy(g.members[0]);
      }
    } else {
      const other = users.find((u) => u.id !== activeUserId);
      setSelectedIds(other ? [activeUserId, other.id] : [activeUserId]);
      setPaidBy(activeUserId);
    }
  };

  const togglePerson = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Convert NPR input safely to integer paisa (100 paisa = रू 1.00)
  const totalPaisa = useMemo(() => {
    const val = parseFloat(nprInput);
    if (isNaN(val) || val <= 0) return 0;
    return Math.round(val * 100);
  }, [nprInput]);

  const splitCalc = useMemo(() => {
    if (totalPaisa <= 0 || selectedIds.length === 0) {
      return { valid: false, splits: [], remainingLabel: 'Enter amount & pick members' };
    }

    if (splitType === 'EQUAL') {
      const count = selectedIds.length;
      const basePaisa = Math.floor(totalPaisa / count);
      let rem = totalPaisa % count;
      const splits = selectedIds.map((uid) => {
        const extra = rem > 0 ? 1 : 0;
        if (rem > 0) rem--;
        return { userId: uid, amountOwed: basePaisa + extra };
      });
      return { valid: true, splits, remainingLabel: `${formatNPR(basePaisa)} each` };
    }

    if (splitType === 'EXACT') {
      let sumPaisa = 0;
      const splits = selectedIds.map((uid) => {
        const p = Math.round((parseFloat(customInputs[uid]) || 0) * 100);
        sumPaisa += p;
        return { userId: uid, amountOwed: p };
      });
      const diff = totalPaisa - sumPaisa;
      return {
        valid: diff === 0,
        splits,
        remainingLabel:
          diff === 0
            ? 'Balanced'
            : diff > 0
            ? `${formatNPR(diff)} remaining`
            : `${formatNPR(Math.abs(diff))} over`
      };
    }

    if (splitType === 'PERCENTAGE') {
      let pctSum = 0;
      let allocatedPaisa = 0;
      const splits = selectedIds.map((uid, idx) => {
        const pct = parseFloat(customInputs[uid]) || 0;
        pctSum += pct;
        if (idx === selectedIds.length - 1) {
          return { userId: uid, amountOwed: Math.max(0, totalPaisa - allocatedPaisa) };
        }
        const p = Math.round((pct / 100) * totalPaisa);
        allocatedPaisa += p;
        return { userId: uid, amountOwed: p };
      });

      const pctDiff = +(100 - pctSum).toFixed(2);
      return {
        valid: Math.abs(pctDiff) < 0.01,
        splits,
        remainingLabel:
          Math.abs(pctDiff) < 0.01
            ? '100% matched'
            : pctDiff > 0
            ? `${pctDiff}% remaining`
            : `${Math.abs(pctDiff)}% over`
      };
    }

    return { valid: false, splits: [], remainingLabel: '' };
  }, [totalPaisa, selectedIds, splitType, customInputs]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim() || !splitCalc.valid) return;

    onSave({
      id: `exp_${Date.now()}`,
      description: description.trim(),
      amount: totalPaisa,
      paidBy,
      groupId: groupId || null,
      category,
      splitType,
      splits: splitCalc.splits,
      date: new Date().toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200/80 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Add Expense (NPR)</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
              <input
                type="text"
                required
                placeholder="e.g., Momo & Chiya"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Amount (रू NPR)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={nprInput}
                onChange={(e) => setNprInput(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-semibold tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              >
                {CATEGORIES.filter((c) => c.name !== 'Settlement').map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Paid by</label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              >
                {participants.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Group</label>
              <select
                value={groupId}
                onChange={(e) => handleGroupSelect(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              >
                <option value="">None (1-on-1)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Split Type Switcher */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Split method</label>
            <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl">
              {[
                { id: 'EQUAL', label: 'Equal' },
                { id: 'EXACT', label: 'Exact (रू)' },
                { id: 'PERCENTAGE', label: 'Percentage (%)' }
              ].map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setSplitType(t.id)}
                  className={`py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    splitType === t.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Split Members & Live Remaining Validation */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-600">Split between ({selectedIds.length})</span>
              <span
                className={`font-semibold tabular-nums ${
                  splitCalc.valid ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {splitCalc.remainingLabel}
              </span>
            </div>

            <div className="border border-slate-200/80 rounded-xl divide-y divide-slate-100 max-h-44 overflow-y-auto">
              {participants.map((p) => {
                const checked = selectedIds.includes(p.id);
                const itemSplit = splitCalc.splits.find((s) => s.userId === p.id);

                return (
                  <div key={p.id} className="flex items-center justify-between px-3.5 py-2 text-sm">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePerson(p.id)}
                        className="rounded accent-emerald-600"
                      />
                      <span className="font-medium text-slate-800">{p.name}</span>
                    </label>

                    {checked && (
                      splitType === 'EQUAL' ? (
                        <span className="text-xs font-semibold tabular-nums text-slate-600">
                          {itemSplit ? formatNPR(itemSplit.amountOwed) : 'रू 0.00'}
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0"
                            value={customInputs[p.id] || ''}
                            onChange={(e) =>
                              setCustomInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                            }
                            className="w-24 px-2.5 py-1 text-right text-xs font-semibold tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none"
                          />
                          <span className="text-xs text-slate-400 w-4">
                            {splitType === 'EXACT' ? 'रू' : '%'}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!splitCalc.valid}
              className={`px-5 py-2 text-xs font-semibold rounded-xl transition ${
                splitCalc.valid
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Save Expense
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// SETTLE UP MODAL (NPR)
// ============================================================================

function SettleModal({ isOpen, onClose, onSave, users, activeUserId, preset, defaultGroupId }) {
  const [payerId, setPayerId] = useState(activeUserId);
  const [recipientId, setRecipientId] = useState('');
  const [nprAmount, setNprAmount] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (preset) {
        setPayerId(preset.fromId);
        setRecipientId(preset.toId);
        setNprAmount((preset.amountPaisa / 100).toFixed(2));
      } else {
        setPayerId(activeUserId);
        const firstOther = users.find((u) => u.id !== activeUserId);
        setRecipientId(firstOther ? firstOther.id : '');
        setNprAmount('');
      }
    }
  }, [isOpen, preset, activeUserId, users]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const paisa = Math.round((parseFloat(nprAmount) || 0) * 100);
    if (!payerId || !recipientId || payerId === recipientId || paisa <= 0) return;

    onSave({
      id: `settle_${Date.now()}`,
      description: 'Payment Settled',
      amount: paisa,
      paidBy: payerId,
      groupId: preset?.groupId ?? defaultGroupId ?? null,
      category: 'Settlement',
      splitType: 'EXACT',
      splits: [{ userId: recipientId, amountOwed: paisa }],
      date: new Date().toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200/80">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Settle Up (NPR)</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Paid by</label>
            <select
              value={payerId}
              onChange={(e) => setPayerId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Paid to</label>
            <select
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
            >
              {users
                .filter((u) => u.id !== payerId)
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Amount (रू NPR)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
              value={nprAmount}
              onChange={(e) => setNprAmount(e.target.value)}
              className="w-full px-3.5 py-2 text-base font-bold tabular-nums bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs cursor-pointer"
            >
              Record Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// SIMPLE MODAL FOR CREATING GROUPS & ADDING FRIENDS
// ============================================================================

function SimpleCreateModal({
  isOpen,
  onClose,
  title,
  placeholder,
  users = [],
  activeUserId,
  requireMembers = false,
  withEmail = false,
  onSubmit
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmail('');
      setSelected(activeUserId ? [activeUserId] : []);
    }
  }, [isOpen, activeUserId]);

  if (!isOpen) return null;

  const toggleMember = (id) => {
    if (id === activeUserId) return;
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const canSave = name.trim().length > 0 && (!requireMembers || selected.length >= 2);

  const handleForm = (e) => {
    e.preventDefault();
    if (!canSave) return;
    onSubmit(name.trim(), email.trim(), selected);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200/80">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleForm} className="mt-4 space-y-3.5">
          <input
            type="text"
            required
            placeholder={placeholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500"
          />

          {withEmail && (
            <input
              type="email"
              placeholder="Email (optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500"
            />
          )}

          {requireMembers && (
            <div className="border border-slate-200/80 rounded-xl divide-y divide-slate-100 max-h-40 overflow-y-auto">
              {users.map((u) => (
                <label
                  key={u.id}
                  className="flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50"
                >
                  <span>{u.name}</span>
                  <input
                    type="checkbox"
                    checked={selected.includes(u.id)}
                    disabled={u.id === activeUserId}
                    onChange={() => toggleMember(u.id)}
                    className="rounded accent-emerald-600"
                  />
                </label>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition ${
                canSave
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}