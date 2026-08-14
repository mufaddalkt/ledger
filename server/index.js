import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Helper for default clean budget categories for a new user
function getDefaultBudgetCategories() {
  return [
    { id: 'b-1', category: 'Cloud & Hosting', monthlyBudget: 1500, color: '#38BDF8', icon: 'Server' },
    { id: 'b-2', category: 'Software & Tools', monthlyBudget: 800, color: '#8B5CF6', icon: 'Wrench' },
    { id: 'b-3', category: 'Marketing & Ads', monthlyBudget: 2000, color: '#FF5A1F', icon: 'Megaphone' },
    { id: 'b-4', category: 'Payroll & Contractors', monthlyBudget: 5000, color: '#10B981', icon: 'Users' },
    { id: 'b-5', category: 'Finance & Banking', monthlyBudget: 500, color: '#F59E0B', icon: 'CreditCard' },
    { id: 'b-6', category: 'Office & Travel', monthlyBudget: 600, color: '#EC4899', icon: 'Briefcase' },
  ];
}

// Database helper functions
function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = { users: {}, userData: {} };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed.users) parsed.users = {};
    if (!parsed.userData) parsed.userData = {};
    return parsed;
  } catch (err) {
    console.error('Error loading data file:', err);
    return { users: {}, userData: {} };
  }
}

function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error('Error saving data:', err);
    return false;
  }
}

// Extract current userId from request header or query
function getUserId(req) {
  const authHeader = req.headers['authorization'] || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.replace('Bearer ', '').trim();
  }
  return req.headers['x-user-id'] || req.query.userId || 'guest-user';
}

function getUserStore(data, userId) {
  if (!data.userData[userId]) {
    data.userData[userId] = {
      sales: [],
      expenses: [],
      budgets: getDefaultBudgetCategories(),
      goal: { monthlyTarget: 10000, currency: 'USD' }
    };
  }
  return data.userData[userId];
}

// REST API Endpoints

// 1. Health check & Sync
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', timestamp: new Date().toISOString() });
});

// 2. Full State for current user (starts at 0 / clean)
app.get('/api/state', (req, res) => {
  const userId = getUserId(req);
  const data = loadData();
  const store = getUserStore(data, userId);

  res.json({
    sales: store.sales || [],
    expenses: store.expenses || [],
    budgets: store.budgets || getDefaultBudgetCategories(),
    goal: store.goal || { monthlyTarget: 10000, currency: 'USD' }
  });
});

// 3. Auth Endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }

  const data = loadData();
  const user = Object.values(data.users).find(u => u.email.toLowerCase() === email.toLowerCase());

  if (user && user.password === password) {
    const { password: _, ...safeUser } = user;
    return res.json({ success: true, user: safeUser, token: user.id });
  }

  res.status(401).json({ success: false, message: 'Invalid email or password' });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, company } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password required' });
  }

  const data = loadData();
  const exists = Object.values(data.users).find(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ success: false, message: 'An account with this email already exists' });
  }

  const newUserId = 'usr-' + Date.now();
  const newUser = {
    id: newUserId,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: password,
    role: 'Founder & Owner',
    company: company?.trim() || 'My Venture',
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name.trim())}`,
    createdAt: new Date().toISOString()
  };

  data.users[newUserId] = newUser;

  // Initialize fresh, empty user data starting at 0
  data.userData[newUserId] = {
    sales: [],
    expenses: [],
    budgets: getDefaultBudgetCategories(),
    goal: { monthlyTarget: 10000, currency: 'USD' }
  };

  saveData(data);

  const { password: _, ...safeUser } = newUser;
  res.status(201).json({ success: true, user: safeUser, token: newUserId });
});

// 4. Sales CRUD (User-Scoped)
app.get('/api/sales', (req, res) => {
  const userId = getUserId(req);
  const data = loadData();
  const store = getUserStore(data, userId);
  res.json(store.sales || []);
});

app.post('/api/sales', (req, res) => {
  const userId = getUserId(req);
  const { title, amount, category, date, notes, client } = req.body;
  if (!title || amount === undefined || isNaN(Number(amount))) {
    return res.status(400).json({ error: 'Valid title and numerical amount required' });
  }

  const data = loadData();
  const store = getUserStore(data, userId);

  const newSale = {
    id: 's-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    title: String(title).trim(),
    amount: Math.abs(Number(amount)),
    category: category || 'General Sales',
    date: date || new Date().toISOString().split('T')[0],
    notes: notes || '',
    client: client || 'Direct Customer',
    createdAt: new Date().toISOString()
  };

  store.sales.unshift(newSale);
  saveData(data);
  res.status(201).json({ success: true, sale: newSale });
});

app.put('/api/sales/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  const data = loadData();
  const store = getUserStore(data, userId);

  const index = store.sales.findIndex(s => s.id === id);
  if (index === -1) return res.status(404).json({ error: 'Sale record not found' });

  store.sales[index] = {
    ...store.sales[index],
    ...req.body,
    amount: req.body.amount !== undefined ? Math.abs(Number(req.body.amount)) : store.sales[index].amount,
    id: store.sales[index].id
  };

  saveData(data);
  res.json({ success: true, sale: store.sales[index] });
});

app.delete('/api/sales/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  const data = loadData();
  const store = getUserStore(data, userId);

  const initialLen = store.sales.length;
  store.sales = store.sales.filter(s => s.id !== id);

  if (store.sales.length === initialLen) {
    return res.status(404).json({ error: 'Sale record not found' });
  }

  saveData(data);
  res.json({ success: true, message: 'Sale deleted successfully' });
});

// 5. Expenses CRUD (User-Scoped)
app.get('/api/expenses', (req, res) => {
  const userId = getUserId(req);
  const data = loadData();
  const store = getUserStore(data, userId);
  res.json(store.expenses || []);
});

app.post('/api/expenses', (req, res) => {
  const userId = getUserId(req);
  const { title, amount, category, date, vendor, paymentMethod } = req.body;
  if (!title || amount === undefined || isNaN(Number(amount))) {
    return res.status(400).json({ error: 'Valid title and numerical amount required' });
  }

  const data = loadData();
  const store = getUserStore(data, userId);

  const newExpense = {
    id: 'e-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    title: String(title).trim(),
    amount: Math.abs(Number(amount)),
    category: category || 'Miscellaneous',
    date: date || new Date().toISOString().split('T')[0],
    vendor: vendor || 'Direct Vendor',
    paymentMethod: paymentMethod || 'Corporate Card',
    createdAt: new Date().toISOString()
  };

  store.expenses.unshift(newExpense);
  saveData(data);
  res.status(201).json({ success: true, expense: newExpense });
});

app.put('/api/expenses/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  const data = loadData();
  const store = getUserStore(data, userId);

  const index = store.expenses.findIndex(e => e.id === id);
  if (index === -1) return res.status(404).json({ error: 'Expense record not found' });

  store.expenses[index] = {
    ...store.expenses[index],
    ...req.body,
    amount: req.body.amount !== undefined ? Math.abs(Number(req.body.amount)) : store.expenses[index].amount,
    id: store.expenses[index].id
  };

  saveData(data);
  res.json({ success: true, expense: store.expenses[index] });
});

app.delete('/api/expenses/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  const data = loadData();
  const store = getUserStore(data, userId);

  const initialLen = store.expenses.length;
  store.expenses = store.expenses.filter(e => e.id !== id);

  if (store.expenses.length === initialLen) {
    return res.status(404).json({ error: 'Expense record not found' });
  }

  saveData(data);
  res.json({ success: true, message: 'Expense deleted successfully' });
});

// 6. Budgets CRUD (User-Scoped)
app.get('/api/budgets', (req, res) => {
  const userId = getUserId(req);
  const data = loadData();
  const store = getUserStore(data, userId);
  res.json(store.budgets || []);
});

app.post('/api/budgets', (req, res) => {
  const userId = getUserId(req);
  const { category, monthlyBudget, color, icon } = req.body;
  if (!category || monthlyBudget === undefined) {
    return res.status(400).json({ error: 'Category and monthly budget required' });
  }

  const data = loadData();
  const store = getUserStore(data, userId);

  const newBudget = {
    id: 'b-' + Date.now(),
    category: String(category).trim(),
    monthlyBudget: Math.abs(Number(monthlyBudget)),
    color: color || '#C8FF00',
    icon: icon || 'PieChart',
  };

  store.budgets.push(newBudget);
  saveData(data);
  res.status(201).json({ success: true, budget: newBudget });
});

app.put('/api/budgets/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  const data = loadData();
  const store = getUserStore(data, userId);

  const index = store.budgets.findIndex(b => b.id === id);
  if (index === -1) return res.status(404).json({ error: 'Budget item not found' });

  store.budgets[index] = {
    ...store.budgets[index],
    ...req.body,
    monthlyBudget: req.body.monthlyBudget !== undefined ? Math.abs(Number(req.body.monthlyBudget)) : store.budgets[index].monthlyBudget,
    id: store.budgets[index].id
  };

  saveData(data);
  res.json({ success: true, budget: store.budgets[index] });
});

app.delete('/api/budgets/:id', (req, res) => {
  const userId = getUserId(req);
  const { id } = req.params;
  const data = loadData();
  const store = getUserStore(data, userId);

  store.budgets = store.budgets.filter(b => b.id !== id);
  saveData(data);
  res.json({ success: true, message: 'Budget category deleted' });
});

// 7. Goal Target & Preferences (User-Scoped)
app.get('/api/goal', (req, res) => {
  const userId = getUserId(req);
  const data = loadData();
  const store = getUserStore(data, userId);
  res.json(store.goal || { monthlyTarget: 10000, currency: 'USD' });
});

app.put('/api/goal', (req, res) => {
  const userId = getUserId(req);
  const data = loadData();
  const store = getUserStore(data, userId);

  store.goal = {
    ...store.goal,
    ...req.body,
    monthlyTarget: req.body.monthlyTarget !== undefined ? Math.abs(Number(req.body.monthlyTarget)) : (store.goal?.monthlyTarget || 10000)
  };
  saveData(data);
  res.json({ success: true, goal: store.goal });
});

// 8. Clear all user transactions (Reset user to 0)
app.post('/api/clear-data', (req, res) => {
  const userId = getUserId(req);
  const data = loadData();
  data.userData[userId] = {
    sales: [],
    expenses: [],
    budgets: getDefaultBudgetCategories(),
    goal: { monthlyTarget: 10000, currency: 'USD' }
  };
  saveData(data);
  res.json({ success: true, message: 'All transactions cleared. Fresh start initialized at 0.' });
});

app.listen(PORT, () => {
  console.log(`⚡ Ledger REST API Server running smoothly on http://localhost:${PORT}`);
});
