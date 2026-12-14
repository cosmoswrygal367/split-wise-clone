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
  { id: 'u1', name: 'Aarav', email: 'aarav@splitwiseclone.np', toneIdx: 0 },
  { id: 'u2', name: 'Nischal', email: 'nischal@splitwiseclone.np', toneIdx: 1 },
  { id: 'u3', name: 'Priya', email: 'priya@splitwiseclone.np', toneIdx: 2 },
  { id: 'u4', name: 'Sita', email: 'sita@splitwiseclone.np', toneIdx: 3 }
];

const INITIAL_GROUPS = [
  { id: 'g1', name: 'Pokhara Weekend Trip', members: ['u1', 'u2', 'u3', 'u4'] },
  { id: 'g2', name: 'Thimi Flatmates', members: ['u1', 'u2', 'u4'] },
  { id: 'g3', name: 'Evening Hangouts', members: ['u1', 'u3', 'u4'] }
];

const INITIAL_EXPENSES = [
  {
    id: 'e1',
    description: 'Momo & Chiya',
    amount: 45000,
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
    amount: 360000,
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
    amount: 480000,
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
    amount: 300000,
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
    amount: 2400000,
    paidBy: 'u1',
    groupId: 'g2',
    category: 'Rent',
    splitType: 'PERCENTAGE',
    splits: [
      { userId: 'u1', amountOwed: 960000 },
      { userId: 'u2', amountOwed: 720000 },
      { userId: 'u4', amountOwed: 720000 }
    ],
    date: '2026-12-02T09:00:00Z'
  },
  {
    id: 'e6',
    description: 'Coffee & Bakery Break',
    amount: 120000,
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
// HELPERS
// ============================================================================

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
      const saved = localStorage.getItem('splitwise_clone_npr_users');
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });

  const [groups, setGroups] = useState(() => {
    try {
      const saved = localStorage.getItem('splitwise_clone_npr_groups');
      return saved ? JSON.parse(saved) : INITIAL_GROUPS;
    } catch {
      return INITIAL_GROUPS;
    }
  });

  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('splitwise_clone_npr_expenses');
      return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  const [activeUserId, setActiveUserId] = useState(() => {
    return localStorage.getItem('splitwise_clone_npr_active_user') || 'u1';
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedGroupId, setSelectedGroupId] = useState('g1');
  const [friendFilterId, setFriendFilterId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [settlePreset, setSettlePreset] = useState(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem('splitwise_clone_npr_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('splitwise_clone_npr_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('splitwise_clone_npr_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('splitwise_clone_npr_active_user', activeUserId);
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

  const summary = useMemo(() => {
    const pairwise = {};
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

    users.forEach((u) => {
      if (u.id === activeUserId) return;
      const net = pairwise[u.id] || 0;
      if (net > 0) owedToYou += net;
      if (net < 0) youOwe += Math.abs(net);
      friends.push({ user: userMap[u.id], net });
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
  }, [expenses, activeUserId, users, userMap]);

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
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@splitwiseclone.np`,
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
      {notice && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="bg-white/90 backdrop-blur border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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
                  Splitwise Clone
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

          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 rounded-xl transition">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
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
                activeTab === tab.id ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {activeTab === 'overview' && (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs">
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

              <div className="bg-rose-50/50 rounded-2xl p-5 border border-rose-100 shadow-xs">
                <p className="text-xs font-medium text-rose-700/80">You Owe</p>
                <p className="text-2xl font-bold tabular-nums text-rose-600 mt-1">
                  {formatNPR(summary.youOwe)}
                </p>
                <p className="text-xs text-rose-600/60 mt-1">Pending payments</p>
              </div>

              <div className="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100 shadow-xs">
                <p className="text-xs font-medium text-emerald-700/80">Owed to You</p>
                <p className="text-2xl font-bold tabular-nums text-emerald-600 mt-1">
                  {formatNPR(summary.owedToYou)}
                </p>
                <p className="text-xs text-emerald-600/60 mt-1">To be collected</p>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 space-y-5">
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs">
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

                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs">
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

              <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/70 shadow-xs">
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
                              <p className="text-xs text-slate-500 mt-0.5">
                                {iPaid ? 'You paid' : `${payer?.name} paid`} {formatNPR(item.amount)} •{' '}
                                {new Date(item.date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <p
                                className={`text-sm font-bold tabular-nums ${
                                  impact > 0
                                    ? 'text-emerald-600'
                                    : impact < 0
                                    ? 'text-rose-600'
                                    : 'text-slate-500'
                                }`}
                              >
                                {impact > 0
                                  ? `+${formatNPR(impact)}`
                                  : impact < 0
                                  ? `-${formatNPR(Math.abs(impact))}`
                                  : formatNPR(0)}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {impact > 0 ? 'you lent' : impact < 0 ? 'you borrowed' : 'settled'}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDeleteExpense(item.id)}
                              title="Delete expense"
                              className="p-1.5 text-slate-300 hover:text-rose-600 rounded-lg opacity-0 group-hover:opacity-100 transition cursor-pointer"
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

        {activeTab === 'groups' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">All Groups</h2>
                <button
                  onClick={() => setIsGroupModalOpen(true)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> New Group
                </button>
              </div>

              <div className="space-y-1.5">
                {groups.map((grp) => {
                  const active = selectedGroup?.id === grp.id;
                  return (
                    <button
                      key={grp.id}
                      onClick={() => setSelectedGroupId(grp.id)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl transition cursor-pointer ${
                        active
                          ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <p className="text-sm font-semibold">{grp.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {grp.members.map((id) => userMap[id]?.name).join(', ')}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedGroup && (
              <div className="lg:col-span-8 space-y-5">
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/70 shadow-xs flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{selectedGroup.name}</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Members: {selectedGroup.members.map((id) => userMap[id]?.name).join(', ')}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsAddOpen(true)}
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Group Expense
                  </button>
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/70 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-800 mb-3">
                    Simplified Group Settlements
                  </h3>
                  {groupDetail.transfers.length === 0 ? (
                    <p className="text-xs text-slate-500">Everyone in this group is settled up!</p>
                  ) : (
                    <div className="space-y-2.5">
                      {groupDetail.transfers.map((tx, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/60"
                        >
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-semibold text-slate-800">
                              {userMap[tx.from]?.name}
                            </span>
                            <span className="text-xs text-slate-400">pays</span>
                            <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="font-semibold text-slate-800">
                              {userMap[tx.to]?.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold tabular-nums text-emerald-600">
                              {formatNPR(tx.amount)}
                            </span>
                            <button
                              onClick={() =>
                                triggerSettle(tx.from, tx.to, tx.amount, selectedGroup.id)
                              }
                              className="text-xs font-semibold bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg cursor-pointer"
                            >
                              Settle
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/70 shadow-xs">
                  <h3 className="text-sm font-semibold text-slate-800 mb-3">Group Expenses</h3>
                  <div className="divide-y divide-slate-100">
                    {groupDetail.expenses.map((exp) => (
                      <div key={exp.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{exp.description}</p>
                          <p className="text-xs text-slate-500">
                            Paid by {userMap[exp.paidBy]?.name} • {exp.splitType}
                          </p>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-slate-900">
                          {formatNPR(exp.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === 'friends' && (
          <section className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Friends & Balances</h2>
                <p className="text-xs text-slate-500">Manage contacts and settle 1-on-1 balances</p>
              </div>
              <button
                onClick={() => setIsFriendModalOpen(true)}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
              >
                <UserPlus className="w-4 h-4" /> Add Friend
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {summary.friends.map(({ user: friend, net }) => (
                <div
                  key={friend.id}
                  className="p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${friend.tone}`}
                    >
                      {getInitials(friend.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{friend.name}</p>
                      <p className="text-xs text-slate-400 truncate">{friend.email}</p>
                      <p
                        className={`text-xs font-semibold tabular-nums mt-1 ${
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
                          : 'Settled up'}
                      </p>
                    </div>
                  </div>
                  {net !== 0 && (
                    <button
                      onClick={() =>
                        triggerSettle(
                          net < 0 ? activeUserId : friend.id,
                          net < 0 ? friend.id : activeUserId,
                          Math.abs(net)
                        )
                      }
                      className="text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl cursor-pointer shrink-0"
                    >
                      Settle
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'spending' && (
          <section className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Your Spending Breakdown</h2>
                <p className="text-xs text-slate-500">
                  Total share across non-settlement expenses
                </p>
              </div>
              <span className="text-xl font-bold tabular-nums text-slate-900">
                {formatNPR(summary.totalSpent)}
              </span>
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
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-slate-500" />
                        <span className="font-medium text-slate-800">{cat.name}</span>
                        <span className="text-xs text-slate-400">({pct}%)</span>
                      </div>
                      <span className="font-semibold tabular-nums text-slate-900">
                        {formatNPR(spent)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${cat.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {isAddOpen && (
        <AddExpenseModal
          users={users}
          groups={groups}
          activeUserId={activeUserId}
          defaultGroupId={activeTab === 'groups' ? selectedGroup?.id || '' : ''}
          onClose={() => setIsAddOpen(false)}
          onSave={handleSaveExpense}
        />
      )}

      {isSettleOpen && (
        <SettleUpModal
          users={users}
          groups={groups}
          activeUserId={activeUserId}
          preset={settlePreset}
          onClose={() => setIsSettleOpen(false)}
          onSave={handleSaveExpense}
        />
      )}

      {isGroupModalOpen && (
        <CreateGroupModal
          users={users}
          activeUserId={activeUserId}
          onClose={() => setIsGroupModalOpen(false)}
          onCreate={handleCreateGroup}
        />
      )}

      {isFriendModalOpen && (
        <AddFriendModal
          onClose={() => setIsFriendModalOpen(false)}
          onAdd={handleAddFriend}
        />
      )}
    </div>
  );
}

// ============================================================================
// MODAL COMPONENTS
// ============================================================================

function AddExpenseModal({ users, groups, activeUserId, defaultGroupId, onClose, onSave }) {
  const [description, setDescription] = useState('');
  const [amountRupees, setAmountRupees] = useState('');
  const [category, setCategory] = useState('Food');
  const [groupId, setGroupId] = useState(defaultGroupId);
  const [paidBy, setPaidBy] = useState(activeUserId);
  const [splitType, setSplitType] = useState('EQUAL');
  const [selectedIds, setSelectedIds] = useState(users.map((u) => u.id));
  const [customInputs, setCustomInputs] = useState({});
  const [error, setError] = useState('');

  const activeGroup = groups.find((g) => g.id === groupId);
  const participants = activeGroup
    ? users.filter((u) => activeGroup.members.includes(u.id))
    : users;

  useEffect(() => {
    setSelectedIds(participants.map((p) => p.id));
    setCustomInputs({});
  }, [groupId]);

  const toggleUser = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const totalPaisa = Math.round(parseFloat(amountRupees) * 100);
    if (!totalPaisa || totalPaisa <= 0) return setError('Enter a valid NPR amount.');
    if (selectedIds.length === 0) return setError('Select at least one person.');

    let splits = [];

    if (splitType === 'EQUAL') {
      const base = Math.floor(totalPaisa / selectedIds.length);
      let rem = totalPaisa % selectedIds.length;
      splits = selectedIds.map((uid) => {
        const extra = rem > 0 ? 1 : 0;
        if (rem > 0) rem--;
        return { userId: uid, amountOwed: base + extra };
      });
    } else if (splitType === 'EXACT') {
      let sum = 0;
      splits = selectedIds.map((uid) => {
        const paisa = Math.round((parseFloat(customInputs[uid]) || 0) * 100);
        sum += paisa;
        return { userId: uid, amountOwed: paisa };
      });
      if (sum !== totalPaisa) {
        return setError(
          `Split total (${formatNPR(sum)}) must equal ${formatNPR(totalPaisa)}.`
        );
      }
    } else if (splitType === 'PERCENTAGE') {
      let totalPct = 0;
      let allocated = 0;
      splits = selectedIds.map((uid, idx) => {
        const pct = parseFloat(customInputs[uid]) || 0;
        totalPct += pct;
        if (idx === selectedIds.length - 1) {
          return { userId: uid, amountOwed: totalPaisa - allocated };
        }
        const paisa = Math.round((pct / 100) * totalPaisa);
        allocated += paisa;
        return { userId: uid, amountOwed: paisa };
      });
      if (Math.abs(totalPct - 100) > 0.01) {
        return setError(`Percentages (${totalPct}%) must equal 100%.`);
      }
    }

    onSave({
      id: `e_${Date.now()}`,
      description: description.trim(),
      amount: totalPaisa,
      paidBy,
      groupId: groupId || null,
      category,
      splitType,
      splits,
      date: new Date().toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-base font-bold text-slate-900">Add NPR Expense</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 text-rose-600 text-xs font-medium p-3 rounded-xl mb-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Group</label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            >
              <option value="">No Group (1-on-1)</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <input
                type="text"
                required
                placeholder="e.g., Dal Bhat, Taxi"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Amount (रू)
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={amountRupees}
                onChange={(e) => setAmountRupees(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                {CATEGORIES.filter((c) => c.name !== 'Settlement').map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Paid By</label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Split Type</label>
            <div className="grid grid-cols-3 gap-2">
              {['EQUAL', 'EXACT', 'PERCENTAGE'].map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setSplitType(type)}
                  className={`py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                    splitType === type
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Split Between
            </label>
            <div className="space-y-2 border border-slate-200 rounded-xl p-3 max-h-40 overflow-y-auto">
              {participants.map((p) => {
                const checked = selectedIds.includes(p.id);
                return (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleUser(p.id)}
                        className="accent-emerald-600"
                      />
                      <span>{p.name}</span>
                    </label>
                    {checked && splitType !== 'EQUAL' && (
                      <input
                        type="number"
                        step="0.01"
                        placeholder={splitType === 'EXACT' ? 'रू' : '%'}
                        value={customInputs[p.id] || ''}
                        onChange={(e) =>
                          setCustomInputs({ ...customInputs, [p.id]: e.target.value })
                        }
                        className="w-24 border border-slate-200 rounded-lg px-2 py-1 text-right text-xs"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            Save Expense
          </button>
        </form>
      </div>
    </div>
  );
}

function SettleUpModal({ users, groups, activeUserId, preset, onClose, onSave }) {
  const [payerId, setPayerId] = useState(preset?.fromId || activeUserId);
  const [recipientId, setRecipientId] = useState(
    preset?.toId || users.find((u) => u.id !== activeUserId)?.id || ''
  );
  const [amountRupees, setAmountRupees] = useState(
    preset?.amountPaisa ? (preset.amountPaisa / 100).toFixed(2) : ''
  );
  const [groupId, setGroupId] = useState(preset?.groupId || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const paisa = Math.round(parseFloat(amountRupees) * 100);
    if (!payerId || !recipientId || payerId === recipientId || !paisa || paisa <= 0) return;

    onSave({
      id: `s_${Date.now()}`,
      description: 'Settlement Payment',
      amount: paisa,
      paidBy: payerId,
      groupId: groupId || null,
      category: 'Settlement',
      splitType: 'EXACT',
      splits: [{ userId: recipientId, amountOwed: paisa }],
      date: new Date().toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-base font-bold text-slate-900">Record NPR Settlement</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Payer</label>
              <select
                value={payerId}
                onChange={(e) => setPayerId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Recipient</label>
              <select
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (रू)</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={amountRupees}
              onChange={(e) => setAmountRupees(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Group (Optional)
            </label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            >
              <option value="">General (All Balances)</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            Record Payment
          </button>
        </form>
      </div>
    </div>
  );
}

function CreateGroupModal({ users, activeUserId, onClose, onCreate }) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState([activeUserId]);

  const toggleMember = (id) => {
    setMembers((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || members.length < 2) return;
    onCreate(name.trim(), members);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-base font-bold text-slate-900">Create Group</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Group Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Mustang Trip"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Select Members (min 2)
            </label>
            <div className="space-y-2 border border-slate-200 rounded-xl p-3">
              {users.map((u) => (
                <label key={u.id} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={members.includes(u.id)}
                    onChange={() => toggleMember(u.id)}
                    className="accent-emerald-600"
                  />
                  <span>{u.name}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            Create Group
          </button>
        </form>
      </div>
    </div>
  );
}

function AddFriendModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name, email);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-base font-bold text-slate-900">Add Friend</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Bikash"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email (Optional)
            </label>
            <input
              type="email"
              placeholder="bikash@splitwiseclone.np"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm transition cursor-pointer"
          >
            Add Friend
          </button>
        </form>
      </div>
    </div>
  );
}