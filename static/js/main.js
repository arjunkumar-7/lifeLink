/* ═══════════════════════════════════════════════
   LifeLink v2 — main.js
   Custom cursor, AOS, forms, auth, admin, search
═══════════════════════════════════════════════ */

'use strict';

// ── Cursor ──────────────────────────────────────
(function() {
  const cur = document.querySelector('.cursor');
  const ring = document.querySelector('.cursor-ring');
  if (!cur) return;
  let mx=0, my=0, rx=0, ry=0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx+'px'; cur.style.top = my+'px';
  });
  (function animRing() {
    rx += (mx - rx) * .13;
    ry += (my - ry) * .13;
    ring.style.left = rx+'px'; ring.style.top = ry+'px';
    requestAnimationFrame(animRing);
  })();
})();

// ── Navbar scroll ────────────────────────────────
window.addEventListener('scroll', () => {
  document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 60);
});

// ── Hamburger ────────────────────────────────────
document.querySelector('.hamburger')?.addEventListener('click', function() {
  this.classList.toggle('open');
  document.querySelector('.nav-links')?.classList.toggle('open');
});

// ── Active nav link ───────────────────────────────
(function() {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-links a').forEach(a => {
    const h = a.getAttribute('href');
    if (h === path || (h !== '/' && path.startsWith(h))) a.classList.add('active');
  });
})();

// ── AOS ───────────────────────────────────────────
(function() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: .1 });
  document.querySelectorAll('.aos, .aos-left, .aos-right').forEach(el => obs.observe(el));
})();

// ── Counter animation ─────────────────────────────
(function() {
  function animCount(el, target, dur=1800) {
    let start;
    const step = ts => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / dur, 1);
      el.textContent = Math.floor(prog * prog * target); // ease-in
      if (prog < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const t = parseInt(e.target.dataset.count);
        if (!isNaN(t)) { animCount(e.target, t); obs.unobserve(e.target); }
      }
    });
  }, { threshold: .6 });
  document.querySelectorAll('[data-count]').forEach(el => obs.observe(el));
})();

// ── Loading bar ───────────────────────────────────
const loadingBar = document.getElementById('loading-bar');
function showLoading() {
  if (!loadingBar) return;
  loadingBar.style.display = 'block';
  loadingBar.style.width = '0';
  setTimeout(() => loadingBar.style.width = '70%', 50);
}
function hideLoading() {
  if (!loadingBar) return;
  loadingBar.style.width = '100%';
  setTimeout(() => { loadingBar.style.display = 'none'; loadingBar.style.width = '0'; }, 400);
}

// ── Page transition ───────────────────────────────
(function() {
  const veil = document.querySelector('.page-veil');
  if (!veil) return;
  // Exit animation on page load
  veil.classList.add('slide-out');
  // Enter animation on link click
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto')
        || href.startsWith('tel') || href.startsWith('sms')
        || href.startsWith('javascript') || a.hasAttribute('target')
        || a.hasAttribute('data-no-transition')) return;
    a.addEventListener('click', e => {
      e.preventDefault();
      veil.classList.remove('slide-out');
      veil.classList.add('slide-in');
      setTimeout(() => window.location.href = href, 440);
    });
  });
})();

// ── Toast ─────────────────────────────────────────
function toast(msg, type='success') {
  const icons = { success:'✓', error:'✕', warning:'⚠' };
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="t-icon">${icons[type]||'ℹ'}</span><span>${msg}</span>`;
  document.body.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('show')));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 450); }, 4000);
}

// ── Celebration ───────────────────────────────────
function celebrate(title='You Saved a Life!', sub='Your registration brings hope to someone waiting for a miracle. Thank you.') {
  const bd = document.createElement('div');
  bd.className = 'celebration-backdrop';
  const colors = ['#C1272D','#E05050','#D4A843','#EFC96A','#fff','#FF6B6B'];
  let conf = '';
  for (let i=0; i<70; i++) {
    const c = colors[Math.floor(Math.random()*colors.length)];
    const s = Math.random()*8+4;
    conf += `<div class="confetti" style="left:${Math.random()*100}vw;top:-20px;background:${c};width:${s}px;height:${s}px;border-radius:${Math.random()>.5?'50%':'2px'};animation-duration:${Math.random()*3+2}s;animation-delay:${Math.random()*1.5}s;"></div>`;
  }
  bd.innerHTML = `${conf}
    <div class="celebration-card">
      <span class="cel-heart">❤️</span>
      <h2 class="cel-title">${title}</h2>
      <p class="cel-sub">${sub}</p>
      <button class="btn btn-crimson btn-md" onclick="this.closest('.celebration-backdrop').remove()">
        Continue ✨
      </button>
    </div>`;
  document.body.appendChild(bd);
  requestAnimationFrame(() => requestAnimationFrame(() => bd.classList.add('open')));
}

// ── Ripple effect ──────────────────────────────────
document.addEventListener('mousedown', e => {
  const btn = e.target.closest('.btn, .btn-submit, .nav-btn');
  if (!btn) return;
  const r = document.createElement('span');
  const rect = btn.getBoundingClientRect();
  r.style.cssText = `
    position:absolute;border-radius:50%;pointer-events:none;
    width:6px;height:6px;
    left:${e.clientX-rect.left}px;top:${e.clientY-rect.top}px;
    background:rgba(255,255,255,.3);
    transform:scale(0);animation:rpl .55s ease-out forwards;`;
  if (!document.getElementById('rpl-style')) {
    const s = document.createElement('style');
    s.id = 'rpl-style';
    s.textContent = '@keyframes rpl{to{transform:scale(80);opacity:0}}';
    document.head.appendChild(s);
  }
  btn.style.position = btn.style.position || 'relative';
  btn.style.overflow = 'hidden';
  btn.appendChild(r);
  setTimeout(() => r.remove(), 600);
});

// ── Password strength ──────────────────────────────
function checkStrength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0-4
}
document.querySelectorAll('[data-pw-strength]').forEach(input => {
  const bars = document.querySelectorAll(`[data-pw-bars="${input.dataset.pwStrength}"] .pw-bar`);
  const label = document.querySelector(`[data-pw-label="${input.dataset.pwStrength}"]`);
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const classes = ['', 'weak', 'medium', 'medium', 'strong'];
  input.addEventListener('input', () => {
    const s = checkStrength(input.value);
    bars.forEach((b, i) => { b.className = 'pw-bar'; if (i < s) b.classList.add(classes[s]); });
    if (label) label.textContent = input.value ? labels[s] : '';
  });
});

// ════════════════════════════════════════════════
// REGISTER FORM
// ════════════════════════════════════════════════
const regForm = document.getElementById('register-form');
if (regForm) {
  regForm.addEventListener('submit', async e => {
    e.preventDefault();
    const fields = ['name','age','gender','email','phone','blood_group','organ','location','password'];
    let ok = true;
    const data = {};

    fields.forEach(f => {
      const el = regForm.querySelector(`[name="${f}"]`);
      const err = regForm.querySelector(`[data-err="${f}"]`);
      const v = el ? el.value.trim() : '';
      if (!v) {
        err?.classList.add('show');
        if (err) err.textContent = 'This field is required';
        el?.classList.add('error');
        ok = false;
      } else {
        err?.classList.remove('show'); el?.classList.remove('error');
        data[f] = v;
      }
    });

    // Email
    const emailEl = regForm.querySelector('[name="email"]');
    if (emailEl?.value && !/\S+@\S+\.\S+/.test(emailEl.value)) {
      const err = regForm.querySelector('[data-err="email"]');
      if (err) { err.textContent = 'Enter a valid email'; err.classList.add('show'); }
      emailEl.classList.add('error'); ok = false;
    }
    // Age
    const ageEl = regForm.querySelector('[name="age"]');
    if (ageEl?.value && (parseInt(ageEl.value)<18 || parseInt(ageEl.value)>65)) {
      const err = regForm.querySelector('[data-err="age"]');
      if (err) { err.textContent = 'Age must be 18–65'; err.classList.add('show'); }
      ageEl.classList.add('error'); ok = false;
    }
    // Password confirm
    const pw = regForm.querySelector('[name="password"]')?.value;
    const cpw = regForm.querySelector('[name="confirm_password"]')?.value;
    const cpwErr = regForm.querySelector('[data-err="confirm_password"]');
    if (pw && cpw && pw !== cpw) {
      if (cpwErr) { cpwErr.textContent = 'Passwords do not match'; cpwErr.classList.add('show'); }
      ok = false;
    } else cpwErr?.classList.remove('show');

    if (!ok) return;
    const btn = regForm.querySelector('[type="submit"]');
    btn.disabled = true; btn.textContent = 'Registering...'; showLoading();

    try {
      const res = await fetch('/register', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
      });
      const j = await res.json(); hideLoading();
      if (j.success) {
        regForm.reset();
        celebrate('Welcome to LifeLink! ❤️', 'Your donor profile is live. You can now login and start saving lives.');
        setTimeout(() => window.location.href='/login', 5000);
      } else { toast(j.message, 'error'); btn.disabled=false; btn.textContent='Create Account'; }
    } catch {
      hideLoading(); toast('Connection error. Please try again.','error');
      btn.disabled=false; btn.textContent='Create Account';
    }
  });
  // Clear errors on input
  regForm.querySelectorAll('input, select').forEach(el => {
    el.addEventListener('input', () => {
      el.classList.remove('error');
      regForm.querySelector(`[data-err="${el.name}"]`)?.classList.remove('show');
    });
  });
}

// ════════════════════════════════════════════════
// LOGIN FORM
// ════════════════════════════════════════════════
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const email = loginForm.querySelector('[name="email"]').value.trim();
    const pw    = loginForm.querySelector('[name="password"]').value;
    if (!email || !pw) { toast('Please fill all fields','error'); return; }
    const btn = loginForm.querySelector('[type="submit"]');
    btn.disabled=true; btn.textContent='Logging in...'; showLoading();
    try {
      const res = await fetch('/login', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ email, password:pw })
      });
      const j = await res.json(); hideLoading();
      if (j.success) { toast('Welcome back! 🎉'); setTimeout(() => window.location.href=j.redirect, 800); }
      else { toast(j.message,'error'); btn.disabled=false; btn.textContent='Login'; }
    } catch {
      hideLoading(); toast('Connection error','error');
      btn.disabled=false; btn.textContent='Login';
    }
  });
}

// ════════════════════════════════════════════════
// ADMIN LOGIN FORM
// ════════════════════════════════════════════════
const adminLoginForm = document.getElementById('admin-login-form');
if (adminLoginForm) {
  adminLoginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const username = adminLoginForm.querySelector('[name="username"]').value.trim();
    const pw       = adminLoginForm.querySelector('[name="password"]').value;
    if (!username || !pw) { toast('Please fill all fields','error'); return; }
    const btn = adminLoginForm.querySelector('[type="submit"]');
    btn.disabled=true; btn.textContent='Verifying...'; showLoading();
    try {
      const res = await fetch('/admin/login', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ username, password:pw })
      });
      const j = await res.json(); hideLoading();
      if (j.success) { toast('Admin access granted ✓'); setTimeout(() => window.location.href=j.redirect, 700); }
      else { toast(j.message,'error'); btn.disabled=false; btn.textContent='Admin Login'; }
    } catch {
      hideLoading(); toast('Connection error','error');
      btn.disabled=false; btn.textContent='Admin Login';
    }
  });
}

// ════════════════════════════════════════════════
// DASHBOARD — Edit profile
// ════════════════════════════════════════════════
const profileForm = document.getElementById('profile-form');
if (profileForm) {
  profileForm.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(profileForm));
    const btn = profileForm.querySelector('[type="submit"]');
    btn.disabled=true; btn.textContent='Saving...'; showLoading();
    try {
      const res = await fetch('/dashboard/update', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
      });
      const j = await res.json(); hideLoading();
      if (j.success) { toast(j.message); btn.textContent='Saved ✓'; setTimeout(()=>{ btn.disabled=false; btn.textContent='Save Changes'; },2000); }
      else { toast(j.message,'error'); btn.disabled=false; btn.textContent='Save Changes'; }
    } catch { hideLoading(); toast('Error saving','error'); btn.disabled=false; btn.textContent='Save Changes'; }
  });
}

// Change password
const pwForm = document.getElementById('pw-form');
if (pwForm) {
  pwForm.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(pwForm));
    if (d.new_password !== d.confirm_new) { toast('Passwords do not match','error'); return; }
    const btn = pwForm.querySelector('[type="submit"]');
    btn.disabled=true; btn.textContent='Changing...'; showLoading();
    try {
      const res = await fetch('/dashboard/change-password', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(d)
      });
      const j = await res.json(); hideLoading();
      if (j.success) { toast(j.message); pwForm.reset(); }
      else { toast(j.message,'error'); }
      btn.disabled=false; btn.textContent='Change Password';
    } catch { hideLoading(); toast('Error','error'); btn.disabled=false; btn.textContent='Change Password'; }
  });
}

// Dashboard tabs
document.querySelectorAll('.dash-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.dash-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${target}`)?.classList.add('active');
  });
});
// Activate first tab
document.querySelector('.dash-tab-btn')?.click();

// Dashboard sidebar nav
document.querySelectorAll('.dash-nav-item[data-section]').forEach(item => {
  item.addEventListener('click', () => {
    const section = item.dataset.section;
    document.querySelectorAll('.dash-nav-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.dash-section-page').forEach(s => s.style.display='none');
    item.classList.add('active');
    document.getElementById(`dsec-${section}`)?.style.setProperty('display','block');
  });
});
document.querySelector('.dash-nav-item[data-section]')?.click();

// ════════════════════════════════════════════════
// SEARCH (AJAX)
// ════════════════════════════════════════════════
const searchForm = document.getElementById('search-form');
if (searchForm) {
  searchForm.addEventListener('submit', async e => {
    e.preventDefault();
    const bg   = document.getElementById('f-blood')?.value   || '';
    const org  = document.getElementById('f-organ')?.value   || '';
    const loc  = document.getElementById('f-location')?.value|| '';
    const avail= document.getElementById('f-avail')?.value   || '';
    showLoading();
    try {
      const url = `/search?blood_group=${encodeURIComponent(bg)}&organ=${encodeURIComponent(org)}&location=${encodeURIComponent(loc)}&availability=${encodeURIComponent(avail)}`;
      const res = await fetch(url, { headers:{'X-Requested-With':'XMLHttpRequest'} });
      const donors = await res.json();
      hideLoading();
      renderDonors(donors);
    } catch { hideLoading(); toast('Search failed','error'); }
  });
}

function availBadge(a) {
  if (a === 'Available')       return '<span class="badge badge-avail">● Available</span>';
  if (a === 'Recently Donated') return '<span class="badge badge-recent">● Recently Donated</span>';
  return '<span class="badge badge-unavail">● Unavailable</span>';
}
function verifBadge(v) {
  return v ? '<span class="badge badge-verified">✓ Verified</span>' : '<span class="badge badge-unverif">Unverified</span>';
}

function renderDonors(donors) {
  const grid = document.getElementById('donors-grid');
  const cnt  = document.getElementById('results-count');
  if (!grid) return;
  if (cnt) cnt.innerHTML = `<strong>${donors.length}</strong> donor${donors.length!==1?'s':''} found`;
  if (!donors.length) {
    grid.innerHTML = `<div class="no-donors"><span class="nd-icon">🔍</span><h3>No Donors Found</h3><p>Try adjusting your filters or <a href="/register" style="color:var(--crimson)">register as a donor</a>.</p></div>`;
    return;
  }
  grid.innerHTML = donors.map((d,i) => `
    <div class="card donor-card" style="animation:fadeIn .4s ${i*.07}s both">
      <div class="dc-top">
        <div class="dc-avatar">${d.name[0].toUpperCase()}</div>
        <div>
          <div class="dc-name">${d.name}</div>
          <div class="dc-meta">${d.age} yrs • ${d.gender}</div>
        </div>
      </div>
      <div class="badge-row">
        <span class="badge badge-blood">🩸 ${d.blood_group}</span>
        <span class="badge badge-organ">🫀 ${d.organ}</span>
        <span class="badge badge-loc">📍 ${d.location}</span>
        ${availBadge(d.availability)}
        ${verifBadge(d.verified)}
      </div>
      <div class="dc-actions">
        <a href="mailto:${d.email}" class="action-btn email">✉ Email</a>
        <a href="sms:${d.phone}" class="action-btn sms">💬 SMS</a>
        <a href="tel:${d.phone}" class="action-btn call">📞 Call</a>
      </div>
    </div>`).join('');
}

// ════════════════════════════════════════════════
// CONTACT FORM
// ════════════════════════════════════════════════
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(contactForm));
    if (!data.name||!data.email||!data.message) { toast('Please fill all required fields','error'); return; }
    const btn = contactForm.querySelector('[type="submit"]');
    btn.disabled=true; btn.textContent='Sending...'; showLoading();
    try {
      const res = await fetch('/contact', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
      });
      const j = await res.json(); hideLoading();
      if (j.success) { contactForm.reset(); toast('Message sent! We\'ll respond soon. ❤️'); }
      else { toast('Failed to send. Try again.','error'); }
      btn.disabled=false; btn.textContent='Send Message';
    } catch { hideLoading(); toast('Error','error'); btn.disabled=false; btn.textContent='Send Message'; }
  });
}

// ════════════════════════════════════════════════
// EMERGENCY REQUEST
// ════════════════════════════════════════════════
const emergencyForm = document.getElementById('emergency-form');
if (emergencyForm) {
  emergencyForm.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(emergencyForm));
    const btn = emergencyForm.querySelector('[type="submit"]');
    btn.disabled=true; btn.textContent='Broadcasting...'; showLoading();
    try {
      const res = await fetch('/emergency', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
      });
      const j = await res.json(); hideLoading();
      if (j.success) { emergencyForm.reset(); toast(j.message); }
      else { toast('Error','error'); }
      btn.disabled=false; btn.textContent='🚨 Broadcast Emergency';
    } catch { hideLoading(); toast('Error','error'); btn.disabled=false; btn.textContent='🚨 Broadcast Emergency'; }
  });
}

// ════════════════════════════════════════════════
// ADMIN PANEL
// ════════════════════════════════════════════════
// Admin tabs
document.querySelectorAll('.admin-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`atab-${target}`)?.classList.add('active');
  });
});
document.querySelector('.admin-tab')?.click();

// Verify / Reject donor
document.querySelectorAll('.dt-btn-verify').forEach(btn => {
  btn.addEventListener('click', async () => {
    const uid = btn.dataset.uid;
    const res = await fetch(`/admin/verify/${uid}`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({ action:'verify' })
    });
    const j = await res.json();
    if (j.success) { toast('Donor verified ✓'); btn.closest('tr').querySelector('.status-cell').innerHTML='<span class="badge badge-verified">Verified</span>'; }
  });
});
document.querySelectorAll('.dt-btn-reject').forEach(btn => {
  btn.addEventListener('click', async () => {
    const uid = btn.dataset.uid;
    const res = await fetch(`/admin/verify/${uid}`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({ action:'reject' })
    });
    const j = await res.json();
    if (j.success) { toast('Donor status updated','warning'); btn.closest('tr').querySelector('.status-cell').innerHTML='<span class="badge badge-unverif">Unverified</span>'; }
  });
});

// Delete donor
document.querySelectorAll('.dt-btn-delete').forEach(btn => {
  btn.addEventListener('click', async () => {
    if (!confirm('Delete this donor record permanently?')) return;
    const uid = btn.dataset.uid;
    const res = await fetch(`/admin/delete/${uid}`, { method:'POST' });
    const j = await res.json();
    if (j.success) { toast('Record deleted'); btn.closest('tr').remove(); }
  });
});

// Admin table search filter
const adminSearch = document.getElementById('admin-search');
if (adminSearch) {
  adminSearch.addEventListener('input', () => {
    const q = adminSearch.value.toLowerCase();
    document.querySelectorAll('#atab-donors tbody tr').forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

// ── Exports ──────────────────────────────────────
window.LifeLink = { toast, celebrate, showLoading, hideLoading };
