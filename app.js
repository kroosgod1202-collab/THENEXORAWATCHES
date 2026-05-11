/**
 * NEXORA WATCHES - Open Ecosystem [No Login Barrier]
 */

// Persistence Layer
let PRODUCTS = JSON.parse(localStorage.getItem('NEXORA_PRODUCTS')) || [];
let SELLERS = JSON.parse(localStorage.getItem('NEXORA_SELLERS')) || [];
let ORDERS = JSON.parse(localStorage.getItem('NEXORA_ORDERS')) || [];

const STATE = {
    view: 'home',
    cart: [],
    selectedProduct: null,
    tempImageData: null,
    isAdmin: false,
    isSellerLoggedIn: false,
    currentSeller: null
};

// --- PRIMENOTIFY UTILITY ---
const PrimeNotify = {
    show: (message, type = 'success') => {
        let container = document.getElementById('prime-notify-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'prime-notify-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = `prime-toast ${type}`;
        toast.innerHTML = `<div class="prime-icon">${type === 'error' ? '⚠️' : '✓'}</div><div class="prime-msg">${message}</div>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 400);
        }, 5000);
    }
};

const saveProducts = () => {
    try {
        localStorage.setItem('NEXORA_PRODUCTS', JSON.stringify(PRODUCTS));
    } catch (e) {
        PrimeNotify.show("STORAGE FULL: Please use a smaller image", "error");
    }
};
const saveSellers = () => {
    try {
        localStorage.setItem('NEXORA_SELLERS', JSON.stringify(SELLERS));
    } catch (e) {
        PrimeNotify.show("System Save Error", "error");
    }
};
const saveOrders = () => localStorage.setItem('NEXORA_ORDERS', JSON.stringify(ORDERS));

// --- View Rendering Engines ---

const Views = {
    layout: (content) => `
        <nav class="hud">
            <div class="nav-container">
                <div class="logo-hud" onclick="navigate('home')">NEXORA</div>
                <div class="nav-links">
                    <span class="nav-link ${STATE.view === 'home' ? 'active' : ''}" onclick="navigate('home')">HOME</span>
                    <span class="nav-link ${STATE.view === 'shop' ? 'active' : ''}" onclick="navigate('shop')">SHOWROOM</span>
                    <span class="nav-link ${STATE.view === 'cart' ? 'active' : ''}" onclick="navigate('cart')">CART (${STATE.cart.length})</span>
                    <span class="nav-link ${STATE.view === 'seller-dash' ? 'active' : ''}" onclick="navigate('seller-dash')">SELLER GARAGE</span>
                    <span class="nav-link ${STATE.view === 'admin-dash' ? 'active' : ''}" onclick="verifyAdminAccess()">ADMIN HUB</span>
                    ${STATE.isSellerLoggedIn ? `<span class="nav-link" onclick="logoutSeller()" style="color: var(--neon-red);">LOGOUT (${STATE.currentSeller.firstName})</span>` : ''}
                </div>
                <div class="menu-toggle" onclick="toggleMobileMenu()">☰</div>
            </div>
            <div id="mobile-menu" class="mobile-menu">
                <div class="close-menu" onclick="toggleMobileMenu()">✕</div>
                <div class="mobile-links">
                    <span class="nav-link" onclick="navigate('home'); toggleMobileMenu()">HOME</span>
                    <span class="nav-link" onclick="navigate('shop'); toggleMobileMenu()">SHOWROOM</span>
                    <span class="nav-link" onclick="navigate('cart'); toggleMobileMenu()">CART (${STATE.cart.length})</span>
                    <span class="nav-link" onclick="navigate('seller-dash'); toggleMobileMenu()">SELLER GARAGE</span>
                    <span class="nav-link" onclick="navigate('admin-dash'); toggleMobileMenu()">ADMIN HUB</span>
                </div>
            </div>
        </nav>
        <main>${content}</main>
        <footer>
            <div class="container">
                <p>&copy; 2026 NEXORA WATCHES. Engineered for Excellence.</p>
                <p>PAN INDIA • OPEN ACCESS • COD ONLY</p>
            </div>
        </footer>
    `,

    home: () => `
        <div class="hero-section">
            <div class="video-overlay carbon-texture"></div>
            <video autoplay muted loop playsinline preload="auto" poster="nexora1.png" id="hero-video" class="hero-bg">
                <source src="videos/nexora1.mp4" type="video/mp4">
            </video>
            <div class="hero-content container">
                <h1 class="logo-animation">NEXORA</h1>
                <p class="slogan">TIMELESS FOR CAR LOVERS</p>
                <div class="cta-group">
                    <button class="neon-btn" onclick="navigate('shop')">ENTER SHOWROOM</button>
                    <button class="neon-btn blue" onclick="navigate('seller-dash')" style="margin-left: 20px;">SELL ON NEXORA</button>
                </div>
            </div>
        </div>
        <section class="featured-section container">
            <h2 class="section-title">Showroom Highlights</h2>
            <div class="product-grid">
                ${PRODUCTS.length ? renderProducts('All') : `<div class="glass" style="padding: 60px; text-align: center; grid-column: 1/-1;">No listings available. Sellers, ignite your garage.</div>`}
            </div>
        </section>

    `,

    'seller-dash': () => {
        if (!STATE.isSellerLoggedIn) return Views['seller-gate']();
        const s = STATE.currentSeller;
        const isSuspended = s.status === 'suspended';

        return `
            <div class="container" style="padding-top: 120px;">
                <div class="flex justify-between items-center" style="margin-bottom: 40px;">
                    <h1 class="section-title">GARAGE CONTROL</h1>
                    <div class="flex gap-20">
                        <span style="color: var(--neon-blue); font-size: 0.8rem; align-self: center;">S-ID: ${s.id}</span>
                        <button class="neon-btn blue" onclick="logoutSeller()">DISCONNECT</button>
                    </div>
                </div>

                ${s.warnings && s.warnings.length ? `
                    <div class="glass carbon-texture" style="padding: 20px; border-left: 4px solid var(--neon-red); margin-bottom: 40px;">
                        <h3 style="color: var(--neon-red); font-size: 0.9rem; margin-bottom: 10px;">⚠️ ADMINISTRATIVE WARNINGS</h3>
                        <ul style="list-style: none; font-size: 0.85rem;">
                            ${s.warnings.map(w => `<li style="margin-bottom: 5px;">• ${w}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}

                <div class="grid" style="grid-template-columns: 1fr 2fr; gap: 40px;">
                    <div class="glass carbon-texture" style="padding: 30px; position: relative;">
                        ${isSuspended ? `
                            <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 10; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; border-radius: 12px; padding: 20px;">
                                <h2 style="color: var(--neon-red);">GARAGE SUSPENDED</h2>
                                <p style="font-size: 0.8rem; margin-top: 10px;">Your ability to publish new listings has been restricted by Admin.</p>
                            </div>
                        ` : ''}
                        <h2 style="margin-bottom: 20px; color: var(--neon-red);">+ NEW LISTING</h2>
                        <input type="text" id="p-name" placeholder="WATCH NAME" class="glass" style="width: 100%; padding: 12px; margin-bottom: 15px; color: white;">
                        <input type="number" id="p-price" placeholder="PRICE (₹)" class="glass" style="width: 100%; padding: 12px; margin-bottom: 15px; color: white;">
                        <input type="file" class="glass" style="width: 100%; padding: 10px; color: white; margin-bottom: 15px;" onchange="handleImageUpload(event)">
                        <div id="image-preview" style="display: none; height: 100px; margin-bottom: 15px;"></div>
                        <textarea id="p-desc" placeholder="DESCRIPTION" class="glass" style="width: 100%; padding: 12px; margin-bottom: 20px; color: white; height: 80px;"></textarea>
                        <button class="neon-btn" style="width: 100%;" onclick="addProduct()">PUBLISH</button>
                    </div>
                    <div class="glass" style="padding: 30px;">
                        <h2>CURRENT INVENTORY</h2>
                        <div class="seller-inventory" style="margin-top: 20px;">
                            ${PRODUCTS.filter(p => p.sellerId === s.id).map(p => `
                                <div class="flex justify-between items-center glass" style="padding: 15px; margin-bottom: 10px;">
                                    <div class="flex items-center">
                                        <img src="${p.image}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover; margin-right: 15px;">
                                        <span>${p.name} - ₹${p.price.toLocaleString()}</span>
                                    </div>
                                    <button class="nav-link" style="color: var(--neon-red);" onclick="deleteProduct('${p.id}')">EJECT</button>
                                </div>
                            `).join('') || '<p style="color: var(--text-secondary);">No active listings in this garage.</p>'}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    'seller-gate': () => `
        <div class="container" style="padding-top: 150px; display: flex; justify-content: center;">
            <div class="glass carbon-texture" style="padding: 50px; width: 100%; max-width: 500px; text-align: center;">
                <h1 style="margin-bottom: 30px;">SELLER PORTAL</h1>
                <p style="margin-bottom: 40px; color: var(--text-secondary);">Ignite your business. Join the Nexora ecosystem.</p>
                <div style="display: grid; gap: 20px;">
                    <button class="neon-btn" onclick="navigate('seller-login')">EXISTING SELLER LOGIN</button>
                    <button class="neon-btn blue" onclick="navigate('seller-register')">APPLY FOR GARAGE ACCESS</button>
                </div>
            </div>
        </div>
    `,

    'seller-register': () => `
        <div class="container" style="padding-top: 100px; display: flex; justify-content: center; padding-bottom: 100px;">
            <div class="glass carbon-texture" style="padding: 40px; width: 100%; max-width: 600px;">
                <h1 style="margin-bottom: 25px; text-align: center;">SELLER APPLICATION</h1>
                <div class="flex gap-20" style="margin-bottom: 15px;">
                    <input type="text" id="reg-fname" placeholder="FIRST NAME" class="glass" style="flex: 1; padding: 12px; color: white;">
                    <input type="text" id="reg-sname" placeholder="SURNAME" class="glass" style="flex: 1; padding: 12px; color: white;">
                </div>
                <input type="tel" id="reg-phone" placeholder="PHONE NUMBER" class="glass" style="width: 100%; padding: 12px; margin-bottom: 15px; color: white;">
                <input type="text" id="reg-aadhaar" placeholder="AADHAAR NUMBER" class="glass" style="width: 100%; padding: 12px; margin-bottom: 15px; color: white;">
                <input type="text" id="reg-account" placeholder="BANK ACCOUNT NUMBER" class="glass" style="width: 100%; padding: 12px; margin-bottom: 15px; color: white;">
                <input type="number" id="reg-birth" placeholder="BIRTH YEAR (e.g. 1995)" class="glass" style="width: 100%; padding: 12px; margin-bottom: 30px; color: white;">
                
                <button class="neon-btn blue" style="width: 100%;" onclick="submitSellerApplication()">SUBMIT FOR APPROVAL</button>
                <p style="margin-top: 20px; font-size: 0.8rem; text-align: center; color: var(--text-secondary);">
                    Password will be generated as: Firstname@BirthYear
                </p>
            </div>
        </div>
    `,

    'seller-login': () => `
        <div class="container" style="padding-top: 150px; display: flex; justify-content: center;">
            <div class="glass carbon-texture" style="padding: 40px; width: 100%; max-width: 400px;">
                <h1 style="margin-bottom: 25px; text-align: center;">SELLER LOGIN</h1>
                <input type="tel" id="login-phone" placeholder="PHONE NUMBER" class="glass" style="width: 100%; padding: 12px; margin-bottom: 15px; color: white;">
                <input type="password" id="login-pass" placeholder="PASSWORD" class="glass" style="width: 100%; padding: 12px; margin-bottom: 20px; color: white;">
                
                <div class="flex items-center" style="margin-bottom: 25px; gap: 10px; cursor: pointer;" onclick="document.getElementById('remember-me').click()">
                    <input type="checkbox" id="remember-me" style="cursor: pointer; accent-color: var(--neon-blue);">
                    <label style="font-size: 0.8rem; color: var(--text-secondary); cursor: pointer;">REMEMBER ME</label>
                </div>

                <button class="neon-btn" style="width: 100%;" onclick="executeSellerLogin()">SIGN IN</button>
                                <p style="margin-top: 20px; font-size: 0.8rem; text-align: center; color: var(--neon-blue);">
                                    Hint: Password is Firstname@BirthYear
                                </p>
                                <button class="cat-btn" style="width: 100%; margin-top: 20px;" onclick="navigate('seller-register')">NEED AN ACCOUNT?</button>
                            </div>
                        </div>
                    `,

    'admin-dash': () => {
        if (!STATE.isAdmin) return Views.home();
        return `
            <div class="container" style="padding-top: 120px;">
                <div class="flex justify-between items-center" style="margin-bottom: 40px;">
                    <h1 class="section-title">ADMIN HUB</h1>
                    <button class="neon-btn red" onclick="logoutAdmin()">LOCK TERMINAL</button>
                </div>
                <div class="stats-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; margin: 40px 0;">
                    <div class="dashboard-card"><div class="stat-label">LISTINGS</div><div class="stat-value">${PRODUCTS.length}</div></div>
                    <div class="dashboard-card"><div class="stat-label">ACTIVE SELLERS</div><div class="stat-value">${SELLERS.filter(s => s.status === 'approved').length}</div></div>
                    <div class="dashboard-card"><div class="stat-label">PENDING APPS</div><div class="stat-value">${SELLERS.filter(s => s.status === 'pending').length}</div></div>
                </div>

                <div class="grid" style="grid-template-columns: 1fr; gap: 40px;">
                    <!-- Order Log -->
                    <div class="glass carbon-texture" style="padding: 30px;">
                        <h2 style="color: var(--neon-blue); margin-bottom: 20px;">COMMAND CENTER - ORDER LOG</h2>
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; font-size: 0.8rem;">
                                <thead>
                                    <tr style="text-align: left; border-bottom: 1px solid var(--glass-border);">
                                        <th style="padding: 10px;">ORDER ID / DATE</th>
                                        <th style="padding: 10px;">CUSTOMER</th>
                                        <th style="padding: 10px;">ITEMS</th>
                                        <th style="padding: 10px;">TOTAL</th>
                                        <th style="padding: 10px;">ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${ORDERS.map(o => `
                                        <tr style="border-bottom: 1px solid var(--glass-border);">
                                            <td style="padding: 15px;">
                                                <div style="font-weight: bold;">${o.id}</div>
                                                <div style="font-size: 0.7rem; color: var(--text-secondary);">${o.date}</div>
                                            </td>
                                            <td style="padding: 15px;">
                                                <div>📞 ${o.customerPhone}</div>
                                                <div style="font-size: 0.7rem; color: var(--text-secondary); max-width: 200px;">🏠 ${o.address}</div>
                                            </td>
                                            <td style="padding: 15px;">
                                                ${o.items.map(i => `<div style="font-size: 0.75rem;">• ${i.name}</div>`).join('')}
                                            </td>
                                            <td style="padding: 15px; font-weight: bold; color: var(--neon-blue);">
                                                ₹${o.total.toLocaleString()}
                                            </td>
                                            <td style="padding: 15px;">
                                                <button class="cat-btn" style="color: var(--neon-red);" onclick="deleteOrder('${o.id}')">PURGE</button>
                                            </td>
                                        </tr>
                                    `).reverse().join('') || '<tr><td colspan="5" style="padding: 20px; text-align: center; color: var(--text-secondary);">No orders transmitted yet.</td></tr>'}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Pending Applications -->
                    <div class="glass carbon-texture" style="padding: 30px;">
                        <h2 style="color: var(--neon-blue); margin-bottom: 20px;">PENDING APPLICATIONS</h2>
                        <div class="grid" style="grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;">
                            ${SELLERS.filter(s => s.status === 'pending').map(s => `
                                <div class="glass" style="padding: 20px;">
                                    <h3 style="font-size: 1rem;">${s.firstName} ${s.surname}</h3>
                                    <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 10px 0;">
                                        Phone: ${s.phone}<br>
                                        Aadhaar: ${s.aadhaar}
                                    </p>
                                    <div class="flex gap-10">
                                        <button class="neon-btn blue" style="font-size: 0.7rem; flex: 1;" onclick="updateSellerStatus('${s.id}', 'approved')">APPROVE</button>
                                        <button class="neon-btn red" style="font-size: 0.7rem; flex: 1;" onclick="updateSellerStatus('${s.id}', 'rejected')">REJECT</button>
                                    </div>
                                </div>
                            `).join('') || '<p style="color: var(--text-secondary);">No pending applications.</p>'}
                        </div>
                    </div>

                    <!-- Seller Directory -->
                    <div class="glass carbon-texture" style="padding: 30px;">
                        <h2 style="color: var(--neon-red); margin-bottom: 20px;">SELLER DIRECTORY</h2>
                        <div style="overflow-x: auto;">
                            <table style="width: 100%; border-collapse: collapse; font-size: 0.8rem;">
                                <thead>
                                    <tr style="text-align: left; border-bottom: 1px solid var(--glass-border);">
                                        <th style="padding: 10px;">SELLER</th>
                                        <th style="padding: 10px;">DETAILS</th>
                                        <th style="padding: 10px;">STATUS/PASS</th>
                                        <th style="padding: 10px;">ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${SELLERS.filter(s => s.status !== 'pending' && s.status !== 'rejected').map(s => `
                                        <tr style="border-bottom: 1px solid var(--glass-border);">
                                            <td style="padding: 15px;">
                                                <div style="font-weight: bold;">${s.firstName} ${s.surname}</div>
                                                <div style="font-size: 0.7rem; color: var(--text-secondary);">ID: ${s.id}</div>
                                            </td>
                                            <td style="padding: 15px;">
                                                <div>📞 ${s.phone}</div>
                                                <div>🆔 ${s.aadhaar}</div>
                                                <div>🏦 ${s.account}</div>
                                            </td>
                                            <td style="padding: 15px;">
                                                <div class="status-badge" style="color: ${s.status === 'suspended' ? 'var(--neon-red)' : 'var(--neon-blue)'}; margin-bottom: 5px;">
                                                    ${s.status.toUpperCase()}
                                                </div>
                                                <div style="font-size: 0.7rem; color: var(--text-secondary); font-family: monospace;">
                                                    🔑 ${s.password}
                                                </div>
                                            </td>
                                            <td style="padding: 15px;">
                                                <div class="flex gap-10">
                                                    <button class="cat-btn" onclick="sendSellerWarning('${s.id}')">WARN</button>
                                                    <button class="cat-btn" onclick="toggleSellerSuspension('${s.id}')">
                                                        ${s.status === 'suspended' ? 'START' : 'SUSPEND'}
                                                    </button>
                                                    <button class="cat-btn" style="color: var(--neon-red);" onclick="terminateSeller('${s.id}')">TERMINATE</button>
                                                </div>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Global Moderation -->
                    <div class="glass" style="padding: 30px;">
                        <h2>GLOBAL MODERATION (PRODUCTS)</h2>
                        <div style="margin-top: 20px;">
                            ${PRODUCTS.map(p => `
                                <div class="flex justify-between items-center glass" style="padding: 15px; margin-bottom: 10px;">
                                    <div class="flex items-center">
                                        <img src="${p.image}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover; margin-right: 15px;">
                                        <span>${p.name}</span>
                                    </div>
                                    <button class="neon-btn blue" style="font-size: 0.7rem;" onclick="deleteProduct('${p.id}')">EJECT</button>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    shop: () => `
        <div class="container" style="padding-top: 120px;">
            <h1 class="section-title">The Showroom</h1>
            <div class="product-grid">
                ${PRODUCTS.length ? renderProducts('All') : '<div class="glass" style="padding: 40px; text-align: center; grid-column: 1/-1;">Collection Empty.</div>'}
            </div>
        </div>
    `,

    product: () => {
        const p = STATE.selectedProduct;
        if (!p) return Views.shop();
        return `
            <div class="container" style="padding-top: 150px;">
                <div class="product-detail-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px;">
                    <img src="${p.image}" class="glass" style="width: 100%;">
                    <div>
                        <h1>${p.name}</h1>
                        <p style="color: var(--neon-blue); margin: 20px 0;">${p.description}</p>
                        <div class="price">₹${p.price.toLocaleString()}</div>
                        <button class="neon-btn" style="width: 100%; margin-top: 40px;" onclick="addToCart('${p.id}')">ADD TO HANGAR</button>
                    </div>
                </div>
            </div>
        `;
    },

    cart: () => `
        <div class="container" style="padding-top: 120px;">
            <h1 class="section-title">Your Hangar</h1>
            <div class="cart-layout" style="display: grid; grid-template-columns: 2fr 1fr; gap: 40px; margin-top: 40px;">
                <div class="cart-items">
                    ${STATE.cart.map((item, idx) => `
                        <div class="cart-item glass flex justify-between" style="padding: 20px; margin-bottom: 20px;">
                            <div><h3>${item.name}</h3><p>₹${item.price.toLocaleString()}</p></div>
                            <button class="neon-btn blue" onclick="removeFromCart(${idx})">REMOVE</button>
                        </div>
                    `).join('')}
                </div>
                ${STATE.cart.length ? `<button class="neon-btn" style="width: 100%;" onclick="navigate('checkout')">CHECKOUT</button>` : ''}
            </div>
        </div>
    `,

    checkout: () => `
        <div class="container" style="padding-top: 150px; display: flex; justify-content: center; padding-bottom: 50px;">
            <div class="glass carbon-texture" style="padding: 40px; width: 100%; max-width: 600px;">
                <h1 style="margin-bottom: 25px; text-align: center;">FINALIZE ORDER</h1>
                
                <div class="cod-banner">
                    <h3>⚠️ COD ONLY</h3>
                    <p>All deliveries will strictly be Cash On Delivery only in India. No online payments accepted.</p>
                </div>

                <div class="input-group">
                    <label class="input-label">Phone Number</label>
                    <input type="tel" id="cust-phone" class="glass" style="width: 100%; padding: 12px; color: white;" placeholder="e.g. +91 98765 43210">
                </div>

                <div class="checkout-grid">
                    <div class="input-group">
                        <label class="input-label">Email ID</label>
                        <input type="email" id="cust-email" class="glass" style="width: 100%; padding: 12px; color: white;" placeholder="e.g. alex@example.com">
                    </div>
                    <div class="input-group">
                        <label class="input-label">Pincode</label>
                        <input type="number" id="cust-pincode" class="glass" style="width: 100%; padding: 12px; color: white;" placeholder="e.g. 110001">
                    </div>
                </div>

                <div class="input-group">
                    <label class="input-label">Delivery Address</label>
                    <textarea id="cust-address" class="glass" style="width: 100%; padding: 12px; color: white; height: 100px;" placeholder="Full Address, City, State"></textarea>
                </div>

                <button class="neon-btn" style="width: 100%; margin-top: 10px;" onclick="confirmOrder()">PLACE ORDER (COD)</button>
            </div>
        </div>
    `
};

// --- CORE FUNCTIONS ---

window.addProduct = () => {
    if (!STATE.currentSeller || STATE.currentSeller.status === 'suspended') {
        return PrimeNotify.show("Garage Access Restricted", "error");
    }

    const nameEl = document.getElementById('p-name');
    const priceEl = document.getElementById('p-price');
    const descEl = document.getElementById('p-desc');

    const name = nameEl.value.trim();
    const price = parseInt(priceEl.value);
    const image = STATE.tempImageData || 'https://via.placeholder.com/400';
    const desc = descEl.value.trim();

    if (!name || isNaN(price)) {
        return PrimeNotify.show("Name and valid Price required", "error");
    }

    const newProduct = {
        id: 'P' + Date.now(),
        name,
        price,
        image,
        description: desc,
        sellerId: STATE.currentSeller.id,
        sellerName: `${STATE.currentSeller.firstName} ${STATE.currentSeller.surname}`
    };

    PRODUCTS.push(newProduct);
    saveProducts();

    // Explicitly update local variable to ensure sync
    PRODUCTS = JSON.parse(localStorage.getItem('NEXORA_PRODUCTS')) || [];

    // Clear inputs
    nameEl.value = '';
    priceEl.value = '';
    descEl.value = '';
    STATE.tempImageData = null;
    if (document.getElementById('image-preview')) {
        document.getElementById('image-preview').style.display = 'none';
        document.getElementById('image-preview').style.backgroundImage = 'none';
    }

    PrimeNotify.show(`SUCCESS: ${name} is now Live!`);
    render();
};

window.confirmOrder = () => {
    const phone = document.getElementById('cust-phone').value;
    const email = document.getElementById('cust-email').value;
    const pincode = document.getElementById('cust-pincode').value;
    const address = document.getElementById('cust-address').value;

    if (!phone || !email || !pincode || !address) {
        return PrimeNotify.show("All Delivery Details Required", "error");
    }

    const newOrder = {
        id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        date: new Date().toLocaleString(),
        customerPhone: phone,
        customerEmail: email,
        pincode: pincode,
        address: address,
        items: [...STATE.cart],
        total: STATE.cart.reduce((s, i) => s + i.price, 0)
    };

    ORDERS.push(newOrder);
    saveOrders();

    PrimeNotify.show("Order Transmitted to Nexora Command");
    STATE.cart = [];
    navigate('home');
};



window.viewProductByName = (name) => {
    const product = PRODUCTS.find(p => p.name.toLowerCase() === name.toLowerCase());
    if (product) {
        STATE.selectedProduct = product;
        navigate('product');
    } else {
        PrimeNotify.show("Product not found in showroom", "error");
    }
};

window.verifyAdminAccess = () => {
    if (STATE.isAdmin) return navigate('admin-dash');

    // Check Session Count
    let sessionCount = parseInt(localStorage.getItem('NEXORA_ADMIN_SESSIONS') || '0');
    if (sessionCount >= 2) {
        return PrimeNotify.show("TERMINAL FULL: Max 2 Commanders active.", "error");
    }

    const code = prompt("ENTER NEXORA COMMAND KEY:");
    const secretKey = "Nexora@1202127977693567";

    if (code === secretKey) {
        STATE.isAdmin = true;
        sessionCount++;
        localStorage.setItem('NEXORA_ADMIN_SESSIONS', sessionCount.toString());
        PrimeNotify.show(`Terminal Decrypted. Active Sessions: ${sessionCount}/2`);
        navigate('admin-dash');
    } else if (code !== null) {
        PrimeNotify.show("Unauthorized Access Detected", "error");
    }
};

window.logoutAdmin = () => {
    STATE.isAdmin = false;
    let sessionCount = parseInt(localStorage.getItem('NEXORA_ADMIN_SESSIONS') || '0');
    sessionCount = Math.max(0, sessionCount - 1);
    localStorage.setItem('NEXORA_ADMIN_SESSIONS', sessionCount.toString());
    PrimeNotify.show("Terminal Locked. Session Released.");
    navigate('home');
};

window.deleteOrder = (id) => {
    if (!confirm("Purge this order from the system?")) return;
    ORDERS = ORDERS.filter(o => o.id !== id);
    saveOrders();
    render();
    PrimeNotify.show("Order Purged");
};

window.submitSellerApplication = () => {
    const firstName = document.getElementById('reg-fname').value;
    const surname = document.getElementById('reg-sname').value;
    const phone = document.getElementById('reg-phone').value;
    const aadhaar = document.getElementById('reg-aadhaar').value;
    const account = document.getElementById('reg-account').value;
    const birthYear = document.getElementById('reg-birth').value;

    if (!firstName || !surname || !phone || !aadhaar || !account || !birthYear) {
        return PrimeNotify.show("All fields are mandatory", "error");
    }

    const newSeller = {
        id: 'S' + Date.now(),
        firstName, surname, phone, aadhaar, account, birthYear,
        status: 'pending',
        warnings: [],
        password: `${firstName}@${birthYear}`
    };

    SELLERS.push(newSeller);
    saveSellers();
    PrimeNotify.show("Application Transmitted to Command Hub");
    navigate('home');
};

window.executeSellerLogin = () => {
    const phone = document.getElementById('login-phone').value;
    const pass = document.getElementById('login-pass').value;

    const seller = SELLERS.find(s => s.phone === phone);
    if (!seller) return PrimeNotify.show("Seller record not found", "error");

    if (seller.status === 'pending') return PrimeNotify.show("Application Still Under Review", "error");
    if (seller.status === 'rejected') return PrimeNotify.show("Application Denied by Command", "error");
    if (seller.status === 'terminated') return PrimeNotify.show("Access Terminated by Command", "error");

    if (seller.password === pass) {
        STATE.isSellerLoggedIn = true;
        STATE.currentSeller = seller;

        // Remember Me Logic
        if (document.getElementById('remember-me').checked) {
            localStorage.setItem('NEXORA_REMEMBERED_PHONE', phone);
        } else {
            localStorage.removeItem('NEXORA_REMEMBERED_PHONE');
        }

        PrimeNotify.show(`Welcome back, ${seller.firstName}`);
        navigate('seller-dash');
    } else {
        PrimeNotify.show("Invalid Credentials", "error");
    }
};

window.updateSellerStatus = (id, status) => {
    const seller = SELLERS.find(s => s.id === id);
    if (seller) {
        seller.status = status;
        if (!seller.warnings) seller.warnings = []; // Migration for old records
        saveSellers();
        PrimeNotify.show(`Seller ${status === 'approved' ? 'Activated' : 'Rejected'}`);
        render();
    }
};

window.sendSellerWarning = (id) => {
    const msg = prompt("ENTER WARNING MESSAGE:");
    if (!msg) return;
    const seller = SELLERS.find(s => s.id === id);
    if (seller) {
        if (!seller.warnings) seller.warnings = [];
        seller.warnings.push(msg);
        saveSellers();
        PrimeNotify.show("Warning Dispatched");
        render();
    }
};

window.toggleSellerSuspension = (id) => {
    const seller = SELLERS.find(s => s.id === id);
    if (seller) {
        seller.status = seller.status === 'suspended' ? 'approved' : 'suspended';
        saveSellers();
        PrimeNotify.show(`Seller ${seller.status === 'suspended' ? 'Suspended' : 'Resumed'}`);
        render();
    }
};

window.terminateSeller = (id) => {
    if (!confirm("PERMANENTLY TERMINATE THIS SELLER? All data and listings will be DELETED.")) return;
    const seller = SELLERS.find(s => s.id === id);
    if (seller) {
        // Remove seller data
        SELLERS = SELLERS.filter(s => s.id !== id);
        // Remove their products
        PRODUCTS = PRODUCTS.filter(p => p.sellerId !== id);
        saveProducts();
        saveSellers();
        PrimeNotify.show("Seller Expunged & Inventory Purged");
        render();
    }
};

window.toggleMobileMenu = () => {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('active');
};

window.logoutSeller = () => {
    STATE.isSellerLoggedIn = false;
    STATE.currentSeller = null;
    STATE.view = 'home';
    localStorage.removeItem('NEXORA_REMEMBERED_PHONE');
    PrimeNotify.show("Disconnected from Garage");
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.navigate = (view) => {
    if (view === 'admin-dash' && !STATE.isAdmin) return verifyAdminAccess();
    if (view === 'seller-dash' && !STATE.isSellerLoggedIn) return navigate('seller-gate');
    STATE.view = view;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};
window.handleImageUpload = (e) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
        STATE.tempImageData = ev.target.result;
        document.getElementById('image-preview').style.display = 'block';
        document.getElementById('image-preview').style.backgroundImage = `url(${ev.target.result})`;
        PrimeNotify.show("Image Ready");
    };
    reader.readAsDataURL(e.target.files[0]);
};

function renderProducts(cat) {
    return PRODUCTS.map(p => `
        <div class="product-card glass">
            <img src="${p.image}" onclick="viewProduct('${p.id}')" style="cursor: pointer;">
            <h3>${p.name}</h3>
            <div class="price">₹${p.price.toLocaleString()}</div>
            <button class="neon-btn blue" onclick="addToCart('${p.id}')">ADD TO HANGAR</button>
        </div>
    `).join('');
}

window.viewProduct = (id) => { STATE.selectedProduct = PRODUCTS.find(p => p.id === id); navigate('product'); };
window.addToCart = (id) => { STATE.cart.push(PRODUCTS.find(i => i.id === id)); PrimeNotify.show("Added to Hangar"); render(); };
window.removeFromCart = (idx) => { STATE.cart.splice(idx, 1); PrimeNotify.show("Removed"); render(); };
window.deleteProduct = (id) => { PRODUCTS = PRODUCTS.filter(p => p.id !== id); saveProducts(); render(); PrimeNotify.show("Ejected"); };

function render() { const app = document.getElementById('app'); const viewFn = Views[STATE.view] || Views.home; app.innerHTML = Views.layout(viewFn()); }
function init() {
    // Data Migration: Ensure legacy sellers have IDs and required fields
    let migrationNeeded = false;
    SELLERS.forEach(s => {
        if (!s.id) { s.id = 'S' + Math.random().toString(36).substr(2, 9); migrationNeeded = true; }
        if (!s.warnings) { s.warnings = []; migrationNeeded = true; }
    });
    if (migrationNeeded) saveSellers();

    // Auto-Login Remembered Seller
    const rememberedPhone = localStorage.getItem('NEXORA_REMEMBERED_PHONE');
    if (rememberedPhone) {
        const seller = SELLERS.find(s => s.phone === rememberedPhone);
        if (seller && seller.status !== 'terminated' && seller.status !== 'rejected') {
            STATE.isSellerLoggedIn = true;
            STATE.currentSeller = seller;
        }
    }

    render();

    // Force play hero video after loader
    setTimeout(() => {
        const video = document.getElementById('hero-video');
        if (video) video.play().catch(() => { });
        if (document.getElementById('ignition-loader')) document.getElementById('ignition-loader').classList.add('fade-out');
    }, 2500);
}

if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
