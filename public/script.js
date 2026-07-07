let allMerchandise = [];
let filteredMerchandise = [];
let cart = [];

const merchandiseGrid = document.getElementById('merchandiseGrid');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const categoryList = document.getElementById('categoryList');
const modal = document.getElementById('detailModal');
const closeBtn = document.querySelector('.close');
const noResults = document.getElementById('noResults');
const cartToggle = document.getElementById('cartToggle');
const cartSidebar = document.getElementById('cartSidebar');
const cartClose = document.querySelector('.cart-close');
const checkoutModal = document.getElementById('checkoutModal');
const successModal = document.getElementById('successModal');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutForm = document.getElementById('checkoutForm');

let currentProductId = null;

// Load data
async function loadMerchandise() {
    try {
        const response = await fetch('/api/merchandise');
        allMerchandise = await response.json();
        filteredMerchandise = [...allMerchandise];
        loadCategories();
        renderMerchandise();
        loadCart();
    } catch (error) {
        console.error('Error loading merchandise:', error);
    }
}

async function loadCategories() {
    try {
        const response = await fetch('/api/categories');
        const categories = await response.json();

        categoryList.innerHTML = categories.map(cat => `
            <label class="filter-item">
                <input type="radio" name="category" value="${cat}">
                <span>${cat}</span>
            </label>
        `).join('');

        document.querySelectorAll('input[name="category"]').forEach(input => {
            input.addEventListener('change', filterByCategory);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

function renderMerchandise() {
    if (filteredMerchandise.length === 0) {
        merchandiseGrid.innerHTML = '';
        noResults.style.display = 'block';
        return;
    }

    noResults.style.display = 'none';
    merchandiseGrid.innerHTML = filteredMerchandise.map(item => `
        <div class="merchandise-card">
            <img src="${item.image}" alt="${item.name}" class="merchandise-image">
            <div class="merchandise-info">
                <span class="merchandise-category">${item.category}</span>
                <h3 class="merchandise-name">${item.name}</h3>
                <p class="merchandise-band">${item.band}</p>
                <p class="merchandise-price">${item.price}</p>
                <div class="merchandise-actions">
                    <button class="btn-view" onclick="openModal(${item.id})">Lihat Detail</button>
                    <button class="btn-add" onclick="quickAdd(${item.id})">🛒 Tambah</button>
                </div>
            </div>
        </div>
    `).join('');
}

function filterByCategory() {
    const selectedCategory = document.querySelector('input[name="category"]:checked').value;

    if (selectedCategory === 'all') {
        filteredMerchandise = [...allMerchandise];
    } else {
        filteredMerchandise = allMerchandise.filter(item => item.category === selectedCategory);
    }

    renderMerchandise();
}

function searchMerchandise(query) {
    const selectedCategory = document.querySelector('input[name="category"]:checked').value;

    if (selectedCategory === 'all') {
        filteredMerchandise = allMerchandise.filter(item =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.band.toLowerCase().includes(query.toLowerCase()) ||
            item.description.toLowerCase().includes(query.toLowerCase())
        );
    } else {
        filteredMerchandise = allMerchandise.filter(item =>
            item.category === selectedCategory && (
                item.name.toLowerCase().includes(query.toLowerCase()) ||
                item.band.toLowerCase().includes(query.toLowerCase()) ||
                item.description.toLowerCase().includes(query.toLowerCase())
            )
        );
    }

    renderMerchandise();
}

function sortMerchandise(sortBy) {
    switch(sortBy) {
        case 'name':
            filteredMerchandise.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'price-low':
            filteredMerchandise.sort((a, b) => a.priceNumeric - b.priceNumeric);
            break;
        case 'price-high':
            filteredMerchandise.sort((a, b) => b.priceNumeric - a.priceNumeric);
            break;
        case 'newest':
            filteredMerchandise.sort((a, b) => b.id - a.id);
            break;
    }
    renderMerchandise();
}

function openModal(id) {
    const item = allMerchandise.find(m => m.id === id);
    if (!item) return;

    currentProductId = id;

    document.getElementById('modalImage').src = item.image;
    document.getElementById('modalName').textContent = item.name;
    document.getElementById('modalBand').textContent = `🎤 Band: ${item.band}`;
    document.getElementById('modalCategory').textContent = item.category;
    document.getElementById('modalDescription').textContent = item.description;
    document.getElementById('modalPrice').textContent = item.price;
    document.getElementById('qtyInput').value = 1;

    modal.style.display = 'block';
}

function closeModal() {
    modal.style.display = 'none';
}

function addToCart() {
    const item = allMerchandise.find(m => m.id === currentProductId);
    if (!item) return;

    const quantity = parseInt(document.getElementById('qtyInput').value) || 1;
    const existingItem = cart.find(c => c.id === item.id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            ...item,
            quantity: quantity
        });
    }

    saveCart();
    updateCartUI();
    closeModal();
    showNotification(`✅ ${item.name} ditambahkan ke keranjang!`);
}

function quickAdd(id) {
    const item = allMerchandise.find(m => m.id === id);
    if (!item) return;

    const existingItem = cart.find(c => c.id === item.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...item,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    showNotification(`✅ ${item.name} ditambahkan ke keranjang!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    cartCount.textContent = cart.length;

    if (cart.length === 0) {
        cartItems.innerHTML = '';
        cartEmpty.style.display = 'block';
        checkoutBtn.disabled = true;
        cartTotal.textContent = 'Rp 0';
    } else {
        cartEmpty.style.display = 'none';
        checkoutBtn.disabled = false;

        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price}</div>
                </div>
                <div class="cart-item-qty">
                    <input type="number" value="${item.quantity}" min="1"
                        onchange="updateQuantity(${item.id}, this.value)" style="width: 50px; padding: 0.3rem;">
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Hapus</button>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + item.priceNumeric * item.quantity, 0);
        cartTotal.textContent = formatRupiah(total);
    }
}

function updateQuantity(id, quantity) {
    const item = cart.find(c => c.id === id);
    if (item) {
        item.quantity = Math.max(1, parseInt(quantity));
        saveCart();
        updateCartUI();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

function openCheckout() {
    if (cart.length === 0) return;

    const checkoutItemsList = document.getElementById('checkoutItemsList');
    checkoutItemsList.innerHTML = cart.map(item => `
        <div class="checkout-item-row">
            <div>
                <div class="checkout-item-name">${item.name}</div>
                <div class="checkout-item-qty">Qty: ${item.quantity}</div>
            </div>
            <div class="checkout-item-price">${formatRupiah(item.priceNumeric * item.quantity)}</div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.priceNumeric * item.quantity, 0);
    document.getElementById('checkoutTotal').textContent = formatRupiah(total);

    checkoutModal.style.display = 'block';
}

function closeCheckout() {
    checkoutModal.style.display = 'none';
}

function closeSuccess() {
    successModal.style.display = 'none';
    cart = [];
    saveCart();
    updateCartUI();
    cartSidebar.classList.remove('active');
}

async function submitCheckout(e) {
    e.preventDefault();

    const customerName = document.getElementById('customerName').value;
    const customerEmail = document.getElementById('customerEmail').value;
    const customerPhone = document.getElementById('customerPhone').value;
    const customerAddress = document.getElementById('customerAddress').value;
    const paymentMethodChecked = document.querySelector('input[name="paymentMethod"]:checked');
    const paymentMethod = paymentMethodChecked ? paymentMethodChecked.value : '';

    if (!customerName || !customerEmail || !customerPhone || !customerAddress || !paymentMethod) {
        alert('Harap isi semua data!');
        return;
    }

    try {
        const response = await fetch('/api/checkout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                items: cart,
                customer: {
                    name: customerName,
                    email: customerEmail,
                    phone: customerPhone,
                    address: customerAddress
                },
                paymentMethod: paymentMethod
            })
        });

        const result = await response.json();

        if (result.success) {
            closeCheckout();
            showSuccess(result.orderId, result.trackingNumber, result.totalAmount);
        } else {
            alert('Error: ' + result.error);
        }
    } catch (error) {
        console.error('Checkout error:', error);
        alert('Terjadi kesalahan saat checkout');
    }
}

function showSuccess(orderId, trackingNumber, totalAmount) {
    document.getElementById('successOrderId').textContent = orderId;
    document.getElementById('successTrackingNumber').textContent = trackingNumber;
    document.getElementById('successTotal').textContent = formatRupiah(totalAmount);
    successModal.style.display = 'block';
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Event Listeners
searchInput.addEventListener('input', (e) => {
    searchMerchandise(e.target.value);
});

sortSelect.addEventListener('change', (e) => {
    sortMerchandise(e.target.value);
});

closeBtn.addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

document.querySelector('.btn-add-cart').addEventListener('click', addToCart);

document.getElementById('qtyMinus').addEventListener('click', () => {
    const input = document.getElementById('qtyInput');
    input.value = Math.max(1, parseInt(input.value) - 1);
});

document.getElementById('qtyPlus').addEventListener('click', () => {
    const input = document.getElementById('qtyInput');
    input.value = parseInt(input.value) + 1;
});

cartToggle.addEventListener('click', () => {
    cartSidebar.classList.toggle('active');
});

cartClose.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
});

checkoutBtn.addEventListener('click', openCheckout);

checkoutForm.addEventListener('submit', submitCheckout);

document.addEventListener('click', (e) => {
    if (checkoutModal && e.target === checkoutModal) {
        closeCheckout();
    }
    if (successModal && e.target === successModal) {
        closeSuccess();
    }
});

// Initialize
loadMerchandise();
