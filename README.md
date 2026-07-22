# LifeLink v2 — Blood & Organ Donation Hub

A complete production-ready full-stack web application with authentication, admin panel, donor dashboard, and 9 pages.

---

## ⚡ Quick Start (3 commands)

```bash
# 1. Install dependency
pip install flask werkzeug

# 2. Run the server
python app.py

# 3. Open browser
http://localhost:5000
```

---

## 🔐 Login Credentials

### User Account (Demo)
- **Email:** ravi@example.com
- **Password:** pass123
- _(Or register your own account)_

### Admin Panel
- **URL:** http://localhost:5000/admin/login
- **Username:** admin
- **Password:** admin123

---

## 📁 Project Structure

```
lifelink2/
├── app.py                     ← Flask backend (all routes + DB)
├── requirements.txt
├── lifelink.db                ← SQLite DB (auto-created on first run)
│
├── templates/
│   ├── base.html              ← Shared layout, navbar, footer
│   ├── home.html              ← Landing page with hero + stats
│   ├── register.html          ← Donor registration + password strength
│   ├── login.html             ← User login
│   ├── dashboard.html         ← User profile, edit, security, emergency
│   ├── admin_login.html       ← Admin authentication
│   ├── admin.html             ← Full admin panel with donor management
│   ├── search.html            ← Live AJAX donor search
│   ├── about.html             ← Donation awareness + timeline
│   ├── contact.html           ← Contact form + FAQ
│   └── future.html            ← Roadmap / upcoming features
│
└── static/
    ├── css/style.css          ← Full design system (900+ lines)
    └── js/main.js             ← All interactions + AJAX (400+ lines)
```

---

## ✨ Features

### User Features
- ✅ Register as donor (name, age, gender, blood group, organ, location)
- ✅ Secure login / logout with sessions
- ✅ Personal dashboard with profile editing
- ✅ Change password (with strength meter)
- ✅ View/update availability status
- ✅ Emergency blood/organ request broadcast
- ✅ Activity log

### Admin Features
- ✅ Separate admin login (protected route)
- ✅ View all donors in table with filters
- ✅ Verify / unverify donors
- ✅ Delete donor records
- ✅ View contact messages
- ✅ View emergency requests
- ✅ Activity log across all users

### UI/UX Features
- ✅ Custom animated cursor
- ✅ Page transition animations
- ✅ Heartbeat hero animation + ECG line
- ✅ Scroll-triggered animations (AOS system)
- ✅ Confetti + celebration popup on registration
- ✅ Toast notifications
- ✅ Ripple effects on buttons
- ✅ Password strength meter
- ✅ Animated counter numbers
- ✅ Loading progress bar
- ✅ Fully responsive (mobile hamburger menu)
- ✅ Custom scrollbar

### Contact Options (Per Donor Card)
- ✉️ Email (mailto:)
- 💬 SMS (sms:)
- 📞 Phone Call (tel:)

---

## 🗄️ Database Tables

| Table | Purpose |
|-------|---------|
| users | All registered donors with profile + auth |
| admins | Admin accounts |
| contacts | Contact form submissions |
| requests | Emergency blood/organ requests |
| activity | User action audit log |

---

## 📞 Contact

- **Email:** arjunkumarazmeera@gmail.com
- **Phone:** +91 9000526237
- **Location:** Hyderabad, Telangana, India

---

*Built with Flask + SQLite + Vanilla JS. No external JS frameworks required.*
