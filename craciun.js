/* =========================================
1. CORTINĂ DE ÎNCEPUT
   ========================================= */
window.addEventListener('load', () => {
  setTimeout(() => {
    const intro = document.getElementById('introScreen');
    if (intro) intro.classList.add('hide');
  }, 3050);
});

/* =========================================
2. NINSOARE & LUMINI BOKEH PE FUNDAL
   ========================================= */
const canvas = document.getElementById('snowCanvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Fulgi fini
  const flakes = Array.from({ length: 45 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.2 + 0.8,
    speedY: Math.random() * 0.8 + 0.25,
    speedX: Math.random() * 0.4 - 0.2,
    gold: Math.random() > 0.7
  }));

  // Globuri difuze de lumină (Bokeh)
  const bokeh = Array.from({ length: 12 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 35 + 18,
    speedY: Math.random() * 0.25 + 0.1,
    isRed: Math.random() > 0.5
  }));

  function renderAtmosphere() {
    ctx.clearRect(0, 0, width, height);

    // Desenează luminile Bokeh
    bokeh.forEach(b => {
      const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      grad.addColorStop(0, b.isRed ? 'rgba(158, 27, 36, 0.08)' : 'rgba(216, 180, 90, 0.07)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();

      b.y -= b.speedY;
      if (b.y < -b.r) { b.y = height + b.r; b.x = Math.random() * width; }
    });

    // Desenează fulgii
    flakes.forEach(f => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.gold ? 'rgba(246, 224, 158, 0.6)' : 'rgba(255, 255, 255, 0.4)';
      ctx.fill();

      f.y += f.speedY;
      f.x += f.speedX;

      if (f.y > height) { f.y = -5; f.x = Math.random() * width; }
      if (f.x > width) f.x = 0;
      if (f.x < 0) f.x = width;
    });

    requestAnimationFrame(renderAtmosphere);
  }
  renderAtmosphere();
}

/* =========================================
3. COUNTDOWN OFERTĂ (PÂNĂ PE 31 DECEMBRIE)
   ========================================= */
function updateCountdown() {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const now = new Date();
  let offerEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
  if (now > offerEnd) {
    offerEnd = new Date(now.getFullYear() + 1, 11, 31, 23, 59, 59);
  }

  const diff = offerEnd - now;
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);

  daysEl.textContent = String(d).padStart(2, '0');
  hoursEl.textContent = String(h).padStart(2, '0');
  minutesEl.textContent = String(m).padStart(2, '0');
  secondsEl.textContent = String(s).padStart(2, '0');
}
setInterval(updateCountdown, 1000);
updateCountdown();

/* =========================================
4. MODAL REZERVARE + TELEFON + COD UNIC
   ========================================= */
const offerModal = document.getElementById('offerModal');
const selectedOfferName = document.getElementById('selectedOfferName');
const closeModalBtn = document.getElementById('closeModalBtn');
const offerForm = document.getElementById('offerForm');
const rezFormStep = document.getElementById('rezFormStep');
const rezSuccessStep = document.getElementById('rezSuccessStep');
const rezPhoneInput = document.getElementById('rezPhone');

// Telefon: permite DOAR cifre, maxim 10 caractere
if (rezPhoneInput) {
  rezPhoneInput.addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '').slice(0, 10);
  });
}

// Deschidere modal
document.querySelectorAll('[data-offer]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (selectedOfferName) {
      selectedOfferName.textContent = btn.dataset.offer;
    }
    if (rezFormStep) rezFormStep.style.display = 'block';
    if (rezSuccessStep) rezSuccessStep.style.display = 'none';
    if (offerForm) offerForm.reset();
    if (offerModal) offerModal.classList.add('open');
  });
});

// Închidere modal
function closeRezModal() {
  if (offerModal) offerModal.classList.remove('open');
}

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeRezModal);
}

if (offerModal) {
  offerModal.addEventListener('click', (e) => {
    if (e.target === offerModal) closeRezModal();
  });
}

// Trimitere formular și afișare pop-up confirmare
if (offerForm) {
  offerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameEl = document.getElementById('rezName');
    const emailEl = document.getElementById('rezEmail');
    const storeEl = document.getElementById('rezStore');

    const name = nameEl ? nameEl.value.trim() : '';
    const phone = rezPhoneInput ? rezPhoneInput.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const store = storeEl ? storeEl.value : '';

if (phone.length !== 10) {
      showCustomAlert(
        'Număr de telefon invalid',
        'Te rugăm să introduci un număr de telefon valid format din exact 10 cifre (ex: 07xxxxxxxx).',
        rezPhoneInput
      );
      return;
    }

    // Generare număr unic de rezervare (ex: #REZ-IM-4829)
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const rezCode = `#REZ-IM-${randomDigits}`;

    const succName = document.getElementById('succRezName');
    const succEmail = document.getElementById('succRezEmail');
    const succCode = document.getElementById('succRezCode');
    const succProduct = document.getElementById('succRezProduct');
    const succStore = document.getElementById('succRezStore');
    const succPhone = document.getElementById('succRezPhone');

    if (succName) succName.textContent = name;
    if (succEmail) succEmail.textContent = email;
    if (succCode) succCode.textContent = rezCode;
    if (succProduct) succProduct.textContent = 'Chitară Acustică (-50%)';
    if (succStore) succStore.textContent = store;
    if (succPhone) succPhone.textContent = phone;

    if (rezFormStep) rezFormStep.style.display = 'none';
    if (rezSuccessStep) rezSuccessStep.style.display = 'block';
  });
}

// Buton copiere cod rezervare
const copyRezCodeBtn = document.getElementById('copyRezCodeBtn');
if (copyRezCodeBtn) {
  copyRezCodeBtn.addEventListener('click', () => {
    const codeEl = document.getElementById('succRezCode');
    if (!codeEl) return;
    navigator.clipboard.writeText(codeEl.textContent).then(() => {
      copyRezCodeBtn.textContent = 'Copiat ✓';
      setTimeout(() => {
        copyRezCodeBtn.textContent = 'Copiază codul';
      }, 2000);
    });
  });
}

// Buton "Înapoi la ofertă"
const doneRezBtn = document.getElementById('doneRezBtn');
if (doneRezBtn) {
  doneRezBtn.addEventListener('click', closeRezModal);
}


// Funcție pop-up custom în stil InstruMentis
const imAlertModal = document.getElementById('imAlertModal');
const imAlertTitle = document.getElementById('imAlertTitle');
const imAlertMsg = document.getElementById('imAlertMsg');
const imAlertOkBtn = document.getElementById('imAlertOkBtn');

function showCustomAlert(title, message, fieldToFocus) {
  if (!imAlertModal) return;
  if (imAlertTitle) imAlertTitle.textContent = title;
  if (imAlertMsg) imAlertMsg.textContent = message;
  imAlertModal.classList.add('open');

  if (fieldToFocus) {
    fieldToFocus.classList.add('im-field-error');
  }

  const closeAlert = () => {
    imAlertModal.classList.remove('open');
    if (fieldToFocus) {
      fieldToFocus.focus();
    }
  };

  if (imAlertOkBtn) {
    imAlertOkBtn.onclick = closeAlert;
  }
  imAlertModal.onclick = (e) => {
    if (e.target === imAlertModal) closeAlert();
  };
}

// Scoate bordura roșie când utilizatorul începe să tasteze din nou
if (rezPhoneInput) {
  rezPhoneInput.addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '').slice(0, 10);
    this.classList.remove('im-field-error');
  });
}