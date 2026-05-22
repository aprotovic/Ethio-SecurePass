# Ethio SecurePass 🛡️

Ethio SecurePass is a web app that lets you check how strong your password is, generate a secure one, and learn basic tips to stay safe online. Built with Flask and vanilla JS.

---

## 🌟 Features
- Live password strength analysis with a colored progress bar.
- Secure password generator using Python's `secrets` (8‑32 chars, custom character sets).
- Quick cyber‑hygiene guidance on passphrases, reuse avoidance, and phishing.
- Stylized matrix gateway mockup demonstrating secure entry flow.

---

## 🚀 Quick Start
1. **Clone the repo**
   ```bash
   git clone https://github.com/aprotovic/Ethio-SecurePass.git
   cd Ethio-SecurePass
   ```
2. **Create a virtual environment**
   ```bash
   python -m venv venv
   # Windows PowerShell
   .\venv\Scripts\Activate.ps1
   # macOS / Linux
   source venv/bin/activate
   ```
3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```
4. **Run the app**
   ```bash
   python app.py
   ```
5. Open a browser at **http://127.0.0.1:5000** – dashboard (`/`) and matrix gateway (`/login-mockup`).

---

