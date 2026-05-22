// main.js - handles navigation, password checker, generator, and mock login

document.addEventListener('DOMContentLoaded', () => {
    // --- Navigation ---
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.app-section');
    const getStartedBtn = document.getElementById('btn-get-started');
    const quickCheckerBtn = document.getElementById('card-link-checker');
    const quickGeneratorBtn = document.getElementById('card-link-generator');
    const quickLoginBtn = document.getElementById('card-link-login');

    function switchSection(targetId) {
        // remove active from all
        navLinks.forEach(link => link.classList.remove('active'));
        sections.forEach(sec => sec.classList.remove('active'));

        // set active link
        const targetLink = document.querySelector(`.nav-link[data-target="${targetId}"]`);
        if (targetLink) {
            targetLink.classList.add('active');
        }

        // show the target section
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // nav link clicks
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            switchSection(targetId);
        });
    });

    // dashboard button shortcuts
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', () => switchSection('section-checker'));
    }
    if (quickCheckerBtn) {
        quickCheckerBtn.addEventListener('click', () => switchSection('section-checker'));
    }
    if (quickGeneratorBtn) {
        quickGeneratorBtn.addEventListener('click', () => switchSection('section-checker'));
    }
    if (quickLoginBtn) {
        quickLoginBtn.addEventListener('click', () => switchSection('section-login'));
    }

    // --- Toasts ---
    const toastContainer = document.getElementById('toast-container');

    function showToast(message, type = 'success', duration = 3000) {
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type === 'error' ? 'toast-error' : type === 'warning' ? 'toast-warning' : ''}`;
        
        // pick icon based on type
        let iconSvg = '';
        if (type === 'success') {
            iconSvg = `<svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:18px;height:18px;stroke:var(--cyber-green)"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`;
        } else if (type === 'warning') {
            iconSvg = `<svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:18px;height:18px;stroke:var(--cyber-yellow)"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`;
        } else {
            iconSvg = `<svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:18px;height:18px;stroke:var(--cyber-red)"><path stroke-linecap="round" stroke-linejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`;
        }

        toast.innerHTML = `
            ${iconSvg}
            <span>${message}</span>
        `;

        toastContainer.appendChild(toast);

        // auto-dismiss
        setTimeout(() => {
            toast.style.animation = 'fadeIn 0.3s ease reverse forwards';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, duration);
    }

    // --- Password Checker ---
    const passwordInput = document.getElementById('password-input');
    const togglePasswordVisibility = document.getElementById('toggle-password-visibility');
    
    const strengthBadge = document.getElementById('strength-badge');
    const strengthProgressFill = document.getElementById('strength-progress-fill');
    const crackTimeDisplay = document.getElementById('crack-time');
    const feedbackList = document.getElementById('feedback-list');

    // checklist items
    const chkLength = document.getElementById('chk-length');
    const chkUppercase = document.getElementById('chk-uppercase');
    const chkLowercase = document.getElementById('chk-lowercase');
    const chkNumber = document.getElementById('chk-number');
    const chkSymbol = document.getElementById('chk-symbol');

    let debounceTimeout = null;

    // toggle show/hide password
    if (togglePasswordVisibility && passwordInput) {
        togglePasswordVisibility.addEventListener('click', () => {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            
            // swap the eye icon
            if (isPassword) {
                togglePasswordVisibility.innerHTML = `
                    <svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:20px;height:20px;">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                `;
            } else {
                togglePasswordVisibility.innerHTML = `
                    <svg fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:20px;height:20px;">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                `;
            }
        });
    }

    // call the backend to check password
    async function checkPasswordStrength(password) {
        if (!password) {
            resetStrengthUI();
            return;
        }

        try {
            const response = await fetch('/api/check-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ password })
            });

            if (!response.ok) throw new Error('API request failed');
            const result = await response.json();
            updateStrengthUI(result);
        } catch (error) {
            console.error('Password checking failed:', error);
            // fallback if API is down
            runOfflineCheckFallback(password);
        }
    }

    function resetStrengthUI() {
        strengthBadge.className = 'strength-badge empty';
        strengthBadge.textContent = 'None';
        strengthProgressFill.className = 'progress-bar-fill';
        strengthProgressFill.style.width = '0%';
        crackTimeDisplay.className = 'crack-time-display';
        crackTimeDisplay.textContent = 'Instantly';
        feedbackList.className = 'feedback-list';
        feedbackList.innerHTML = '<li>Enter a password to start.</li>';

        // reset checklists
        [chkLength, chkUppercase, chkLowercase, chkNumber, chkSymbol].forEach(item => {
            if (item) item.classList.remove('checked');
        });
        
        // reset input styling
        passwordInput.classList.remove('weak-focus', 'medium-focus', 'strong-focus');
    }

    function updateStrengthUI(result) {
        const { strength, score, feedback, checks, crack_time } = result;

        // update badge
        strengthBadge.textContent = strength;
        strengthBadge.className = `strength-badge ${strength.toLowerCase()}`;

        // update progress bar
        strengthProgressFill.className = `progress-bar-fill ${strength.toLowerCase()}`;
        // map score to width %
        const percentageMap = { 0: 5, 1: 20, 2: 40, 3: 65, 4: 85, 5: 100 };
        strengthProgressFill.style.width = `${percentageMap[score] || 0}%`;

        // color the input border
        passwordInput.classList.remove('weak-focus', 'medium-focus', 'strong-focus');
        passwordInput.classList.add(`${strength.toLowerCase()}-focus`);

        // update checklist
        updateChecklistItem(chkLength, checks.length);
        updateChecklistItem(chkUppercase, checks.uppercase);
        updateChecklistItem(chkLowercase, checks.lowercase);
        updateChecklistItem(chkNumber, checks.number);
        updateChecklistItem(chkSymbol, checks.symbol);

        // crack time
        crackTimeDisplay.textContent = crack_time;
        crackTimeDisplay.className = `crack-time-display ${strength.toLowerCase()}`;

        // feedback list
        feedbackList.innerHTML = '';
        if (strength === 'Strong' && feedback.length === 1 && feedback[0].includes('Excellent')) {
            feedbackList.className = 'feedback-list excellent';
        } else {
            feedbackList.className = 'feedback-list';
        }
        
        feedback.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            feedbackList.appendChild(li);
        });
    }

    function updateChecklistItem(element, isChecked) {
        if (!element) return;
        if (isChecked) {
            element.classList.add('checked');
        } else {
            element.classList.remove('checked');
        }
    }

    // offline fallback if server is down
    function runOfflineCheckFallback(password) {
        const lenCheck = password.length >= 12;
        const upperCheck = /[A-Z]/.test(password);
        const lowerCheck = /[a-z]/.test(password);
        const numCheck = /[0-9]/.test(password);
        const symCheck = /[^A-Za-z0-9]/.test(password);

        const score = [lenCheck, upperCheck, lowerCheck, numCheck, symCheck].filter(Boolean).length;
        let strength = 'Weak';
        if (score >= 4 && password.length >= 8) strength = 'Strong';
        else if (score >= 2 && password.length >= 8) strength = 'Medium';

        updateStrengthUI({
            strength,
            score,
            feedback: ["Network connection issue. Displaying backup offline calculations."],
            checks: {
                length: lenCheck,
                uppercase: upperCheck,
                lowercase: lowerCheck,
                number: numCheck,
                symbol: symCheck
            },
            crack_time: score >= 4 ? "Years" : "Minutes"
        });
    }

    // listen for typing with debounce
    if (passwordInput) {
        passwordInput.addEventListener('input', (e) => {
            const val = e.target.value;
            
            // clear UI if empty
            if (!val) {
                resetStrengthUI();
                return;
            }

            clearTimeout(debounceTimeout);
            debounceTimeout = setTimeout(() => {
                checkPasswordStrength(val);
            }, 150);
        });
    }


    // --- Password Generator ---
    const genLengthSlider = document.getElementById('gen-length');
    const genLengthVal = document.getElementById('gen-length-val');
    const genUppercase = document.getElementById('gen-uppercase');
    const genLowercase = document.getElementById('gen-lowercase');
    const genNumbers = document.getElementById('gen-numbers');
    const genSymbols = document.getElementById('gen-symbols');
    const btnGenerate = document.getElementById('btn-generate');
    const generatedDisplay = document.getElementById('generated-password');
    const btnCopyGenerated = document.getElementById('btn-copy-generated');
    const btnUseGenerated = document.getElementById('btn-use-generated');

    // update length label on slider change
    if (genLengthSlider && genLengthVal) {
        genLengthSlider.addEventListener('input', (e) => {
            genLengthVal.textContent = e.target.value;
        });
    }

    // fetch generated password from backend
    async function fetchGeneratedPassword() {
        const length = genLengthSlider.value;
        const upper = genUppercase.checked;
        const lower = genLowercase.checked;
        const numbers = genNumbers.checked;
        const symbols = genSymbols.checked;

        if (!upper && !lower && !numbers && !symbols) {
            showToast("Please check at least one character type!", "warning");
            return;
        }

        try {
            const url = `/api/generate-password?length=${length}&uppercase=${upper}&lowercase=${lower}&numbers=${numbers}&symbols=${symbols}`;
            const response = await fetch(url);
            if (!response.ok) throw new Error("Generation request failed");
            const result = await response.json();

            if (generatedDisplay) {
                generatedDisplay.textContent = result.password;
                showToast("Secure password generated successfully!", "success");
            }
        } catch (error) {
            console.error("Failed to generate password:", error);
            showToast("Failed to generate password. Using offline backup generation.", "warning");
            
            // fallback offline generation
            const offlinePass = generateOfflineBackup(length, upper, lower, numbers, symbols);
            if (generatedDisplay) generatedDisplay.textContent = offlinePass;
        }
    }

    function generateOfflineBackup(len, upper, lower, numbers, symbols) {
        let pool = '';
        if (upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (lower) pool += 'abcdefghijklmnopqrstuvwxyz';
        if (numbers) pool += '0123456789';
        if (symbols) pool += '!@#$%^&*()-_=+[]{}|;:,.<>?';
        if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz';

        let result = '';
        for (let i = 0; i < len; i++) {
            const rIdx = Math.floor(Math.random() * pool.length);
            result += pool.charAt(rIdx);
        }
        return result;
    }

    // generate button
    if (btnGenerate) {
        btnGenerate.addEventListener('click', fetchGeneratedPassword);
    }

    // copy button
    if (btnCopyGenerated) {
        btnCopyGenerated.addEventListener('click', () => {
            const textToCopy = generatedDisplay.textContent;
            if (!textToCopy || textToCopy === '••••••••••••••••') {
                showToast("Nothing to copy yet! Please generate a password first.", "error");
                return;
            }

            navigator.clipboard.writeText(textToCopy)
                .then(() => {
                    showToast("Password copied to clipboard!", "success");
                })
                .catch(err => {
                    console.error("Clipboard copy error:", err);
                    showToast("Failed to copy. Please highlight and copy manually.", "error");
                });
        });
    }

    // send generated password to checker
    if (btnUseGenerated) {
        btnUseGenerated.addEventListener('click', () => {
            const generatedPass = generatedDisplay.textContent;
            if (!generatedPass || generatedPass === '••••••••••••••••') {
                showToast("Please generate a password first before testing!", "error");
                return;
            }

            // put it in the checker input
            if (passwordInput) {
                passwordInput.value = generatedPass;
                // run the check
                checkPasswordStrength(generatedPass);
                showToast("Transferred to Strength Checker for analysis!", "success");
            }
        });
    }


    // --- Mock Login ---
    const loginUser = document.getElementById('login-username');
    const loginPass = document.getElementById('login-password');
    const loginBtn = document.getElementById('btn-login-submit');
    const terminalReadout = document.getElementById('login-status-readout');

    if (loginBtn && terminalReadout) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();

            const username = loginUser ? loginUser.value.trim() : '';
            const password = loginPass ? loginPass.value : '';

            if (!username || !password) {
                showToast("Access Denied: Credentials required for system entrance.", "error");
                writeToTerminal("SYSTEM ERROR: AUTH_FAIL - FIELD_EMPTY");
                return;
            }

            // run simulated login sequence
            writeToTerminal("INITIATING AUTHENTICATION SCAN...");
            loginBtn.disabled = true;
            if (loginBtn) loginBtn.textContent = "DECRYPTING...";

            setTimeout(() => {
                writeToTerminal(`USER VERIFIED: [${username.toUpperCase()}]`);
                
                setTimeout(() => {
                    // check if password is weak
                    const isCommonWeak = password.toLowerCase() === 'password' || password.toLowerCase() === '123456' || password.length < 8;
                    
                    if (isCommonWeak) {
                        writeToTerminal("ALERT: CRITICAL PASSWORD VULNERABILITY DETECTED!");
                        setTimeout(() => {
                            writeToTerminal("ACCESS DENIED: SECUREPASS PROTOCOL ACTIVE.");
                            showToast("Simulated Access Blocked: Weak password is a security risk!", "error", 5000);
                            loginBtn.disabled = false;
                            loginBtn.textContent = "AUTHENTICATE";
                        }, 1000);
                    } else {
                        writeToTerminal("SHA-256 CHECK PASSED. NO VULNERABILITIES IDENTIFIED.");
                        setTimeout(() => {
                            writeToTerminal("ACCESS GRANTED: WELCOME TO ETHIO-SECUREPASS MOCK PORTAL.");
                            showToast("Simulated Access Granted! Successful demonstration.", "success", 5000);
                            loginBtn.disabled = false;
                            loginBtn.textContent = "AUTHENTICATE";
                        }, 1200);
                    }
                }, 1000);
            }, 1000);
        });
    }

    function writeToTerminal(text) {
        if (!terminalReadout) return;
        const now = new Date();
        const timeStr = now.toTimeString().split(' ')[0];
        
        const line = document.createElement('div');
        line.className = 'readout-line';
        line.innerHTML = `
            <span class="readout-label">[${timeStr}] $</span>
            <span class="readout-val">${text}</span>
        `;
        
        terminalReadout.appendChild(line);
        // auto-scroll
        terminalReadout.scrollTop = terminalReadout.scrollHeight;
    }
});
