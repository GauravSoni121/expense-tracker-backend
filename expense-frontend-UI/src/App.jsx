import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Receipt, Tags, ChartNoAxesCombined,
  Wallet, Plus, Search, Pencil, Trash2, X, Menu,
  ArrowUpRight, CalendarDays,
  TrendingUp, RefreshCw
} from "lucide-react";

import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

import {
  getExpenses, createExpense, updateExpense, deleteExpense
} from "./api/expenseApi";

import {
  getCategories, createCategory, updateCategory, deleteCategory
} from "./api/categoryApi";

const COLORS = ["#10b981", "#6366f1", "#f59e0b", "#ec4899", "#0ea5e9", "#8b5cf6"];


const readCache = (key) => {
  try {
    const cached = localStorage.getItem(key);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

const saveCache = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.warn("Cache storage unavailable:", error);
  }
};


const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(value || 0));

const today = () => new Date().toISOString().slice(0, 10);

function App() {
  const [page, setPage] = useState("Dashboard");

const [expenses, setExpenses] = useState(
    () => readCache("expenseflow_expenses") ?? []
  );

  const [categories, setCategories] = useState(
    () => readCache("expenseflow_categories") ?? []
  );

  const [loading, setLoading] = useState(() =>
    readCache("expenseflow_expenses") === null ||
    readCache("expenseflow_categories") === null
  );

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [refresh, setRefresh] = useState(0);


const loadData = async () => {
  setError("");

  try {
    const [expenseResponse, categoryResponse] = await Promise.all([
      getExpenses(),
      getCategories()
    ]);

    const latestExpenses = expenseResponse.data || [];
    const latestCategories = categoryResponse.data || [];

    setExpenses(latestExpenses);
    setCategories(latestCategories);

    saveCache("expenseflow_expenses", latestExpenses);
    saveCache("expenseflow_categories", latestCategories);

  } catch (err) {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Unable to connect to backend."
    );
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    loadData();
  }, [refresh]);

  const currentMonth = today().slice(0, 7);

  const monthlyExpenses = expenses.filter(
    e => e.expenseDate?.slice(0, 7) === currentMonth
  );

  const totalSpent = expenses.reduce(
    (sum, e) => sum + Number(e.amount || 0), 0
  );

  const monthTotal = monthlyExpenses.reduce(
    (sum, e) => sum + Number(e.amount || 0), 0
  );

  const average = expenses.length ? totalSpent / expenses.length : 0;

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e =>
      `${e.description || ""} ${e.categoryDto?.name || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [expenses, search]);

  const categoryData = categories.map((category) => ({
    name: category.name,
    value: expenses
      .filter(e => e.categoryDto?.id === category.id)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0)
  })).filter(item => item.value > 0);

  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.toISOString().slice(0, 7);

    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      amount: expenses
        .filter(e => e.expenseDate?.slice(0, 7) === month)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0)
    };
  });

  const refreshData = () => setRefresh(v => v + 1);

  const handleExpenseSave = async (data, id) => {
    if (id) await updateExpense(id, data);
    else await createExpense(data);

    setModal(null);
    refreshData();
  };

  const handleCategorySave = async (data, id) => {
    if (id) await updateCategory(id, data);
    else await createCategory(data);

    setModal(null);
    refreshData();
  };

  const handleExpenseDelete = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      await deleteExpense(id);
      refreshData();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const handleCategoryDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;

    try {
      await deleteCategory(id);
      refreshData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Could not delete category. Check whether expenses use it."
      );
    }
  };

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Expenses", icon: Receipt },
    { name: "Categories", icon: Tags },
    { name: "Analytics", icon: ChartNoAxesCombined }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {mobileMenu && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`fixed lg:static z-40 inset-y-0 left-0 w-64 bg-slate-950 text-white flex flex-col transition-transform ${mobileMenu ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="px-6 py-7 flex items-center gap-3">
          <div className="bg-emerald-400 text-slate-950 p-2 rounded-xl">
            <Wallet size={23}/>
          </div>
          <div>
            <h1 className="font-bold text-lg">ExpenseFlow</h1>
            <p className="text-xs text-slate-400">Personal Finance</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setMobileMenu(false)}>
            <X/>
          </button>
        </div>

        <p className="px-6 mt-5 mb-3 text-xs uppercase tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="px-3 space-y-2">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => {
                  setPage(item.name);
                  setMobileMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                  page === item.name
                    ? "bg-emerald-400 text-slate-950 font-semibold"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19}/>
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-5">
          <div className="rounded-2xl bg-slate-900 p-4">
            <Wallet className="text-emerald-400 mb-3"/>
            <p className="text-sm font-semibold">Track your money</p>
            <p className="text-xs text-slate-400 mt-1">
              Understand where every rupee goes.
            </p>
          </div>
          <p className="text-center text-xs text-slate-600 mt-5">
            ExpenseFlow © 2026
          </p>
        </div>
      </aside>

      <main className="flex-1 min-w-0">

        <header className="bg-white border-b border-slate-200 px-5 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden" onClick={() => setMobileMenu(true)}>
              <Menu/>
            </button>
            <div>
              <h2 className="font-bold text-xl text-slate-900">{page}</h2>
              <p className="text-xs text-slate-500 mt-1">
                Manage your personal finances
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={refreshData}
              className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100"
              title="Refresh"
            >
              <RefreshCw size={18}/>
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-slate-100 p-2 rounded-xl">
              <div className="bg-emerald-500 text-white rounded-full w-8 h-8 flex items-center justify-center font-bold">
                U
              </div>
              <span className="text-sm font-medium pr-2">User</span>
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8 max-w-7xl mx-auto">

          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-50 text-red-700 border border-red-200 text-sm">
              <strong>Backend connection error:</strong> {error}
              <p className="mt-1">Check whether Spring Boot is running and the API URL is correct.</p>
              <button onClick={refreshData} className="underline mt-2">Try again</button>
            </div>
          )}

          {loading ? (
            <div className="py-24 text-center text-slate-500">
              Loading your financial data...
            </div>
          ) : (
            <>
              {page === "Dashboard" && (
                <Dashboard
                  expenses={expenses}
                  totalSpent={totalSpent}
                  monthTotal={monthTotal}
                  average={average}
                  monthlyData={monthlyData}
                  categoryData={categoryData}
                  onAdd={() => setModal({ type: "expense" })}
                  onNavigate={setPage}
                />
              )}

              {page === "Expenses" && (
                <ExpensesPage
                  expenses={filteredExpenses}
                  search={search}
                  setSearch={setSearch}
                  onAdd={() => setModal({ type: "expense" })}
                  onEdit={e => setModal({ type: "expense", item: e })}
                  onDelete={handleExpenseDelete}
                />
              )}

              {page === "Categories" && (
                <CategoriesPage
                  categories={categories}
                  onAdd={() => setModal({ type: "category" })}
                  onEdit={c => setModal({ type: "category", item: c })}
                  onDelete={handleCategoryDelete}
                />
              )}

              {page === "Analytics" && (
                <AnalyticsPage
                  monthlyData={monthlyData}
                  categoryData={categoryData}
                  totalSpent={totalSpent}
                />
              )}
            </>
          )}
        </div>
      </main>

      {modal && (
        <Modal
          modal={modal}
          categories={categories}
          onClose={() => setModal(null)}
          onExpenseSave={handleExpenseSave}
          onCategorySave={handleCategorySave}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold mt-3 text-slate-900">
            {value}
          </h3>
          <p className="text-xs text-slate-400 mt-2">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={21}/>
        </div>
      </div>
    </div>
  );
}

function Dashboard({
  expenses, totalSpent, monthTotal, average,
  monthlyData, categoryData, onAdd, onNavigate
}) {
  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Financial Overview</h2>
          <p className="text-sm text-slate-500 mt-1">
            Here's what's happening with your money.
          </p>
        </div>
        <button onClick={onAdd} className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold">
          <Plus size={19}/> Add Expense
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Expenses" value={money(totalSpent)} subtitle="All recorded expenses" icon={Wallet} color="bg-emerald-50 text-emerald-600"/>
        <StatCard title="This Month" value={money(monthTotal)} subtitle="Current month spending" icon={CalendarDays} color="bg-blue-50 text-blue-600"/>
        <StatCard title="Transactions" value={expenses.length} subtitle="Total recorded entries" icon={Receipt} color="bg-violet-50 text-violet-600"/>
        <StatCard title="Average Expense" value={money(average)} subtitle="Per transaction" icon={TrendingUp} color="bg-amber-50 text-amber-600"/>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-bold text-lg">Monthly Spending</h3>
          <p className="text-xs text-slate-500 mt-1">Last six months</p>
          <div className="h-72 mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                <XAxis dataKey="month"/>
                <YAxis/>
                <Tooltip formatter={v => money(v)}/>
                <Bar dataKey="amount" fill="#10b981" radius={[7,7,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-bold text-lg">Category Breakdown</h3>
          <p className="text-xs text-slate-500 mt-1">Spending by category</p>
          {categoryData.length ? (
            <>
              <div className="h-64 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={95} paddingAngle={4}>
                      {categoryData.map((entry, i) => (
                        <Cell key={entry.name} fill={COLORS[i % COLORS.length]}/>
                      ))}
                    </Pie>
                    <Tooltip formatter={v => money(v)}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {categoryData.map((c, i) => (
                  <div key={c.name} className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }}/>
                      {c.name}
                    </span>
                    <strong>{money(c.value)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-center text-slate-400 py-20 text-sm">No category data available</p>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="font-bold text-lg">Recent Transactions</h3>
            <p className="text-xs text-slate-500 mt-1">Latest recorded expenses</p>
          </div>
          <button onClick={() => onNavigate("Expenses")} className="text-sm text-emerald-600 font-semibold">
            View all <ArrowUpRight size={15} className="inline"/>
          </button>
        </div>
        <ExpenseTable expenses={[...expenses].sort((a,b) => (b.expenseDate || "").localeCompare(a.expenseDate || "")).slice(0,5)}/>
      </div>
    </div>
  );
}

function ExpenseTable({ expenses, onEdit, onDelete }) {
  if (!expenses.length) {
    return <p className="text-center text-slate-400 py-12">No expenses found. Add your first expense.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="text-slate-400 border-b border-slate-100">
            <th className="py-3 px-3 font-medium">Description</th>
            <th className="py-3 px-3 font-medium">Category</th>
            <th className="py-3 px-3 font-medium">Date</th>
            <th className="py-3 px-3 font-medium text-right">Amount</th>
            {onEdit && <th className="py-3 px-3 font-medium text-center">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {expenses.map(e => (
            <tr key={e.id} className="border-b border-slate-50 hover:bg-slate-50">
              <td className="py-4 px-3 font-medium text-slate-800">{e.description || "Expense"}</td>
              <td className="py-4 px-3">
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs">
                  {e.categoryDto?.name || "Uncategorized"}
                </span>
              </td>
              <td className="py-4 px-3 text-slate-500">{e.expenseDate || "—"}</td>
              <td className="py-4 px-3 text-right font-bold">{money(e.amount)}</td>
              {onEdit && (
                <td className="py-4 px-3">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => onEdit(e)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil size={16}/></button>
                    <button onClick={() => onDelete(e.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16}/></button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExpensesPage({ expenses, search, setSearch, onAdd, onEdit, onDelete }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">All Transactions</h2>
          <p className="text-sm text-slate-500 mt-1">Manage your expenses</p>
        </div>
        <button onClick={onAdd} className="bg-emerald-500 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2">
          <Plus size={18}/> Add Expense
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4">
        <div className="relative mb-5">
          <Search className="absolute left-3 top-3 text-slate-400" size={18}/>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search description or category..." className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl"/>
        </div>
        <ExpenseTable expenses={expenses} onEdit={onEdit} onDelete={onDelete}/>
      </div>
    </div>
  );
}

function CategoriesPage({ categories, onAdd, onEdit, onDelete }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <div>
          <h2 className="text-xl font-bold">Expense Categories</h2>
          <p className="text-sm text-slate-500 mt-1">Organize your spending</p>
        </div>
        <button onClick={onAdd} className="bg-emerald-500 text-white px-4 py-3 rounded-xl flex items-center gap-2">
          <Plus size={18}/> Add Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center text-slate-400">No categories created yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {categories.map((c, i) => (
            <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl" style={{ background: `${COLORS[i % COLORS.length]}18`, color: COLORS[i % COLORS.length] }}>
                  <Tags size={22}/>
                </div>
                <div>
                  <h3 className="font-semibold">{c.name}</h3>
                  <p className="text-xs text-slate-400">Category #{c.id}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => onEdit(c)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil size={17}/></button>
                <button onClick={() => onDelete(c.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={17}/></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AnalyticsPage({ monthlyData, categoryData, totalSpent }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Expense Analytics</h2>
        <p className="text-sm text-slate-500 mt-1">Understand your spending patterns</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <p className="text-sm text-slate-500">Total recorded spending</p>
        <h3 className="text-3xl font-bold mt-2">{money(totalSpent)}</h3>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-bold mb-5">Monthly Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                <XAxis dataKey="month"/>
                <YAxis/>
                <Tooltip formatter={v => money(v)}/>
                <Bar dataKey="amount" fill="#6366f1" radius={[7,7,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-bold mb-5">Category Spending</h3>
          {categoryData.length ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={110} label>
                    {categoryData.map((c, i) => (
                      <Cell key={c.name} fill={COLORS[i % COLORS.length]}/>
                    ))}
                  </Pie>
                  <Tooltip formatter={v => money(v)}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="text-center text-slate-400 py-24">No analytics available yet.</p>}
        </div>
      </div>
    </div>
  );
}

function Modal({ modal, categories, onClose, onExpenseSave, onCategorySave }) {
  const isExpense = modal.type === "expense";
  const item = modal.item;

  const [form, setForm] = useState(
    isExpense
      ? {
          amount: item?.amount ?? "",
          description: item?.description ?? "",
          expenseDate: item?.expenseDate ?? today(),
          categoryId: item?.categoryDto?.id ?? ""
        }
      : { name: item?.name ?? "" }
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError("");

    if (isExpense && (!form.amount || Number(form.amount) <= 0)) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    if (isExpense && !form.categoryId) {
      setError("Please select a category.");
      return;
    }

    try {
      setSaving(true);

      if (isExpense) {
        const selected = categories.find(c => String(c.id) === String(form.categoryId));

        await onExpenseSave({
          amount: Number(form.amount),
          description: form.description.trim(),
          expenseDate: form.expenseDate,
          categoryDto: {
            id: selected.id,
            name: selected.name
          }
        }, item?.id);
      } else {
        if (!form.name.trim()) {
          setError("Category name is required.");
          return;
        }

        await onCategorySave({ name: form.name.trim() }, item?.id);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to save data.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
        <div className="p-5 border-b flex justify-between items-center">
          <div>
            <h2 className="font-bold text-lg">
              {item ? "Update" : "Add"} {isExpense ? "Expense" : "Category"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">Enter the details below</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg"><X/></button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-4">
          {isExpense ? (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">Amount (₹)</label>
                <input type="number" min="0.01" step="0.01" name="amount" value={form.amount} onChange={change} required placeholder="Enter amount" className="w-full border border-slate-200 rounded-xl p-3"/>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <input name="description" value={form.description} onChange={change} required placeholder="e.g. Grocery shopping" className="w-full border border-slate-200 rounded-xl p-3"/>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Expense Date</label>
                <input type="date" name="expenseDate" value={form.expenseDate} onChange={change} required className="w-full border border-slate-200 rounded-xl p-3"/>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select name="categoryId" value={form.categoryId} onChange={change} required className="w-full border border-slate-200 rounded-xl p-3 bg-white">
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {categories.length === 0 && <p className="text-xs text-red-500 mt-2">Create a category before adding an expense.</p>}
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-2">Category Name</label>
              <input name="name" value={form.name} onChange={change} required placeholder="e.g. Food" className="w-full border border-slate-200 rounded-xl p-3"/>
            </div>
          )}

          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}

          <div className="flex gap-3 pt-3">
            <button type="button" onClick={onClose} className="flex-1 border border-slate-200 rounded-xl py-3">Cancel</button>
            <button type="submit" disabled={saving || (isExpense && !categories.length)} className="flex-1 bg-emerald-500 text-white rounded-xl py-3 font-semibold disabled:opacity-50">
              {saving ? "Saving..." : item ? "Update" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
