# ALIS - macOS Setup Guide 🍎

Follow these steps to get the ALIS (Aadhaar Lifecycle Intelligence System) project running on your MacBook.

## Prerequisites

1. **Terminal**: Open your "Terminal" app (Found in Applications > Utilities).
2. **Python 3**: Check if you have it by typing `python3 --version`. If not, download it from [python.org](https://www.python.org/downloads/macos/).
3. **Node.js & NPM**: Check by typing `node -v` and `npm -v`. If not, download from [nodejs.org](https://nodejs.org/).

---

## 1. Setup Environment

First, open Terminal and navigate to the project folder:
```bash
cd "Aadhaar hackathon"
```

### Backend Setup (Python)
1. **Navigate to backend folder**:
   ```bash
   cd backend
   ```
2. **Create a Virtual Environment**:
   ```bash
   python3 -m venv venv
   ```
3. **Activate the Environment**:
   ```bash
   source venv/bin/activate
   ```
4. **Install Requirements**:
   (Note: The `requirements.txt` is in the folder above)
   ```bash
   pip install --upgrade pip
   pip install -r ../requirements.txt
   ```

### Frontend Setup (Node.js)
1. **Open a NEW Terminal tab/window** and navigate back to the root:
   ```bash
   cd "Aadhaar hackathon/frontend"
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```

---

## 2. Start the Project

To run the project, you need **two** terminal windows/tabs open at the same time:

### Terminal 1: Backend Server
```bash
cd "Aadhaar hackathon/backend"
source venv/bin/activate
uvicorn app.main:app --reload
```
*The server will start at: `http://localhost:8000`*

### Terminal 2: Frontend Dashboard
```bash
cd "Aadhaar hackathon/frontend"
npm run dev
```
*The dashboard will be available at: `http://localhost:5173` (or similar)*

---

## 3. Important Project Paths
The project uses robust path handling. Even on a Mac, it will automatically find the data:
- **Data files**: Managed automatically in `data/processed`
- **ML Models**: Stored in `models/`
- **Dashboard**: React-based UI in `frontend/src/pages`

## Troubleshooting on Mac
- **Permission Errors**: If you see "Permission denied", try adding `sudo` or check folder permissions (`chmod -R 755 .`).
- **Xcode Tools**: If `pip install` fails, run `xcode-select --install` to install Mac developer tools.
- **Port Busy**: If port 8000 is busy, you can run uvicorn on a different port: `uvicorn app.main:app --reload --port 8001`.
