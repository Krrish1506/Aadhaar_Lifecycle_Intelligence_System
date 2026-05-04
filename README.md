# 🛡️ ALIS: Aadhaar Lifecycle Intelligence System 📈

> **A production-grade, AI-powered governance platform for Aadhaar lifecycle management, fraud detection, and resource optimization.**

---

## 🤔 What Is This Project?

Imagine managing the digital identities of **1.3 billion people**. Every day, millions of people update their address, register new phone numbers, or enroll for the first time. 

- How do you spot a **fraudulent update** in an ocean of data?
- How do you know **which district needs more machines** next month?
- How do you ensure a citizen's request doesn't get lost in bureaucracy?

This tool acts like an **intelligent AI superintendent** for the Aadhaar network. It provides a unified dashboard that:

- ✅ Allows **Citizens** to easily submit and track change requests.
- 🟢 Helps **Operators** process requests quickly and accurately.
- 🔴 Gives **Administrators** a "God-View" of the entire country, using AI to flag fraud and predict resource demands.

---

## 🖥️ What Does It Look Like?

The interface is built with a modern, glassmorphic design system that feels premium and responsive.

Depending on who logs in, the dashboard adapts:

*   **Citizen View:** A visual timeline of your Aadhaar history and a clean form to request changes.
*   **Operator View:** A live "Pending Requests Queue" and performance gauges.
*   **Admin View:** Advanced charts, heatmaps, and AI anomaly alerts. 

```
[ ALIS PORTAL ] ──────────────────────────────────────────

  👤 Citizen Profile            🔴 AI Fraud Alerts
  Aadhaar: XXXX-XXXX-9012      District: Mumbai West
  Status: Active               Score: 0.89 ⚠️ HIGH RISK

  [ Download PDF History ]     [ View Analytics ]
──────────────────────────────────────────────────────────
```

---

## 📖 Real-World Context — Why Does This Matter?

This project was built to solve massive, real-world bureaucratic bottlenecks.

### What is the problem?
Currently, UIDAI processes millions of Aadhaar-related events each year. However, without a centralized intelligence layer, fraud patterns go unnoticed, and regional enrollment centers face massive unpredictable queues.

### What is the solution?
ALIS analyzes **4.8 million records** using 4 Machine Learning models to surface actionable insights. 

### What's the impact?
> By detecting fraud early and predicting where citizens will need the most help, ALIS could save an estimated **₹420 Crore annually** while making the process 60% faster for the average citizen.

---

## ⚙️ How Does It Work? (Simple Explanation)

```
Citizen submits an address change
         ↓
Request appears on the Operator's Dashboard
         ↓
Operator verifies the documents and clicks "Submit to Admin"
         ↓
The ALIS AI Engine checks the request for anomalous/fraudulent patterns
         ↓
Admin reviews the AI score and clicks "Approve"
         ↓
Citizen's timeline is updated instantly
```

Behind the scenes, the system uses a **FastAPI Python backend** to run advanced machine learning models (like Isolation Forests) in under 200 milliseconds, serving data to a blazing-fast **React frontend**.

---

## 🧱 Project Architecture

This project uses a decoupled frontend-backend architecture.

```
      [ React 18 Frontend ] 
      (Runs on Port 5173)
               │
          REST APIs
               │
               ▼
      [ FastAPI Backend ]
      (Runs on Port 8000)
               │
       ┌───────┴────────┐
       ▼                ▼
[ ML Intelligence ]  [ JSONL Audit ]
(Scikit-Learn)       (Database)
```

---

## 🗂️ File Structure

```
Aadhaar hackathon/
│
├── backend/             → The brain (Python/FastAPI)
│   ├── app/             → API Routes, Services, and Core Logic
│   ├── audit_logs/      → The database storing all requests
│   └── database/        → users.json (Stores User Accounts)
│
├── frontend/            → The visual interface (React)
│   ├── src/pages/       → Dashboards (Admin, Operator, Citizen)
│   └── src/api/         → Connections to the Python backend
│
├── data/                → Cleaned CSV datasets (4.8M records)
├── alis_core/           → Machine Learning models and scripts
└── .gitignore           → Tells Git to ignore heavy folders (like node_modules)
```

---

## 🚀 Technology Used

| Technology | Role |
|-----------|------|
| **Python / FastAPI** | Backend server — handles APIs, logic, and speed |
| **React 18 / Vite** | Frontend — the visual website interface |
| **Tailwind CSS** | Styling — creates the beautiful glassmorphic UI |
| **Scikit-Learn** | Machine Learning — detects fraud and clusters data |
| **Pandas / NumPy** | Data Processing — handles the 4.8 million data records |
| **Native JS** | PDF Generation — generates beautiful PDF audit trails directly |

---

## 💡 How to Use It

1. **Start the Frontend & Backend** (See instructions below).
2. **Open the website:** `http://localhost:5173`
3. **Log in using a demo account:**

| Role | Username | Password |
|------|----------|----------|
| **Admin** | `admin` | `admin123` |
| **Operator** | `operator1` | `operator123` |
| **Citizen** | `citizen1` | `citizen123` |

4. **Explore the Dashboards:**
   - As an **Admin**, click "Download Audit Trail" to generate a PDF.
   - As an **Operator**, review the pending queue.
   - As a **Citizen**, view your Aadhaar timeline.

---

## 🏗️ Run It Locally (On Your Own Computer)

If you want to run this project on your own machine:

### Prerequisites
- [Node.js](https://nodejs.org/) installed (version 18 or above)
- [Python](https://www.python.org/) installed (version 3.10 or above)

### Steps

**1. Clone the repository**
```bash
git clone https://github.com/Krrish1506/Aadhaar_Lifecycle_Intelligence_System.git
cd Aadhaar_Lifecycle_Intelligence_System
```

**2. Start the Backend (Terminal 1)**
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
# Keep this terminal open!
```

**3. Start the Frontend (Terminal 2)**
```bash
cd frontend
npm install
npm run dev
# Keep this terminal open!
```

**4. Open your browser and go to:**
`http://localhost:5173`

---

## 👨‍💻 Author

**Krrish** — UIDAI Hackathon 2026 Submission

- GitHub: [@Krrish1506](https://github.com/Krrish1506)
- Repository: [github.com/Krrish1506/Aadhaar_Lifecycle_Intelligence_System](https://github.com/Krrish1506/Aadhaar_Lifecycle_Intelligence_System)

---

## 📚 What I Learned Building This

- How to build a highly decoupled **React + FastAPI** architecture.
- How to integrate real **Machine Learning models** (Isolation Forests) into a live web server.
- How to process massive datasets (**4.8 Million records**) efficiently using Pandas.
- How to implement a multi-role **Role-Based Access Control (RBAC)** system.
- How to generate formatted **PDF reports** entirely natively without heavy external libraries.

---

*Built with ❤️ for India's digital governance future.*
