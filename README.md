# ⚡ Ledger — Business Budgeting & Sales Command Center

**Ledger** is a high-velocity business finance web application built for real-time tracking of daily sales, operational expenses, dynamic budget re-allocations, and monthly revenue targets.

Designed with a dark-mode-first aesthetic inspired by high-end fintech platforms (Stripe Dashboard, Mercury, Ramp) featuring Electric Lime (`#C8FF00`) accents, frosted glass panels (`backdrop-filter: blur(16px)`), kinetic typography count-ups, interactive SVG visualizations, and full user data isolation.

---

## ✨ Features

- **Command Center Dashboard:**
  - Today's Sales hero metric with ease-out kinetic number count-up and delta vs. yesterday.
  - Monthly Goal Progress Liquid Gauge with milestone markers and celebratory confetti.
  - Smooth self-drawing SVG Bézier curve Area Chart with crosshair tracking (7D, 30D, 90D, YTD).
  - Segment-expanding interactive Expense Donut chart with real-time budget utilization.
  - Staggered activity feed with quick search and inline editing/deletion with Undo alerts.
  - Smart Voice-of-Data insights summary cards.

- **Dynamic Budget Planner:**
  - Drag-and-adjust category sliders with real-time math recalculations.
  - Category spending alerts and over-budget warnings.

- **Financial Analytics & Reports:**
  - 12-month comparative inflow vs. outflow visualizer.
  - Operating profit margins, run-rates, and 1-click **CSV Dataset Export**.

- **Multi-Currency Support:**
  - Native support for **INR (₹ - Indian Rupee)**, **USD ($)**, **EUR (€)**, **GBP (£)**, **AED**, **JPY (¥)**, **CAD (CA$)**, **AUD (A$)**, **SGD (S$)**, and **CHF**.
  - Fast currency switcher in top navigation bar.

- **Power-User Micro-Interactions:**
  - Global **Command Palette (`Cmd+K` / `Ctrl+K`)** for fast navigation and instant transaction logging.
  - Web Audio API synthetic micro-haptic sound effects (toggleable).

- **Dual-Backend Persistence:**
  - Express.js REST API with user-scoped persistence.
  - PHP / PDO / MySQL alternative gateway scripts in `/backend-php/`.

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)

### Installation
```bash
# Clone the repository
git clone https://github.com/mufaddalkt/ledger.git
cd ledger

# Install dependencies
npm install

# Start both REST API server and Vite dev server
npm run dev
```

The webapp will be live at `http://localhost:5173/` and the backend API at `http://localhost:3001/`.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Canvas Confetti
- **Audio:** Web Audio API Micro-Haptics
- **Backend:** Node.js Express REST API & PHP/PDO MySQL Gateway
