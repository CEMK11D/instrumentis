/* ========================================
1. STARE, STOCURI ȘI ELEMENTE HTML
======================================== */

const FREE_MIC_ID = 'promo-free-mic-2026';
const FREE_MIC_ITEM = {
    id: FREE_MIC_ID,
    name: 'Microfon InstruMentis (CADOU)',
    price: 0,
    image: 'Microfon.jpg', 
    isGift: true
};

const state = {
    cart: JSON.parse(
        localStorage.getItem('instrumentis-cart') || '[]'
    )
};

// Sincronizare stocuri salvate local (ca să scadă când se plasează comenzi)
if (typeof products !== 'undefined') {
    const savedStocks = JSON.parse(localStorage.getItem('instrumentis-stocks') || '{}');
    products.forEach(p => {
        if (savedStocks[p.id] !== undefined) {
            p.stock = savedStocks[p.id];
        } else if (p.stock === undefined) {
            p.stock = 20;
        }
    });
}

function saveStocks() {
    if (typeof products === 'undefined') return;
    const stockMap = {};
    products.forEach(p => { stockMap[p.id] = p.stock; });
    localStorage.setItem('instrumentis-stocks', JSON.stringify(stockMap));
}

function getStockBadgeHTML(stock, isModal = false) {
    const fontSize = isModal ? '12px' : '11px';
    const padding = isModal ? '4px 10px' : '3px 8px';

    if (stock <= 0) {
        return `<span style="display:inline-flex; align-items:center; gap:5px; font-size:${fontSize}; font-weight:500; color:#f87171; background:rgba(248,113,113,0.1); border:1px solid rgba(248,113,113,0.25); padding:${padding}; border-radius:999px;">
            <span style="width:6px; height:6px; border-radius:50%; background:#f87171;"></span> Stoc epuizat
        </span>`;
    }
    if (stock <= 5) {
        return `<span style="display:inline-flex; align-items:center; gap:5px; font-size:${fontSize}; font-weight:500; color:#fbbf24; background:rgba(251,191,36,0.1); border:1px solid rgba(251,191,36,0.25); padding:${padding}; border-radius:999px;">
            <span style="width:6px; height:6px; border-radius:50%; background:#fbbf24;"></span> Stoc limitat: ${stock} buc.
        </span>`;
    }
    return `<span style="display:inline-flex; align-items:center; gap:5px; font-size:${fontSize}; font-weight:500; color:#4ade80; background:rgba(74,222,128,0.08); border:1px solid rgba(74,222,128,0.22); padding:${padding}; border-radius:999px;">
        <span style="width:6px; height:6px; border-radius:50%; background:#4ade80;"></span> În stoc: ${stock} buc.
    </span>`;
}

const $ = selector => document.querySelector(selector);

const grid = $('#productGrid');
const filter = $('#filter');
const search = $('#search');


/* ========================================
2. CATEGORII
======================================== */

if (filter && typeof products !== 'undefined') {
    const uniqueCategories = [...new Set(products.map(product => product.category))];

    uniqueCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filter.appendChild(option);
    });

    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get('categorie');
    if (initialCategory && uniqueCategories.includes(initialCategory)) {
        filter.value = initialCategory;
    }
}


/* ========================================
3. FORMATAREA PREȚURILOR
======================================== */

function money(price) {
    return new Intl.NumberFormat('ro-RO').format(price) + ' LEI';
}


/* ========================================
4. AFIȘAREA PRODUSELOR (CU „VEZI MAI MULT” PE MOBIL)
======================================== */

let mobileVisibleCount = 6;
const MOBILE_STEP = 6;

function isMobileView() {
    return window.innerWidth <= 768;
}

function renderProducts() {
    if (!grid || typeof products === 'undefined') return;
    
    const query = search ? search.value.toLowerCase().trim() : '';
    const category = filter ? filter.value : '';
    const minInput = $('#minPrice');
    const maxInput = $('#maxPrice');

    const minPrice = (minInput && minInput.value !== '') ? Number(minInput.value) : 0;
    const maxPrice = (maxInput && maxInput.value !== '') ? Number(maxInput.value) : Infinity;

    const list = products.filter(product => {
        const matchesCategory = !category || product.category === category;
        const matchesSearch = !query || `${product.name} ${product.category} ${product.desc}`.toLowerCase().includes(query);
        const matchesPrice = product.price >= minPrice && product.price <= maxPrice;
        return matchesCategory && matchesSearch && matchesPrice;
    });

    const loadMoreWrap = $('#loadMoreWrap');
    const loadMoreBtn = $('#loadMoreBtn');

    if (!list.length) {
        grid.innerHTML = '<p style="padding: 20px; color: #aaa;">Nu am găsit produse în acest buget pentru categoria selectată.</p>';
        if (loadMoreWrap) loadMoreWrap.style.display = 'none';
        return;
    }

    // Pe telefon limităm afișarea la mobileVisibleCount; pe desktop le arătăm pe toate
    const visibleList = isMobileView() ? list.slice(0, mobileVisibleCount) : list;

    grid.innerHTML = visibleList.map(product => {
        const outOfStock = product.stock <= 0;
        const stockInline = outOfStock
            ? `<span style="font-size:11px; color:#f87171; margin-left:6px; white-space:nowrap;">• Epuizat</span>`
            : `<span style="font-size:11px; color:#888; margin-left:6px; white-space:nowrap;">• ${product.stock} buc.</span>`;

        return `
        <article class="product" style="display:flex; flex-direction:column;">
            <div class="product-img">
                <img src="assets/${product.image}" alt="${product.name}">
            </div>
            <div class="product-body" style="flex:1; display:flex; flex-direction:column;">
                <span class="product-cat">${product.category}</span>
                <h3 style="display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${product.name}</h3>
                <p>${product.desc}</p>
                <div class="product-bottom" style="margin-top:auto; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <div style="display:flex; align-items:baseline; flex-wrap:wrap;">
                        <span class="price" translate="no" lang="ro">${money(product.price)}</span>
                        ${stockInline}
                    </div>
                    <div style="display:flex; gap:6px; flex-shrink:0;">
                        <button class="add btn gold" data-id="${product.id}" ${outOfStock ? 'disabled style="opacity:0.45; cursor:not-allowed;"' : ''}>
                            ${outOfStock ? 'Epuizat' : '+ Coș'}
                        </button>
                        <button class="add details btn outline" data-id="${product.id}">Detalii</button>
                    </div>
                </div>
            </div>
        </article>
        `;
    }).join('');

    // Gestionare afișare buton „Vezi mai multe produse”
    if (loadMoreWrap && loadMoreBtn) {
        if (isMobileView() && list.length > mobileVisibleCount) {
            const remaining = list.length - mobileVisibleCount;
            loadMoreBtn.textContent = `Vezi mai multe produse (${remaining} rămase)`;
            loadMoreWrap.style.display = 'block';
        } else {
            loadMoreWrap.style.display = 'none';
        }
    }
}

// Eveniment click pe butonul „Vezi mai multe”
const loadMoreBtnEl = $('#loadMoreBtn');
if (loadMoreBtnEl) {
    loadMoreBtnEl.addEventListener('click', () => {
        mobileVisibleCount += MOBILE_STEP;
        renderProducts();
    });
}


/* ========================================
5. SALVAREA COȘULUI & SINCRONIZARE MICROFON CADOU (2+ PRODUSE)
======================================== */

function getPaidItemsCount() {
    return state.cart
        .filter(item => item.id !== FREE_MIC_ID)
        .reduce((sum, item) => sum + item.qty, 0);
}

function syncFreeGift() {
    const paidCount = getPaidItemsCount();
    const giftIndex = state.cart.findIndex(item => item.id === FREE_MIC_ID);

    if (paidCount >= 2) {
        if (giftIndex === -1) {
            state.cart.push({ id: FREE_MIC_ID, qty: 1, isGift: true });
            return 'added';
        } else {
            state.cart[giftIndex].qty = 1;
        }
    } else if (giftIndex !== -1) {
        state.cart.splice(giftIndex, 1);
        return 'removed';
    }
    return 'none';
}

function save() {
    syncFreeGift();
    localStorage.setItem('instrumentis-cart', JSON.stringify(state.cart));
}


/* ========================================
6. ADĂUGAREA PRODUSELOR ÎN COȘ (CU VERIFICARE STOC)
======================================== */

function add(id) {
    const product = products.find(item => item.id === id);
    if (!product) return;

    if (product.stock <= 0) {
        return toast(`Ne pare rău, ${product.name} nu mai este în stoc.`);
    }

    const cartItem = state.cart.find(item => item.id === id);
    const currentQty = cartItem ? cartItem.qty : 0;

    if (currentQty + 1 > product.stock) {
        return toast(`Stoc maxim atins (${product.stock} buc. disponibile).`);
    }

    const hadGiftBefore = state.cart.some(item => item.id === FREE_MIC_ID);

    if (cartItem) {
        cartItem.qty++;
    } else {
        state.cart.push({ id, qty: 1 });
    }

    save();
    renderCart();

    const hasGiftNow = state.cart.some(item => item.id === FREE_MIC_ID);
    if (!hadGiftBefore && hasGiftNow) {
        toast(`🎉 2 produse în coș! Ai primit automat un Microfon CADOU (0 LEI)!`);
    } else {
        toast(`${product.name} a fost adăugat în coș.`);
    }
}


/* ========================================
7. AFIȘAREA COȘULUI (COMPLET FUNCȚIONAL + BANNER CAMPANIE)
======================================== */

function renderCart() {
    syncFreeGift();

    const countBadge = $('#cartCount');
    if (countBadge) {
        countBadge.textContent = state.cart.reduce((total, item) => total + item.qty, 0);
    }

    const cartItems = $('#cartItems');
    if (!cartItems) {
        updateCatalogPromoBar();
        return;
    }

    const paidCount = getPaidItemsCount();

    let promoBannerHTML = '';
    if (paidCount === 0) {
        promoBannerHTML = `
            <div style="background: rgba(212,175,55,0.08); border: 1px dashed rgba(212,175,55,0.4); border-radius: 10px; padding: 10px 12px; margin-bottom: 14px; font-size: 12px; color: #e5d199; line-height: 1.45;">
                🎄 <strong>Campanie 1–31 Decembrie:</strong> Adaugă orice <strong>2 produse</strong> în coș și primești automat un <strong>Microfon CADOU (0 LEI)</strong>!
            </div>
        `;
    } else if (paidCount === 1) {
        promoBannerHTML = `
            <div style="background: rgba(212,175,55,0.12); border: 1px solid rgba(212,175,55,0.45); border-radius: 10px; padding: 10px 12px; margin-bottom: 14px; font-size: 12px; color: #f0d58a; line-height: 1.45;">
                🎁 <strong>Ofertă 1–31 Decembrie:</strong> Mai adaugă <strong>1 singur produs</strong> în coș și primești automat un <strong>Microfon CADOU (0 LEI)</strong>!
            </div>
        `;
    } else {
        promoBannerHTML = `
            <div style="background: rgba(74,222,128,0.1); border: 1px solid rgba(74,222,128,0.4); border-radius: 10px; padding: 10px 12px; margin-bottom: 14px; font-size: 12px; color: #86efac; line-height: 1.45;">
                🎉 <strong>Ofertă activă (1–31 Decembrie):</strong> Ai ${paidCount} produse în coș — <strong>1 Microfon CADOU (0 LEI)</strong> a fost adăugat automat!
            </div>
        `;
    }

    if (!state.cart.length) {
        cartItems.innerHTML = promoBannerHTML + '<p style="color:#888; text-align:center; padding: 20px 0;">Coșul tău este gol.</p>';
    } else {
        cartItems.innerHTML = promoBannerHTML + state.cart.map(item => {
            if (item.id === FREE_MIC_ID) {
                return `
                    <div class="cart-item" style="display: flex; align-items: center; gap: 12px; margin-bottom: 15px; background: rgba(212,175,55,0.08); border: 1px solid rgba(212,175,55,0.35); border-radius: 8px; padding: 10px;">
                        <img src="assets/${FREE_MIC_ITEM.image}" alt="${FREE_MIC_ITEM.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px; flex-shrink: 0;">
                        <div style="flex: 1;">
                            <b style="font-size: 13.5px; display: block; color: #f0d58a;">${FREE_MIC_ITEM.name}</b>
                            <small style="color: #86efac; font-size: 11px; display: block;">Cadou automat • Campanie 1–31 Dec. (2+ produse)</small>
                            <span style="font-size: 11px; color: #a1a1aa;">Cantitate: 1 buc. (inclus)</span>
                        </div>
                        <b translate="no" lang="ro" style="color: #4ade80; font-size: 13px; white-space: nowrap;">GRATUIT<br><span style="font-size:11px;">(0 LEI)</span></b>
                    </div>
                `;
            }

            const product = products.find(p => p.id === item.id);
            if (!product) return '';

            return `
                <div class="cart-item" style="display: flex; align-items: center; gap: 12px; margin-bottom: 15px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 10px;">
                    <img src="assets/${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px;">
                    <div style="flex: 1;">
                        <b style="font-size: 14px; display: block; color: #fff;">${product.name}</b>
                        <small translate="no" lang="ro" style="color: #d4af37;">${money(product.price)} / buc.</small>
                        <div class="qty" style="display: flex; align-items: center; gap: 8px; margin-top: 5px;">
                            <button data-minus="${product.id}" style="background: #222; color: #fff; border: 1px solid #444; width: 22px; height: 22px; cursor: pointer; border-radius: 4px;">−</button>
                            <span style="color: #fff; font-size: 13px;">${item.qty}</span>
                            <button data-plus="${product.id}" style="background: #222; color: #fff; border: 1px solid #444; width: 22px; height: 22px; cursor: pointer; border-radius: 4px;">+</button>
                        </div>
                    </div>
                    <b translate="no" lang="ro" style="color: #fff; font-size: 14px;">${money(product.price * item.qty)}</b>
                </div>
            `;
        }).join('') + `
            <button id="clearCartBtn" style="background: transparent; color: #ff6b6b; border: 1px solid #ff6b6b; width: 100%; padding: 8px; border-radius: 6px; cursor: pointer; margin-top: 10px; font-size: 12px;">
                Golește coșul
            </button>
        `;
    }

    const total = state.cart.reduce((sum, item) => {
        if (item.id === FREE_MIC_ID) return sum;
        const product = products.find(p => p.id === item.id);
        return sum + (product ? product.price * item.qty : 0);
    }, 0);

    const cartTotal = $('#cartTotal');
    if (cartTotal) {
        cartTotal.setAttribute('translate', 'no');
        cartTotal.setAttribute('lang', 'ro');
        cartTotal.textContent = money(total);
    }

    updateCatalogPromoBar();
}

/* ========================================
8. NOTIFICĂRI TOAST
======================================== */

function toast(message) {
    const element = $('#toast');
    if (!element) return;
    element.textContent = message;
    element.classList.add('show');
    setTimeout(() => { element.classList.remove('show'); }, 2200);
}


/* ========================================
9. DESCHIDEREA ȘI ÎNCHIDEREA COȘULUI
======================================== */

function openCart() {
    const cart = $('#cart');
    const overlay = $('#overlay');
    if (cart) cart.classList.add('open');
    if (overlay) overlay.classList.add('show');
}

function closeCart() {
    const cart = $('#cart');
    const overlay = $('#overlay');
    if (cart) cart.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
}


/* ========================================
10. DETALIILE PRODUSELOR (MODAL CU STOC)
======================================== */

function details(id) {
    const product = products.find(item => item.id === id);
    if (!product) return;

    const modalContent = $('#modalContent');
    const productModal = $('#productModal');
    const outOfStock = product.stock <= 0;

    if (modalContent) {
        modalContent.innerHTML = `
            <div class="modal-body-content" style="display:flex; gap:20px; align-items:center; flex-wrap:wrap;">
                <img src="assets/${product.image}" alt="${product.name}" style="max-width:200px; border-radius:8px;">
                <div>
                    <span class="product-cat" style="color:#d4af37; font-size:12px; text-transform:uppercase;">${product.category}</span>
                    <h2 style="margin: 5px 0 8px 0; color:#fff;">${product.name}</h2>
                    <div style="margin-bottom: 12px;">
                        ${getStockBadgeHTML(product.stock, true)}
                    </div>
                    <p style="color:#bbb; font-size:14px; margin-bottom:10px;">${product.desc}</p>
                    <div class="specs" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:15px;">
                        ${product.specs.map(spec => `<span style="background:#222; padding:4px 8px; border-radius:4px; font-size:11px; color:#ddd;">${spec}</span>`).join('')}
                    </div>
                    <div style="margin: 15px 0;">
                        <span class="price" translate="no" lang="ro" style="font-size: 22px; font-weight: bold; color:#d4af37;">
                            ${money(product.price)}
                        </span>
                        <span style="font-size: 11px; color: #888; margin-left: 8px;">(TVA inclus)</span>
                    </div>
                    <button class="btn gold" data-modal-add="${product.id}" ${outOfStock ? 'disabled style="opacity:0.45; cursor:not-allowed;"' : ''}>
                        ${outOfStock ? 'Stoc epuizat' : 'Adaugă în coș'}
                    </button>
                </div>
            </div>
        `;
    }

    if (productModal) productModal.classList.add('show');
}


/* ========================================
11. EVENIMENTELE PRODUSELOR & MODALULUI
======================================== */

if (grid) {
    grid.addEventListener('click', event => {
        const addButton = event.target.closest('.add');
        const detailsButton = event.target.closest('.details');

        if (detailsButton) {
            details(Number(detailsButton.dataset.id));
            return;
        }
        if (addButton && !addButton.classList.contains('details')) {
            add(Number(addButton.dataset.id));
        }
    });
}

const modalContentEl = $('#modalContent');
if (modalContentEl) {
    modalContentEl.addEventListener('click', event => {
        const button = event.target.closest('[data-modal-add]');
        if (!button) return;

        add(Number(button.dataset.modalAdd));
        const productModal = $('#productModal');
        if (productModal) productModal.classList.remove('show');
    });
}


/* ========================================
12. CĂUTARE ȘI FILTRARE
======================================== */

const minPriceInput = $('#minPrice');
const maxPriceInput = $('#maxPrice');

function resetAndRender() {
    mobileVisibleCount = MOBILE_STEP;
    renderProducts();
}

if (filter) filter.addEventListener('change', resetAndRender);
if (search) search.addEventListener('input', resetAndRender);
if (minPriceInput) minPriceInput.addEventListener('input', resetAndRender);
if (maxPriceInput) maxPriceInput.addEventListener('input', resetAndRender);

document.querySelectorAll('.cat-grid button').forEach(button => {
    button.addEventListener('click', () => {
        const externalUrl = button.dataset.url;
        if (externalUrl) {
            window.open(externalUrl, '_blank', 'noopener');
            return;
        }

        const selectedCategory = button.dataset.filter || '';
        if (filter) {
            filter.value = selectedCategory;
            resetAndRender();
            const catalogSec = $('#catalog');
            if (catalogSec) catalogSec.scrollIntoView({ behavior: 'smooth' });
        } else {
            const url = selectedCategory
                ? `catalog.html?categorie=${encodeURIComponent(selectedCategory)}#catalog`
                : 'catalog.html#catalog';
            window.location.href = url;
        }
    });
});


/* ========================================
13. EVENIMENTELE COȘULUI ȘI INTERACȚIUNI
======================================== */

const cartOpenBtn = $('#cartOpen');
const cartCloseBtn = $('#cartClose');
const overlay = $('#overlay');
const modalClose = $('#modalClose');
const productModal = $('#productModal');

if (cartOpenBtn) cartOpenBtn.onclick = openCart;
if (cartCloseBtn) cartCloseBtn.onclick = closeCart;
if (overlay) overlay.onclick = () => {
    closeCart();
    if (productModal) productModal.classList.remove('show');
    const checkoutModal = $('#checkoutModal');
    if (checkoutModal) checkoutModal.style.display = 'none';
};

if (modalClose) {
    modalClose.onclick = () => {
        if (productModal) productModal.classList.remove('show');
    };
}

const cartItemsContainer = $('#cartItems');
if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', event => {
        if (event.target.id === 'clearCartBtn') {
            state.cart = [];
            save();
            renderCart();
            toast('Coșul a fost golit.');
            return;
        }

        const button = event.target.closest('[data-plus], [data-minus]');
        if (!button) return;

        const id = Number(button.dataset.plus || button.dataset.minus);
        const item = state.cart.find(i => i.id === id);
        const product = products.find(p => p.id === id);
        if (!item || !product) return;

        if (button.hasAttribute('data-plus')) {
            if (item.qty + 1 > product.stock) {
                return toast(`Stoc maxim atins (${product.stock} buc. disponibile).`);
            }
            item.qty++;
        } else {
            item.qty--;
        }

        if (item.qty <= 0) {
            state.cart = state.cart.filter(i => i.id !== id);
        }

        save();
        renderCart();
    });
}


/* ========================================
14. FINALIZARE COMANDĂ (PF / PJ), COD REDUCERE & POP-UP SUCCES
======================================== */

const checkoutBtn = $('#checkout');
const checkoutModal = $('#checkoutModal');
const imCheckoutBox = $('#imCheckoutBox');
const imSuccessBox = $('#imSuccessBox');
const closeCheckoutModal = $('#closeCheckoutModal');
const checkoutForm = $('#checkoutForm');
const custPayment = $('#custPayment');
const cardDetailsContainer = $('#cardDetailsContainer');

const phoneInput = $('#custPhone');
const cardNumberInput = $('#cardNumber');
const cardExpInput = $('#cardExp');
const cardCvvInput = $('#cardCvv');

let currentClientType = 'fizica';
let activeDiscountPercent = 0;
let activePromoCode = '';

const PROMO_CODES = {
    'instumentis10': 10,
    'instrumentis10': 10
};

const tabPersFizica = $('#tabPersFizica');
const tabPersJuridica = $('#tabPersJuridica');
const companyFieldsBox = $('#companyFieldsBox');
const custNameLabel = $('#custNameLabel');
const compNameInput = $('#compName');
const compCuiInput = $('#compCui');
const compRegInput = $('#compReg');

function setClientMode(mode) {
    currentClientType = mode;
    if (!tabPersFizica || !tabPersJuridica || !companyFieldsBox) return;

    if (mode === 'juridica') {
        tabPersJuridica.classList.add('active');
        tabPersFizica.classList.remove('active');
        companyFieldsBox.classList.add('show');
        if (custNameLabel) custNameLabel.innerHTML = 'Persoană de contact <span class="req">*</span>';
        if (compNameInput) compNameInput.required = true;
        if (compCuiInput) compCuiInput.required = true;
        if (compRegInput) compRegInput.required = true;
    } else {
        tabPersFizica.classList.add('active');
        tabPersJuridica.classList.remove('active');
        companyFieldsBox.classList.remove('show');
        if (custNameLabel) custNameLabel.innerHTML = 'Nume și Prenume <span class="req">*</span>';
        if (compNameInput) compNameInput.required = false;
        if (compCuiInput) compCuiInput.required = false;
        if (compRegInput) compRegInput.required = false;
    }
}

if (tabPersFizica) tabPersFizica.onclick = () => setClientMode('fizica');
if (tabPersJuridica) tabPersJuridica.onclick = () => setClientMode('juridica');

const promoCodeInput = $('#promoCodeInput');
const applyPromoBtn = $('#applyPromoBtn');
const promoFeedback = $('#promoFeedback');

function applyPromoCode() {
    if (!promoCodeInput || !applyPromoBtn || !promoFeedback) return;

    if (activeDiscountPercent > 0) {
        activeDiscountPercent = 0;
        activePromoCode = '';
        promoCodeInput.value = '';
        promoCodeInput.disabled = false;
        applyPromoBtn.textContent = 'Aplică';
        applyPromoBtn.classList.remove('remove');
        promoFeedback.className = 'im-promo-feedback';
        promoFeedback.textContent = '';
        renderCheckoutSummary();
        return;
    }

    const rawCode = promoCodeInput.value.trim();
    const normalized = rawCode.toLowerCase();

    if (!rawCode) {
        promoFeedback.className = 'im-promo-feedback error';
        promoFeedback.textContent = 'Introdu un cod promoțional.';
        return;
    }

    if (PROMO_CODES[normalized]) {
        activeDiscountPercent = PROMO_CODES[normalized];
        activePromoCode = rawCode;
        promoCodeInput.disabled = true;
        applyPromoBtn.textContent = 'Elimină';
        applyPromoBtn.classList.add('remove');
        promoFeedback.className = 'im-promo-feedback success';
        promoFeedback.textContent = `✓ Codul „${rawCode}” a fost aplicat (-${activeDiscountPercent}% reducere)!`;
        renderCheckoutSummary();
    } else {
        promoFeedback.className = 'im-promo-feedback error';
        promoFeedback.textContent = '✕ Cod promoțional invalid sau expirat.';
    }
}

if (applyPromoBtn) applyPromoBtn.onclick = applyPromoCode;
if (promoCodeInput) {
    promoCodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyPromoCode();
        }
    });
}

function renderCheckoutSummary() {
    const summaryList = $('#checkoutSummaryItems');
    if (!summaryList || typeof products === 'undefined') return;

    syncFreeGift();

    if (getPaidItemsCount() === 0) {
        if (checkoutModal) checkoutModal.style.display = 'none';
        return;
    }

    let subtotal = 0;

    summaryList.innerHTML = state.cart.map(item => {
        if (item.id === FREE_MIC_ID) {
            return `
                <div class="im-sum-item" style="background: rgba(212,175,55,0.08); border: 1px solid rgba(212,175,55,0.3); border-radius: 8px; padding: 6px 8px;">
                    <img src="assets/${FREE_MIC_ITEM.image}" alt="${FREE_MIC_ITEM.name}" style="width: 38px; height: 38px; object-fit: cover; border-radius: 6px; flex-shrink: 0;">
                    <div class="im-sum-info">
                        <b style="color:#f0d58a;">${FREE_MIC_ITEM.name}</b>
                        <small style="color:#86efac;">0 LEI • Campanie 1–31 Dec. (2+ produse)</small>
                    </div>
                    <span style="font-size:11px; color:#4ade80; font-weight:700;">CADOU</span>
                </div>
            `;
        }

        const p = products.find(prod => prod.id === item.id);
        if (!p) return '';
        subtotal += p.price * item.qty;

        return `
            <div class="im-sum-item">
                <img src="assets/${p.image}" alt="${p.name}">
                <div class="im-sum-info">
                    <b>${p.name}</b>
                    <small translate="no" lang="ro">${money(p.price)} x ${item.qty}</small>
                </div>
                <div class="im-sum-qty">
                    <button type="button" data-sum-minus="${p.id}">−</button>
                    <span style="font-size:12px; color:#fff;">${item.qty}</span>
                    <button type="button" data-sum-plus="${p.id}">+</button>
                </div>
            </div>
        `;
    }).join('');

    const discountAmount = Math.round(subtotal * (activeDiscountPercent / 100));
    const discountedSubtotal = subtotal - discountAmount;
    const shipping = discountedSubtotal >= 500 ? 0 : 25;
    const grandTotal = discountedSubtotal + shipping;

    const subEl = $('#checkoutSubtotal');
    const discountRow = $('#checkoutDiscountRow');
    const appliedPromoLabel = $('#appliedPromoLabel');
    const discountEl = $('#checkoutDiscount');
    const shipEl = $('#checkoutShipping');
    const grandEl = $('#checkoutGrandTotal');

    if (subEl) subEl.textContent = money(subtotal);

    if (discountRow && discountEl) {
        if (activeDiscountPercent > 0) {
            discountRow.style.display = 'flex';
            if (appliedPromoLabel) appliedPromoLabel.textContent = `${activePromoCode} -${activeDiscountPercent}%`;
            discountEl.textContent = '-' + money(discountAmount);
        } else {
            discountRow.style.display = 'none';
        }
    }

    if (shipEl) shipEl.textContent = shipping === 0 ? 'GRATUIT' : money(shipping);
    if (grandEl) grandEl.textContent = money(grandTotal);
}

const checkoutSummaryItems = $('#checkoutSummaryItems');
if (checkoutSummaryItems) {
    checkoutSummaryItems.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sum-plus], [data-sum-minus]');
        if (!btn) return;

        const id = Number(btn.dataset.sumPlus || btn.dataset.sumMinus);
        const item = state.cart.find(i => i.id === id);
        const product = products.find(p => p.id === id);
        if (!item || !product) return;

        if (btn.hasAttribute('data-sum-plus')) {
            if (item.qty + 1 > product.stock) {
                return toast(`Stoc maxim atins (${product.stock} buc. disponibile).`);
            }
            item.qty++;
        } else {
            item.qty--;
        }

        if (item.qty <= 0) {
            state.cart = state.cart.filter(i => i.id !== id);
        }

        save();
        renderCart();
        renderCheckoutSummary();
    });
}

if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, 10);
    });
}

if (cardNumberInput) {
    cardNumberInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '').substring(0, 16);
        value = value.replace(/(.{4})/g, '$1 ').trim();
        e.target.value = value;
    });
}

if (cardExpInput) {
    cardExpInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '').substring(0, 4);
        if (value.length >= 3) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });
}

if (cardCvvInput) {
    cardCvvInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
    });
}

if (custPayment && cardDetailsContainer) {
    custPayment.onchange = () => {
        if (custPayment.value === 'card') {
            cardDetailsContainer.style.display = 'flex';
            if (cardNumberInput) cardNumberInput.setAttribute('required', 'true');
            if (cardExpInput) cardExpInput.setAttribute('required', 'true');
            if (cardCvvInput) cardCvvInput.setAttribute('required', 'true');
        } else {
            cardDetailsContainer.style.display = 'none';
            if (cardNumberInput) cardNumberInput.removeAttribute('required');
            if (cardExpInput) cardExpInput.removeAttribute('required');
            if (cardCvvInput) cardCvvInput.removeAttribute('required');
        }
    };
}

if (checkoutBtn) {
    checkoutBtn.onclick = (e) => {
        e.stopPropagation();
        if (getPaidItemsCount() === 0) {
            return toast('Adaugă cel puțin un produs în coș.');
        }
        
        closeCart();
        renderCheckoutSummary();

        if (imCheckoutBox) imCheckoutBox.style.display = 'block';
        if (imSuccessBox) imSuccessBox.style.display = 'none';
        if (checkoutModal) checkoutModal.style.display = 'flex';
    };
}

if (closeCheckoutModal) {
    closeCheckoutModal.onclick = () => {
        if (checkoutModal) checkoutModal.style.display = 'none';
        if (overlay) overlay.classList.remove('show');
    };
}

if (checkoutForm) {
    checkoutForm.onsubmit = (e) => {
        e.preventDefault();
        
        const name = $('#custName') ? $('#custName').value.trim() : 'Client';
        const email = $('#custEmail') ? $('#custEmail').value.trim() : '';
        const county = $('#custCounty') ? $('#custCounty').value : '';
        const city = $('#custCity') ? $('#custCity').value.trim() : '';
        const address = $('#custAddress') ? $('#custAddress').value.trim() : '';
        const paymentValue = $('#custPayment') ? $('#custPayment').value : 'ramburs';

        const paymentLabels = {
            ramburs: 'Plată ramburs la curier',
            card: 'Card bancar online (Autorizat ✓)',
            op: 'Transfer bancar (Ordin de plată)'
        };

        const subtotal = state.cart.reduce((sum, item) => {
            if (item.id === FREE_MIC_ID) return sum;
            const p = products.find(prod => prod.id === item.id);
            return sum + (p ? p.price * item.qty : 0);
        }, 0);

        const discountAmount = Math.round(subtotal * (activeDiscountPercent / 100));
        const discountedSubtotal = subtotal - discountAmount;
        const shipping = discountedSubtotal >= 500 ? 0 : 25;
        const totalAmount = discountedSubtotal + shipping;

        state.cart.forEach(item => {
            if (item.id === FREE_MIC_ID) return;
            const p = products.find(prod => prod.id === item.id);
            if (p) {
                p.stock = Math.max(0, p.stock - item.qty);
            }
        });
        saveStocks();
        renderProducts();

        const orderNumber = '#IM-' + Math.floor(10000 + Math.random() * 90000);

        if ($('#succCustomerName')) $('#succCustomerName').textContent = name;
        if ($('#succEmail')) $('#succEmail').textContent = email;
        if ($('#succOrderNumber')) $('#succOrderNumber').textContent = orderNumber;
        if ($('#succAddress')) $('#succAddress').textContent = `jud. ${county}, ${city}, ${address}`;
        if ($('#succPayment')) $('#succPayment').textContent = paymentLabels[paymentValue] || paymentValue;
        if ($('#succTotal')) $('#succTotal').textContent = money(totalAmount);

        if ($('#succDiscountRow') && $('#succDiscount')) {
            if (activeDiscountPercent > 0) {
                $('#succDiscountRow').style.display = 'flex';
                $('#succDiscount').textContent = `-${money(discountAmount)} (${activePromoCode})`;
            } else {
                $('#succDiscountRow').style.display = 'none';
            }
        }

        if (currentClientType === 'juridica') {
            const cName = compNameInput ? compNameInput.value.trim() : '';
            const cCui = compCuiInput ? compCuiInput.value.trim() : '';
            if ($('#succClientType')) $('#succClientType').textContent = 'Persoană Juridică';
            if ($('#succCompanyRow')) $('#succCompanyRow').style.display = 'flex';
            if ($('#succCompanyDetails')) $('#succCompanyDetails').textContent = `${cName} (${cCui})`;
        } else {
            if ($('#succClientType')) $('#succClientType').textContent = 'Persoană Fizică';
            if ($('#succCompanyRow')) $('#succCompanyRow').style.display = 'none';
        }

        state.cart = [];
        save();
        renderCart();
        checkoutForm.reset();
        setClientMode('fizica');
        if (cardDetailsContainer) cardDetailsContainer.style.display = 'none';

        activeDiscountPercent = 0;
        activePromoCode = '';
        if (promoCodeInput) {
            promoCodeInput.value = '';
            promoCodeInput.disabled = false;
        }
        if (applyPromoBtn) {
            applyPromoBtn.textContent = 'Aplică';
            applyPromoBtn.classList.remove('remove');
        }
        if (promoFeedback) {
            promoFeedback.className = 'im-promo-feedback';
            promoFeedback.textContent = '';
        }

        if (imCheckoutBox) imCheckoutBox.style.display = 'none';
        if (imSuccessBox) imSuccessBox.style.display = 'block';
    };
}

const copyOrderCodeBtn = $('#copyOrderCodeBtn');
if (copyOrderCodeBtn) {
    copyOrderCodeBtn.onclick = () => {
        const codeEl = $('#succOrderNumber');
        if (!codeEl) return;
        navigator.clipboard.writeText(codeEl.textContent);
        copyOrderCodeBtn.textContent = 'Copiat! ✓';
        setTimeout(() => {
            copyOrderCodeBtn.textContent = 'Copiază codul';
        }, 2000);
    };
}

const finishSuccessBtn = $('#finishSuccessBtn');
if (finishSuccessBtn) {
    finishSuccessBtn.onclick = () => {
        if (imSuccessBox) imSuccessBox.style.display = 'none';
        if (imCheckoutBox) imCheckoutBox.style.display = 'block';
        if (checkoutModal) checkoutModal.style.display = 'none';
        if (overlay) overlay.classList.remove('show');
    };
}


/* ========================================
15. FORMULARUL DE CONTACT
======================================== */

const contactForm = $('#contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', event => {
        event.preventDefault();

        const nameInput = contactForm.querySelector('input[name="name"]');
        const userName = nameInput ? nameInput.value.trim() : '';

        let contactSuccess = $('#contactSuccess');

        // Dacă div-ul nu există în HTML, îl creăm automat chiar după formular
        if (!contactSuccess) {
            contactSuccess = document.createElement('div');
            contactSuccess.id = 'contactSuccess';
            contactSuccess.style.cssText = 'background:#141416; border:1px solid rgba(212,175,55,0.45); border-radius:14px; padding:32px 24px; text-align:center;';
            contactSuccess.innerHTML = `
                <div style="width:52px; height:52px; border-radius:50%; background:rgba(212,175,55,0.15); border:1px solid #d4af37; color:#d4af37; font-size:26px; display:flex; align-items:center; justify-content:center; margin:0 auto 14px;">✓</div>
                <h3 style="margin:0 0 8px; color:#fff; font-size:20px;">Mesaj trimis cu succes!</h3>
                <p style="margin:0; color:#b4b4bc; font-size:14px; line-height:1.5;">
                    Îți mulțumim, <strong id="contactSuccessName" style="color:#d4af37;"></strong>! Am primit mesajul tău și îți vom răspunde cât mai curând posibil.
                </p>
                <button type="button" class="btn outline" id="contactSendAnother" style="margin-top:18px;">Trimite alt mesaj</button>
            `;
            contactForm.insertAdjacentElement('afterend', contactSuccess);
        }

        const nameTarget = contactSuccess.querySelector('#contactSuccessName');
        if (nameTarget) {
            nameTarget.textContent = userName || 'prietene';
        }

        const sendAnotherBtn = contactSuccess.querySelector('#contactSendAnother');
        if (sendAnotherBtn && !sendAnotherBtn.dataset.bound) {
            sendAnotherBtn.dataset.bound = 'true';
            sendAnotherBtn.addEventListener('click', () => {
                contactSuccess.style.display = 'none';
                contactForm.style.display = '';
            });
        }

        contactForm.reset();
        contactForm.style.display = 'none';
        contactSuccess.style.display = 'block';

        if (typeof toast === 'function') {
            toast('Mesajul tău a fost trimis cu succes!');
        }
    });
}
/* ========================================
16. MENIUL MOBIL
======================================== */

const menuBtn = $('#menuBtn');
const nav = $('#nav');
if (menuBtn && nav) {
    menuBtn.onclick = () => {
        nav.classList.toggle('mobile');
    };
}


/* ========================================
17. ANIMAȚII LA DERULARE (SCROLL REVEAL SIGUR PE MOBIL)
======================================== */

const revealElements = document.querySelectorAll('section:not(#catalog), .feature-list article, .org-box, .map-card');
revealElements.forEach(element => { element.classList.add('reveal'); });

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.02 });

revealElements.forEach(element => { revealObserver.observe(element); });


/* ========================================
18. INIȚIALIZARE PAGINĂ
======================================== */

renderProducts();
renderCart();


/* ========================================
19. POP-UP TERMENI LA INTRARE
======================================== */

const popup = document.getElementById("popup-termeni");
const butonConfirma = document.getElementById("buton-confirma");
const butonInchide = document.getElementById("buton-inchide");

if (popup && !localStorage.getItem("termeniAcceptatiInstrumentist")) {
    popup.style.display = "flex";
}

function inchidePopup() {
    if (popup) popup.style.display = "none";
    localStorage.setItem("termeniAcceptatiInstrumentist", "true");
}

if (butonConfirma) butonConfirma.addEventListener("click", inchidePopup);
if (butonInchide) butonInchide.addEventListener("click", inchidePopup);


/* ========================================
20. ASISTENT VIRTUAL LOCAL (100% STABIL, CĂUTARE PRODUSE & RĂSPUNSURI)
======================================== */

(function initLocalAssistant() {
    const toggleBtn = document.getElementById("aiChatToggle");
    const chatWindow = document.getElementById("aiChatWindow");
    const closeBtn = document.getElementById("aiChatClose");
    const sendBtn = document.getElementById("aiChatSend");
    const inputField = document.getElementById("aiChatInput");
    const messagesContainer = document.getElementById("aiChatMessages");

    if (!toggleBtn || !chatWindow) return;

    toggleBtn.onclick = () => {
        chatWindow.classList.toggle("open");
        if (chatWindow.classList.contains("open") && inputField) {
            inputField.focus();
        }
    };

    if (closeBtn) {
        closeBtn.onclick = () => {
            chatWindow.classList.remove("open");
        };
    }

    function normalizeText(str) {
        return str
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w\s]/gi, " ")
            .trim();
    }

    function appendMessage(text, sender) {
        if (!messagesContainer) return;
        const msgDiv = document.createElement("div");
        msgDiv.className = `ai-msg ${sender}`;
        msgDiv.style.whiteSpace = "pre-line";
        msgDiv.textContent = text;
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function showTypingIndicator() {
        if (!messagesContainer) return null;
        const typingDiv = document.createElement("div");
        typingDiv.className = "ai-msg bot typing";
        typingDiv.innerHTML = "<span>.</span><span>.</span><span>.</span>";
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        return typingDiv;
    }

    function getSmartLocalReply(rawQuery) {
        let q = normalizeText(rawQuery);

        const enToRoMap = {
            "piano": "pian",
            "keyboard": "clapa",
            "keyboards": "clape",
            "guitar": "chitara",
            "electric": "electrica",
            "acoustic": "acustica",
            "bass": "bas",
            "violin": "vioara",
            "cello": "violoncel",
            "drums": "tobe",
            "drum": "toba",
            "percussion": "percutie",
            "flute": "flaut",
            "sax": "saxofon",
            "saxophone": "saxofon",
            "trumpet": "trompeta",
            "clarinet": "clarinet",
            "accordion": "acordeon",
            "microphone": "microfon",
            "mic": "microfon",
            "headphones": "casti",
            "amplifier": "amplificator",
            "amp": "amplificator",
            "strings": "coarde",
            "wind": "suflat",
            "traditional": "traditional",
            "accessories": "accesorii",
            "audio": "audio",
            "interface": "interfata",
            "delivery": "livrare",
            "shipping": "livrare",
            "courier": "curier",
            "return": "retur",
            "refund": "rambursare",
            "warranty": "garantie",
            "price": "pret",
            "cost": "costa",
            "order": "comanda",
            "payment": "plata",
            "pay": "plata",
            "cart": "cos",
            "stock": "stoc",
            "phone": "telefon",
            "address": "adresa",
            "location": "locatie",
            "where": "unde",
            "store": "magazin",
            "products": "produse",
            "instruments": "instrumente",
            "categories": "categorii",
            "about": "despre voi"
        };

        Object.keys(enToRoMap).forEach(enWord => {
            const regex = new RegExp(`\\b${enWord}\\b`, "g");
            q = q.replace(regex, enToRoMap[enWord]);
        });

        if (/^(salut|buna|hello|hi|hey|neata|buna ziua|buna seara)\b/.test(q) && q.split(" ").length <= 3) {
            return "Salut! Cu ce te pot ajuta astăzi legat de magazinul InstruMentis? Mă poți întreba despre produse, prețuri, livrare, retur sau date de contact.";
        }

        const stopWords = [
            "cat", "costa", "pret", "pretul", "aveti", "vreau", "caut", "un", "o", "de", "la", "pentru", "care", "este", "sunt", "ce", "informatii", "despre", "unui", "unei", "cu", "si",
            "how", "much", "do", "you", "have", "want", "looking", "for", "the", "is", "are", "what", "info", "information", "with", "and", "can", "i", "buy"
        ];
        const keywords = q.split(/\s+/).filter(w => w.length > 2 && !stopWords.includes(w));

        if (keywords.length > 0 && typeof products !== 'undefined') {
            const matchedProducts = products.filter(p => {
                const searchable = normalizeText(`${p.name} ${p.category} ${p.desc} ${p.specs.join(" ")}`);
                return keywords.some(kw => searchable.includes(kw));
            });

            if (matchedProducts.length > 0 && !q.includes("catalog")) {
                if (matchedProducts.length === 1) {
                    const p = matchedProducts[0];
                    const stocText = p.stock > 0 ? `${p.stock} buc. disponibile` : 'Stoc epuizat';
                    return `Am găsit în catalog:\n\n🎵 ${p.name} (${p.category})\n💰 Preț: ${money(p.price)} (TVA inclus)\n📦 Stoc: ${stocText}\n📝 ${p.desc}\n⚙️ Specificații: ${p.specs.join(", ")}\n\nÎl poți adăuga direct în coș din pagina Catalog!`;
                } else {
                    const topList = matchedProducts.slice(0, 5).map(p => `• ${p.name} — ${money(p.price)} (${p.stock > 0 ? p.stock + ' buc.' : 'stoc epuizat'})`).join("\n");
                    const extra = matchedProducts.length > 5 ? `\n...și încă ${matchedProducts.length - 5} produse în catalog.` : "";
                    return `Am găsit ${matchedProducts.length} produse potrivite în catalogul InstruMentis:\n\n${topList}${extra}\n\nSpune-mi numele exact al unui produs dacă vrei detalii!`;
                }
            }
        }

        if (q.includes("catalog") || q.includes("produse") || q.includes("categorii") || q.includes("instrumente") || q.includes("ce vindeti")) {
            return `Catalogul InstruMentis conține produse împărțite în categorii principale (Coarde, Clape, Suflat, Percuție, Tradiționale, Accesorii).\n\nGăsești întregul catalog accesând secțiunea „Catalog” din meniu.`;
        }

        if (q.includes("telefon") || q.includes("tel") || q.includes("numar") || q.includes("contact") || q.includes("email") || q.includes("mail") || q.includes("adresa") || q.includes("locatie") || q.includes("unde") || q.includes("focsani") || q.includes("instagram") || q.includes("insta")) {
            return "Datele oficiale de contact InstruMentis:\n\n📞 Telefon: +40 237 323 544\n📧 Email: instrumentis2026@gmail.com\n📍 Adresă: Focșani, Bulevardul Gării 25, Vrancea, România\n📸 Instagram: @instrumentis.cemk";
        }

        if (q.includes("livrare") || q.includes("transport") || q.includes("curier") || q.includes("cat dureaza") || q.includes("zile") || q.includes("colet")) {
            return "Informații despre livrare:\n\n🚚 Livrare prin curier în toată România.\n⏱️ Termen estimativ: 2–5 zile lucrătoare de la confirmarea comenzii.";
        }

        if (q.includes("retur") || q.includes("returnez") || q.includes("returnare") || q.includes("inapoi") || q.includes("defect") || q.includes("deteriorat") || q.includes("rambursare")) {
            return "Politica de retur:\n\n🔄 Drept legal de retur: 14 zile calendaristice de la primirea produsului, fără justificarea deciziei.";
        }

        if (q.includes("comanda") || q.includes("plata") || q.includes("platesc") || q.includes("card") || q.includes("cos") || q.includes("firma de exercitiu") || q.includes("despre voi") || q.includes("cine sunteti")) {
            return "Despre InstruMentis:\n\n🎼 „Fiecare notă contează.” — InstruMentis este o firmă de exercițiu (proiect educațional la Colegiul Economic „Mihail Kogălniceanu” Focșani).\n🛒 Poți plasa comenzi folosind opțiunea de plată ramburs sau card online în coș.";
        }

        return "Sunt configurat să ofer informații exclusiv despre magazinul InstruMentis (produse, prețuri, livrare, retur sau contact). Cu ce te pot ajuta legat de site-ul nostru?";
    }

    function handleUserMessage() {
        if (!inputField) return;
        const text = inputField.value.trim();
        if (!text) return;

        appendMessage(text, "user");
        inputField.value = "";

        const typingId = showTypingIndicator();

        setTimeout(() => {
            if (typingId) typingId.remove();
            const reply = getSmartLocalReply(text);
            appendMessage(reply, "bot");
        }, 350);
    }

    if (sendBtn) {
        sendBtn.onclick = handleUserMessage;
    }

    if (inputField) {
        inputField.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                handleUserMessage();
            }
        });
    }
})();
/* ========================================
21. COMUTARE POSTURI / PERSOANE ÎN ORGANIGRAMĂ
======================================== */

(function initOrgToggle() {
    const toggleBtn = document.getElementById("toggleOrgPeopleBtn");
    const orgBoxes = document.querySelectorAll("#organizare .org-box[data-person]");
    if (!toggleBtn || !orgBoxes.length) return;

    let showingPeople = false;

    orgBoxes.forEach(box => {
        box.dataset.role = box.textContent.trim();
    });

    toggleBtn.addEventListener("click", () => {
        showingPeople = !showingPeople;

        orgBoxes.forEach(box => {
            const label = showingPeople ? box.dataset.person : box.dataset.role;
            if (box.querySelector("b")) {
                box.innerHTML = `<b>${label}</b>`;
            } else {
                box.textContent = label;
            }
        });

        toggleBtn.textContent = showingPeople ? "Arată posturile" : "Arată persoanele";
    });
})();

function setLanguage(targetLang) {
  if (targetLang === 'ro') {
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=' + window.location.hostname;
    localStorage.setItem('siteLang', 'ro');
    window.location.reload();
    return;
  }

  localStorage.setItem('siteLang', 'en');
  var select = document.querySelector('.goog-te-combo');
  if (select) {
    select.value = 'en';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('langBtn');
  if (!btn) return;

  var savedLang = localStorage.getItem('siteLang') || 'ro';
  btn.textContent = (savedLang === 'en') ? 'EN / RO' : 'RO / EN';

  btn.addEventListener('click', function () {
    var current = localStorage.getItem('siteLang') || 'ro';
    setLanguage(current === 'ro' ? 'en' : 'ro');
  });
});


/* ========================================
22. POP-UP CINEMA SPOT PUBLICITAR
======================================== */

(function initSpotModal() {
    const modal = document.getElementById('spotCinemaModal');
    const modalVideo = document.getElementById('modalSpotVideo');
    const inlineVideo = document.getElementById('inlineSpotVideo');
    const openBtn1 = document.getElementById('openSpotModalBtn');
    const openBtn2 = document.getElementById('openSpotModalBtn2');
    const closeBtn = document.getElementById('closeSpotModalBtn');

    if (!modal || !modalVideo) return;

    function openSpot() {
        if (inlineVideo && !inlineVideo.paused) {
            inlineVideo.pause();
        }
        modal.style.display = 'flex';
        modalVideo.currentTime = 0;
        modalVideo.play().catch(() => {});
    }

    function closeSpot() {
        modalVideo.pause();
        modal.style.display = 'none';
    }

    if (openBtn1) openBtn1.addEventListener('click', openSpot);
    if (openBtn2) openBtn2.addEventListener('click', openSpot);
    if (closeBtn) closeBtn.addEventListener('click', closeSpot);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeSpot();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'flex') {
            closeSpot();
        }
    });
})();

function updateCatalogPromoBar() {
  const container = document.getElementById('catalogPromoContainer');
  const textEl = document.getElementById('promoBarText');
  const countEl = document.getElementById('promoBarCount');
  const fillEl = document.getElementById('promoBarFill');

  if (!container || !textEl || !countEl || !fillEl) return;

  const totalProduse = getPaidItemsCount();

  if (totalProduse === 0) {
    container.classList.remove('unlocked');
    textEl.innerHTML = '🎤 Adaugă <strong>2 produse</strong> în coș și primești automat un <strong>Microfon CADOU</strong>!';
    countEl.textContent = '0 / 2';
    fillEl.style.width = '0%';
  } else if (totalProduse === 1) {
    container.classList.remove('unlocked');
    textEl.innerHTML = '🎤 Mai adaugă <strong>1 produs</strong> și primești automat un <strong>Microfon CADOU</strong>!';
    countEl.textContent = '1 / 2';
    fillEl.style.width = '50%';
  } else {
    container.classList.add('unlocked');
    textEl.innerHTML = '🎉 Felicitări! Ai deblocat <strong>1x Microfon InstruMentis CADOU (0 LEI)</strong> în coș!';
    countEl.textContent = '2 / 2 ✓';
    fillEl.style.width = '100%';
  }
}