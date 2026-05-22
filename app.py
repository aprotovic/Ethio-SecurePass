import re
import secrets
import string
from flask import Flask, render_template, jsonify, request

app = Flask(__name__)

# common weak passwords to check against
COMMON_WEAK_PASSWORDS = {
    "123456", "123456789", "picture1", "password", "12345678", "111111", 
    "123123", "12345", "1234567", "qwerty", "admin", "admin123", "welcome",
    "password123", "ethiopia", "ethio123", "securepass"
}

@app.route('/')
def home():
    """Main dashboard page."""
    return render_template('index.html')

@app.route('/login-mockup')
def login_mockup():
    """Demo login page mockup."""
    return render_template('login_mockup.html')

@app.route('/api/check-password', methods=['POST'])
def check_password():
    """
    Check password strength.
    Returns score, feedback, and estimated crack time.
    """
    data = request.get_json() or {}
    password = data.get('password', '')

    if not password:
        return jsonify({
            'strength': 'Weak',
            'score': 0,
            'feedback': ['Please enter a password.'],
            'checks': {
                'length': False,
                'uppercase': False,
                'lowercase': False,
                'number': False,
                'symbol': False
            },
            'crack_time': 'Instantly'
        }), 200

    feedback = []
    checks = {
        'length': len(password) >= 12,
        'uppercase': bool(re.search(r'[A-Z]', password)),
        'lowercase': bool(re.search(r'[a-z]', password)),
        'number': bool(re.search(r'[0-9]', password)),
        'symbol': bool(re.search(r'[^A-Za-z0-9]', password))
    }

    # score based on which checks pass
    score = sum(1 for checked in checks.values() if checked)

    # length feedback
    length = len(password)
    if length < 8:
        feedback.append("Password is too short (minimum 8 characters required, 12+ recommended).")
        # Keep score low if it's too short
        score = min(score, 1)
    elif length < 12:
        feedback.append("Good start, but increasing the length to 12+ characters makes it significantly stronger.")

    # character type feedback
    if not checks['uppercase']:
        feedback.append("Add uppercase letters (A-Z) to increase diversity.")
    if not checks['lowercase']:
        feedback.append("Add lowercase letters (a-z) to increase diversity.")
    if not checks['number']:
        feedback.append("Add numbers (0-9) for stronger entropy.")
    if not checks['symbol']:
        feedback.append("Add special characters or symbols (e.g., @, #, $, %) to secure it.")

    # check against common passwords
    is_common = password.lower() in COMMON_WEAK_PASSWORDS
    if is_common:
        score = 0
        feedback = ["Critical: This is a highly common and insecure password! It can be hacked in milliseconds."]

    # determine strength
    if score <= 1 or is_common:
        strength = 'Weak'
    elif score <= 3:
        strength = 'Medium'
    else:
        strength = 'Strong'

    # crack time estimate
    crack_time = estimate_crack_time(password, checks)

    return jsonify({
        'strength': strength,
        'score': score,
        'feedback': feedback if feedback else ["Excellent choice! Your password meets all security criteria."],
        'checks': checks,
        'crack_time': crack_time
    })

@app.route('/api/generate-password', methods=['GET'])
def generate_password():
    """
    Generate a random secure password.
    Supports length and character type options via query params.
    """
    length = request.args.get('length', default=16, type=int)
    # clamp length between 8 and 64
    length = max(8, min(length, 64))

    use_upper = request.args.get('uppercase', default='true').lower() == 'true'
    use_lower = request.args.get('lowercase', default='true').lower() == 'true'
    use_digits = request.args.get('numbers', default='true').lower() == 'true'
    use_symbols = request.args.get('symbols', default='true').lower() == 'true'

    # build character pool
    char_pool = ''
    guaranteed = []

    if use_lower:
        char_pool += string.ascii_lowercase
        guaranteed.append(secrets.choice(string.ascii_lowercase))
    if use_upper:
        char_pool += string.ascii_uppercase
        guaranteed.append(secrets.choice(string.ascii_uppercase))
    if use_digits:
        char_pool += string.digits
        guaranteed.append(secrets.choice(string.digits))
    if use_symbols:
        symbols = "!@#$%^&*()-_=+[]{}|;:,.<>?"
        char_pool += symbols
        guaranteed.append(secrets.choice(symbols))

    # fallback if nothing selected
    if not char_pool:
        char_pool = string.ascii_lowercase + string.ascii_uppercase
        guaranteed.append(secrets.choice(string.ascii_lowercase))

    # fill remaining length
    remaining_len = length - len(guaranteed)
    if remaining_len > 0:
        password_chars = [secrets.choice(char_pool) for _ in range(remaining_len)]
        password_chars.extend(guaranteed)
    else:
        password_chars = guaranteed[:length]

    # shuffle so guaranteed chars aren't always at the end
    secrets.SystemRandom().shuffle(password_chars)
    secure_password = ''.join(password_chars)

    return jsonify({
        'password': secure_password
    })

def estimate_crack_time(password, checks):
    """
    Estimate brute-force crack time for a password.
    """
    length = len(password)
    if length == 0:
        return "Instantly"

    # alphabet size based on character types used
    keyspace = 0
    if checks['lowercase']:
        keyspace += 26
    if checks['uppercase']:
        keyspace += 26
    if checks['number']:
        keyspace += 10
    if checks['symbol']:
        keyspace += 32

    if keyspace == 0:
        keyspace = 10  # fallback

    # total possible combinations
    combinations = keyspace ** length

    # assume fast offline rig: ~100 billion guesses/sec
    checks_per_sec = 100_000_000_000

    seconds = combinations / (2 * checks_per_sec)  # average time is combinations/2

    if seconds < 1:
        return "Instantly"
    
    # format the time nicely
    minutes = seconds / 60
    if minutes < 60:
        return f"{max(1, int(minutes))} minute{'s' if int(minutes) > 1 else ''}"
    
    hours = minutes / 60
    if hours < 24:
        return f"{int(hours)} hour{'s' if int(hours) > 1 else ''}"
        
    days = hours / 24
    if days < 365:
        return f"{int(days)} day{'s' if int(days) > 1 else ''}"
        
    years = days / 365
    if years < 1000:
        return f"{int(years):,} year{'s' if int(years) > 1 else ''}"
    
    if years < 1_000_000:
        return f"{int(years/1000):,} thousand years"
        
    if years < 1_000_000_000:
        return f"{int(years/1_000_000):,} million years"
        
    return "Trillions of years"

if __name__ == '__main__':
    app.run(debug=True, port=5000)
