"""
LifeLink v2 – Blood & Organ Donation Hub
Full-stack Flask application with authentication, admin panel, and donor management.
"""

from flask import (Flask, render_template, request, jsonify,
                   redirect, url_for, session, flash)
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import os
from datetime import datetime
from functools import wraps

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'lifelink_ultra_secure_key_2024_v2')

DB_PATH = os.path.join(os.path.dirname(__file__), 'lifelink.db')

# ─────────────────────────────────────────────
#  DATABASE
# ─────────────────────────────────────────────

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()

    # Users table (donors / general users)
    c.execute('''CREATE TABLE IF NOT EXISTS users (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        name         TEXT    NOT NULL,
        email        TEXT    NOT NULL UNIQUE,
        password     TEXT    NOT NULL,
        phone        TEXT    NOT NULL,
        age          INTEGER NOT NULL,
        gender       TEXT    NOT NULL,
        blood_group  TEXT    NOT NULL,
        organ        TEXT    NOT NULL,
        location     TEXT    NOT NULL,
        availability TEXT    NOT NULL DEFAULT 'Available',
        verified     INTEGER NOT NULL DEFAULT 0,
        id_verified  INTEGER NOT NULL DEFAULT 0,
        selfie_url   TEXT    DEFAULT NULL,
        id_url       TEXT    DEFAULT NULL,
        cert_url     TEXT    DEFAULT NULL,
        bio          TEXT    DEFAULT '',
        donations    INTEGER NOT NULL DEFAULT 0,
        joined_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')

    # Admins table
    c.execute('''CREATE TABLE IF NOT EXISTS admins (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        username  TEXT NOT NULL UNIQUE,
        password  TEXT NOT NULL
    )''')

    # Contact messages
    c.execute('''CREATE TABLE IF NOT EXISTS contacts (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        name      TEXT NOT NULL,
        email     TEXT NOT NULL,
        subject   TEXT,
        message   TEXT NOT NULL,
        sent_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')

    # Donor requests / emergency requests
    c.execute('''CREATE TABLE IF NOT EXISTS requests (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        requester_id INTEGER,
        blood_group  TEXT NOT NULL,
        organ        TEXT NOT NULL,
        hospital     TEXT NOT NULL,
        location     TEXT NOT NULL,
        urgency      TEXT NOT NULL DEFAULT 'Normal',
        status       TEXT NOT NULL DEFAULT 'Open',
        created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')

    # Activity log
    c.execute('''CREATE TABLE IF NOT EXISTS activity (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id    INTEGER,
        action     TEXT NOT NULL,
        detail     TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')

    conn.commit()

    # Seed default admin
    existing = conn.execute('SELECT id FROM admins WHERE username=?', ('admin',)).fetchone()
    if not existing:
        conn.execute('INSERT INTO admins (username, password) VALUES (?, ?)',
                     ('admin', generate_password_hash('admin123')))
        conn.commit()

    # Seed sample donors
    sample_count = conn.execute('SELECT COUNT(*) FROM users').fetchone()[0]
    if sample_count == 0:
        samples = [
            ('Ravi Kumar',    'ravi@example.com',   'pass123', '9876543210', 32, 'Male',   'O+',  'Blood',     'Hyderabad', 'Available',  1),
            ('Priya Sharma',  'priya@example.com',  'pass123', '9765432109', 28, 'Female', 'A+',  'Kidney',    'Mumbai',    'Available',  1),
            ('Arjun Reddy',   'arjun@example.com',  'pass123', '9654321098', 45, 'Male',   'B+',  'Cornea',    'Bangalore', 'Available',  1),
            ('Sneha Patel',   'sneha@example.com',  'pass123', '9543210987', 35, 'Female', 'AB+', 'Liver',     'Chennai',   'Available',  1),
            ('Karan Singh',   'karan@example.com',  'pass123', '9432109876', 29, 'Male',   'O-',  'Blood',     'Delhi',     'Recently Donated', 1),
            ('Ananya Rao',    'ananya@example.com', 'pass123', '9321098765', 41, 'Female', 'A-',  'Plasma',    'Hyderabad', 'Available',  1),
            ('Dev Menon',     'dev@example.com',    'pass123', '9210987654', 38, 'Male',   'B-',  'Stem Cells','Pune',      'Available',  0),
            ('Meera Nair',    'meera@example.com',  'pass123', '9109876543', 26, 'Female', 'AB-', 'Blood',     'Kochi',     'Available',  1),
        ]
        for s in samples:
            conn.execute('''INSERT INTO users 
                (name,email,password,phone,age,gender,blood_group,organ,location,availability,verified)
                VALUES (?,?,?,?,?,?,?,?,?,?,?)''',
                (s[0], s[1], generate_password_hash(s[2]),
                 s[3], s[4], s[5], s[6], s[7], s[8], s[9], s[10]))
        conn.commit()

    conn.close()

# ─────────────────────────────────────────────
#  AUTH DECORATORS
# ─────────────────────────────────────────────

def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            flash('Please login to access this page.', 'warning')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'admin_id' not in session:
            flash('Admin access required.', 'error')
            return redirect(url_for('admin_login'))
        return f(*args, **kwargs)
    return decorated

def log_activity(user_id, action, detail=''):
    try:
        conn = get_db()
        conn.execute('INSERT INTO activity (user_id, action, detail) VALUES (?,?,?)',
                     (user_id, action, detail))
        conn.commit()
        conn.close()
    except Exception:
        pass

# ─────────────────────────────────────────────
#  PUBLIC ROUTES
# ─────────────────────────────────────────────

@app.route('/')
def home():
    conn = get_db()
    total  = conn.execute('SELECT COUNT(*) FROM users').fetchone()[0]
    avail  = conn.execute("SELECT COUNT(*) FROM users WHERE availability='Available'").fetchone()[0]
    verif  = conn.execute("SELECT COUNT(*) FROM users WHERE verified=1").fetchone()[0]
    recent = conn.execute('SELECT * FROM users WHERE verified=1 ORDER BY joined_at DESC LIMIT 6').fetchall()
    conn.close()
    return render_template('home.html', total=total, avail=avail, verif=verif, recent=recent)

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/future')
def future():
    return render_template('future.html')

# ─────────────────────────────────────────────
#  AUTH ROUTES
# ─────────────────────────────────────────────

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        d = request.json
        conn = get_db()
        existing = conn.execute('SELECT id FROM users WHERE email=?', (d['email'],)).fetchone()
        if existing:
            conn.close()
            return jsonify({'success': False, 'message': 'Email already registered.'})
        hashed = generate_password_hash(d['password'])
        conn.execute('''INSERT INTO users 
            (name,email,password,phone,age,gender,blood_group,organ,location,availability)
            VALUES (?,?,?,?,?,?,?,?,?,?)''',
            (d['name'], d['email'], hashed, d['phone'], d['age'],
             d['gender'], d['blood_group'], d['organ'], d['location'], 'Available'))
        conn.commit()
        user = conn.execute('SELECT id FROM users WHERE email=?', (d['email'],)).fetchone()
        conn.close()
        log_activity(user['id'], 'REGISTER', f"New donor registered: {d['name']}")
        return jsonify({'success': True, 'message': 'Registration successful!'})
    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    if request.method == 'POST':
        d = request.json
        conn = get_db()
        user = conn.execute('SELECT * FROM users WHERE email=?', (d['email'],)).fetchone()
        conn.close()
        if user and check_password_hash(user['password'], d['password']):
            session['user_id']   = user['id']
            session['user_name'] = user['name']
            session['user_email']= user['email']
            log_activity(user['id'], 'LOGIN', 'User logged in')
            return jsonify({'success': True, 'redirect': url_for('dashboard')})
        return jsonify({'success': False, 'message': 'Invalid email or password.'})
    return render_template('login.html')

@app.route('/logout')
def logout():
    if 'user_id' in session:
        log_activity(session['user_id'], 'LOGOUT', 'User logged out')
    session.clear()
    flash('You have been logged out.', 'info')
    return redirect(url_for('home'))

# ─────────────────────────────────────────────
#  DASHBOARD
# ─────────────────────────────────────────────

@app.route('/dashboard')
@login_required
def dashboard():
    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE id=?', (session['user_id'],)).fetchone()
    activity = conn.execute(
        'SELECT * FROM activity WHERE user_id=? ORDER BY created_at DESC LIMIT 5',
        (session['user_id'],)).fetchall()
    conn.close()
    return render_template('dashboard.html', user=user, activity=activity)

@app.route('/dashboard/update', methods=['POST'])
@login_required
def update_profile():
    d = request.json
    conn = get_db()
    conn.execute('''UPDATE users SET name=?,phone=?,age=?,gender=?,blood_group=?,
                    organ=?,location=?,availability=?,bio=? WHERE id=?''',
                 (d['name'], d['phone'], d['age'], d['gender'],
                  d['blood_group'], d['organ'], d['location'],
                  d['availability'], d.get('bio',''), session['user_id']))
    conn.commit()
    conn.close()
    session['user_name'] = d['name']
    log_activity(session['user_id'], 'PROFILE_UPDATE', 'Profile updated')
    return jsonify({'success': True, 'message': 'Profile updated successfully!'})

@app.route('/dashboard/change-password', methods=['POST'])
@login_required
def change_password():
    d = request.json
    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE id=?', (session['user_id'],)).fetchone()
    if not check_password_hash(user['password'], d['current_password']):
        conn.close()
        return jsonify({'success': False, 'message': 'Current password incorrect.'})
    conn.execute('UPDATE users SET password=? WHERE id=?',
                 (generate_password_hash(d['new_password']), session['user_id']))
    conn.commit(); conn.close()
    log_activity(session['user_id'], 'PASSWORD_CHANGE', 'Password changed')
    return jsonify({'success': True, 'message': 'Password changed successfully!'})

# ─────────────────────────────────────────────
#  SEARCH
# ─────────────────────────────────────────────

@app.route('/search')
def search():
    bg  = request.args.get('blood_group', '')
    org = request.args.get('organ', '')
    loc = request.args.get('location', '')
    avail = request.args.get('availability', '')

    conn = get_db()
    q = 'SELECT * FROM users WHERE 1=1'
    p = []
    if bg:    q += ' AND blood_group=?';        p.append(bg)
    if org:   q += ' AND organ=?';              p.append(org)
    if loc:   q += ' AND location LIKE ?';      p.append(f'%{loc}%')
    if avail: q += ' AND availability=?';       p.append(avail)
    q += ' ORDER BY verified DESC, joined_at DESC'
    donors = conn.execute(q, p).fetchall()
    conn.close()

    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return jsonify([dict(d) for d in donors])
    return render_template('search.html', donors=donors,
                           blood_group=bg, organ=org, location=loc, availability=avail)

# ─────────────────────────────────────────────
#  CONTACT
# ─────────────────────────────────────────────

@app.route('/contact', methods=['GET', 'POST'])
def contact():
    if request.method == 'POST':
        d = request.json
        conn = get_db()
        conn.execute('INSERT INTO contacts (name,email,subject,message) VALUES (?,?,?,?)',
                     (d['name'], d['email'], d.get('subject',''), d['message']))
        conn.commit(); conn.close()
        return jsonify({'success': True})
    return render_template('contact.html')

# ─────────────────────────────────────────────
#  EMERGENCY REQUEST
# ─────────────────────────────────────────────

@app.route('/emergency', methods=['POST'])
@login_required
def emergency():
    d = request.json
    conn = get_db()
    conn.execute('''INSERT INTO requests (requester_id,blood_group,organ,hospital,location,urgency)
                    VALUES (?,?,?,?,?,?)''',
                 (session['user_id'], d['blood_group'], d['organ'],
                  d['hospital'], d['location'], d.get('urgency','Normal')))
    conn.commit(); conn.close()
    log_activity(session['user_id'], 'EMERGENCY_REQUEST',
                 f"Emergency: {d['blood_group']} {d['organ']} at {d['hospital']}")
    return jsonify({'success': True, 'message': 'Emergency request broadcast to nearby donors!'})

# ─────────────────────────────────────────────
#  ADMIN AUTH
# ─────────────────────────────────────────────

@app.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    if 'admin_id' in session:
        return redirect(url_for('admin_panel'))
    if request.method == 'POST':
        d = request.json
        conn = get_db()
        adm = conn.execute('SELECT * FROM admins WHERE username=?', (d['username'],)).fetchone()
        conn.close()
        if adm and check_password_hash(adm['password'], d['password']):
            session['admin_id']   = adm['id']
            session['admin_name'] = adm['username']
            return jsonify({'success': True, 'redirect': url_for('admin_panel')})
        return jsonify({'success': False, 'message': 'Invalid admin credentials.'})
    return render_template('admin_login.html')

@app.route('/admin/logout')
def admin_logout():
    session.pop('admin_id', None)
    session.pop('admin_name', None)
    return redirect(url_for('admin_login'))

# ─────────────────────────────────────────────
#  ADMIN PANEL
# ─────────────────────────────────────────────

@app.route('/admin')
@admin_required
def admin_panel():
    conn = get_db()
    users    = conn.execute('SELECT * FROM users ORDER BY joined_at DESC').fetchall()
    contacts = conn.execute('SELECT * FROM contacts ORDER BY sent_at DESC LIMIT 20').fetchall()
    requests = conn.execute('SELECT r.*, u.name as uname FROM requests r LEFT JOIN users u ON r.requester_id=u.id ORDER BY r.created_at DESC LIMIT 20').fetchall()
    activity = conn.execute('SELECT a.*, u.name as uname FROM activity a LEFT JOIN users u ON a.user_id=u.id ORDER BY a.created_at DESC LIMIT 30').fetchall()

    stats = {
        'total':   conn.execute('SELECT COUNT(*) FROM users').fetchone()[0],
        'avail':   conn.execute("SELECT COUNT(*) FROM users WHERE availability='Available'").fetchone()[0],
        'verified':conn.execute('SELECT COUNT(*) FROM users WHERE verified=1').fetchone()[0],
        'unverif': conn.execute('SELECT COUNT(*) FROM users WHERE verified=0').fetchone()[0],
        'messages':conn.execute('SELECT COUNT(*) FROM contacts').fetchone()[0],
        'requests':conn.execute('SELECT COUNT(*) FROM requests').fetchone()[0],
    }
    conn.close()
    return render_template('admin.html', users=users, contacts=contacts,
                           requests=requests, activity=activity, stats=stats)

@app.route('/admin/verify/<int:uid>', methods=['POST'])
@admin_required
def admin_verify(uid):
    d = request.json
    val = 1 if d.get('action') == 'verify' else 0
    conn = get_db()
    conn.execute('UPDATE users SET verified=? WHERE id=?', (val, uid))
    conn.commit(); conn.close()
    return jsonify({'success': True})

@app.route('/admin/delete/<int:uid>', methods=['POST'])
@admin_required
def admin_delete(uid):
    conn = get_db()
    conn.execute('DELETE FROM users WHERE id=?', (uid,))
    conn.commit(); conn.close()
    return jsonify({'success': True})

@app.route('/admin/update/<int:uid>', methods=['POST'])
@admin_required
def admin_update(uid):
    d = request.json
    conn = get_db()
    conn.execute('''UPDATE users SET name=?,phone=?,blood_group=?,organ=?,
                    location=?,availability=?,verified=? WHERE id=?''',
                 (d['name'], d['phone'], d['blood_group'], d['organ'],
                  d['location'], d['availability'], int(d.get('verified',0)), uid))
    conn.commit(); conn.close()
    return jsonify({'success': True, 'message': 'Record updated.'})

# ─────────────────────────────────────────────
#  API
# ─────────────────────────────────────────────

@app.route('/api/stats')
def api_stats():
    conn = get_db()
    total  = conn.execute('SELECT COUNT(*) FROM users').fetchone()[0]
    avail  = conn.execute("SELECT COUNT(*) FROM users WHERE availability='Available'").fetchone()[0]
    verif  = conn.execute('SELECT COUNT(*) FROM users WHERE verified=1').fetchone()[0]
    conn.close()
    return jsonify({'total': total, 'available': avail, 'verified': verif})

# ─────────────────────────────────────────────
#  MAIN
# ─────────────────────────────────────────────

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
