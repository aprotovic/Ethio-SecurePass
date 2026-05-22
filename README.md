# Ethio SecurePass 🛡️

Ethio SecurePass is a premium, open‑source, cybersecurity‑themed single‑page web app. It provides a **real‑time Password Strength Checker**, a **cryptographic password generator**, concise **cyber‑hygiene tips**, and an **interactive Matrix‑style mock terminal** to help users audit and strengthen their digital credentials.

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

## 📜 License
MIT License – see the `LICENSE` file.
