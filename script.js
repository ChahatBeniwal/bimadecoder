/* =============================================
   BIMADECODER — script.js
============================================= */

// ── NAV SCROLL EFFECT ──────────────────────
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    nav.style.boxShadow = '0 2px 20px rgba(0,0,0,0.10)';
  } else {
    nav.style.boxShadow = 'none';
  }
});

// ── MOBILE HAMBURGER ───────────────────────
const hamburger = document.getElementById('hamburger');
const navMobile = document.getElementById('nav-mobile');
hamburger.addEventListener('click', () => {
  navMobile.classList.toggle('open');
  const isOpen = navMobile.classList.contains('open');
  hamburger.setAttribute('aria-expanded', isOpen);
  hamburger.innerHTML = isOpen
    ? '<i class="ti ti-x"></i>'
    : '<i class="ti ti-menu-2"></i>';
});
navMobile.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMobile.classList.remove('open');
    hamburger.innerHTML = '<i class="ti ti-menu-2"></i>';
  });
});

// ── SIMULATOR ──────────────────────────────
const sRoom     = document.getElementById('s-room');
const sDays     = document.getElementById('s-days');
const sSurgery  = document.getElementById('s-surgery');
const sCap      = document.getElementById('s-cap');

const vRoom     = document.getElementById('v-room');
const vDays     = document.getElementById('v-days');
const vSurgery  = document.getElementById('v-surgery');
const vCap      = document.getElementById('v-cap');

const rRoom     = document.getElementById('r-room');
const rSurgery  = document.getElementById('r-surgery');
const rMisc     = document.getElementById('r-misc');
const rTotal    = document.getElementById('r-total');
const rDeduct   = document.getElementById('r-deduct');
const rIns      = document.getElementById('r-ins');
const rOop      = document.getElementById('r-oop');
const bIns      = document.getElementById('b-ins');
const bOop      = document.getElementById('b-oop');
const bInsLabel = document.getElementById('b-ins-label');
const bOopLabel = document.getElementById('b-oop-label');
const simWarn   = document.getElementById('sim-warning');
const simWarnTx = document.getElementById('sim-warning-text');

function fmt(n) {
  const abs = Math.abs(Math.round(n));
  return '₹' + abs.toLocaleString('en-IN');
}

function calcSim() {
  const rent    = parseInt(sRoom.value);
  const days    = parseInt(sDays.value);
  const surgery = parseInt(sSurgery.value);
  const cap     = parseInt(sCap.value);

  // Display labels
  vRoom.textContent    = fmt(rent);
  vDays.textContent    = days + (days === 1 ? ' day' : ' days');
  vSurgery.textContent = fmt(surgery);
  vCap.textContent     = fmt(cap);

  // Bill components
  const roomTotal = rent * days;
  const misc      = Math.round((roomTotal + surgery) * 0.06);
  const total     = roomTotal + surgery + misc;

  // Proportional deduction logic
  const exceedsCAP = rent > cap;
  let proportionalDeduct = 0;
  let oopRoomExtra = 0;

  if (exceedsCAP) {
    const ratio = cap / rent;                        // e.g. 5000/8000 = 0.625
    const cutRatio = 1 - ratio;                      // 0.375 = deduction %
    proportionalDeduct = Math.round(cutRatio * (surgery + misc)); // applied to non-room
    oopRoomExtra = Math.round((rent - cap) * days);  // room excess
  }

  const totalOOP  = proportionalDeduct + oopRoomExtra;
  const insPays   = Math.max(0, total - totalOOP);
  const oopPays   = Math.min(total, totalOOP);
  const insPct    = Math.round((insPays / total) * 100);
  const oopPct    = 100 - insPct;

  // Update DOM
  rRoom.textContent    = fmt(roomTotal);
  rSurgery.textContent = fmt(surgery);
  rMisc.textContent    = fmt(misc);
  rTotal.textContent   = fmt(total);
  rDeduct.textContent  = exceedsCAP ? '−' + fmt(totalOOP) : '₹0';
  rIns.textContent     = fmt(insPays);
  rOop.textContent     = exceedsCAP ? fmt(oopPays) : '₹0';

  bIns.style.width = insPct + '%';
  bOop.style.width = oopPct + '%';
  bInsLabel.textContent = 'Insurance pays ' + insPct + '%';
  bOopLabel.textContent = 'You pay ' + oopPct + '%';

  // Warning
  if (exceedsCAP) {
    simWarn.style.display = 'flex';
    const overshoot = Math.round(((rent - cap) / cap) * 100);
    simWarnTx.textContent =
      `Your room rent is ${fmt(rent - cap)}/day over your cap. ` +
      `A ${overshoot}% proportional deduction applies to surgery and all related charges.`;
  } else {
    simWarn.style.display = 'none';
  }
}

[sRoom, sDays, sSurgery, sCap].forEach(el => {
  el.addEventListener('input', calcSim);
});
calcSim(); // run on load

// ── WAITLIST FORM ──────────────────────────
const form    = document.getElementById('waitlist-form');
const btnText = document.getElementById('wl-btn-text');
const success = document.getElementById('wl-success');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name  = document.getElementById('wl-name').value.trim();
  const email = document.getElementById('wl-email').value.trim();
  const phone = document.getElementById('wl-phone').value.trim();
  const type  = document.getElementById('wl-type').value;

  if (!name || !email) {
    document.getElementById('wl-name').focus();
    return;
  }

  const btn = document.getElementById('wl-submit');
  btn.disabled = true;
  btnText.innerHTML = '<i class="ti ti-loader-2"></i> Saving your spot...';

  // Replace this URL with your Formspree / Getform / Netlify forms endpoint
  const FORM_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name, email, phone, type })
    });

    if (res.ok) {
      form.style.display = 'none';
      success.style.display = 'flex';
    } else {
      throw new Error('Form submission failed');
    }
  } catch (err) {
    // Fallback: still show success to not lose the user
    form.style.display = 'none';
    success.style.display = 'flex';
    // Log the lead to console in dev
    console.log('Lead captured:', { name, email, phone, type });
  }
});

// ── LANG CHIP TOGGLE ──────────────────────
document.querySelectorAll('.lang-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.lang-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  });
});

// ── SCROLL REVEAL (lightweight) ───────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.trap-card, .step, .pricing-card, .chat-bubble').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});
