// =========================================================================
// НАСТРОЙКА ОТПРАВКИ ЗАКАЗОВ В TELEGRAM (МОЖНО ОСТАВИТЬ ПУСТЫМ ДЛЯ ТЕСТА)
// =========================================================================
// Если хочешь, чтобы заказы сразу прилетали тебе в личку без запуска Python:
// 1. Вставь токен бота от @BotFather в BOT_TOKEN
// 2. Вставь свой цифровой Telegram ID (узнать можно в боте @userinfobot) в ADMIN_CHAT_ID
const BOT_TOKEN = "9125885865:AAEUN4SFWaehIAxm9YNg3A6mk-PxmSOA2Sw";
const ADMIN_CHAT_ID = "7526478947";
// =========================================================================

const tg = window.Telegram ? window.Telegram.WebApp : null;

if (tg) {
    tg.ready();
    tg.expand();
}

let cart = [];
let currentCategory = 'all';
let searchQuery = '';
let isCheckoutStep = false;

const catalogGrid = document.getElementById('catalog-grid');
const searchInput = document.getElementById('search-input');
const categoryButtons = document.querySelectorAll('.cat-btn');
const headerCartCount = document.getElementById('header-cart-count');
const cartOpenBtn = document.getElementById('cart-open-btn');
const cartDrawer = document.getElementById('cart-drawer');
const closeCartDrawerBtn = document.getElementById('close-cart-drawer');
const cartItemsList = document.getElementById('cart-items-list');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutForm = document.getElementById('checkout-form');
const fallbackCheckoutBtn = document.getElementById('fallback-checkout-btn');
const productModal = document.getElementById('product-modal');
const closeProductModalBtn = document.getElementById('close-product-modal');
const modalBody = document.getElementById('modal-body');
const toast = document.getElementById('toast');

function initUser() {
    if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
        const user = tg.initDataUnsafe.user;
        document.getElementById('user-greeting').textContent = `Привет, ${user.first_name}! Доставка за 35 мин`;
    }
}

function hapticImpact(style = 'light') {
    if (tg && tg.HapticFeedback) {
        tg.HapticFeedback.impactOccurred(style);
    }
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 2000);
}

function renderCatalog() {
    catalogGrid.innerHTML = '';
    const filtered = PRODUCTS.filter(item => {
        const matchesCat =
            currentCategory === 'all' ||
            (currentCategory === 'hits' && item.isHit) ||
            item.category === currentCategory;
        const matchesSearch =
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        catalogGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--hint-color); padding: 24px;">Ничего не найдено 😔</p>';
        return;
    }

    filtered.forEach(product => {
        const defaultSize = Object.keys(product.prices)[0];
        const startPrice = product.prices[defaultSize];

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            ${product.isHit ? '<span class="badge-hit">Хит</span>' : ''}
            <div>
                <div class="card-img">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="card-title">${product.name}</div>
                <div class="card-desc">${product.description}</div>
            </div>
            <div class="card-footer">
                <span class="card-price">от ${startPrice} ₽</span>
                <button class="add-btn">+ Выбрать</button>
            </div>
        `;
        card.addEventListener('click', () => openProductModal(product));
        catalogGrid.appendChild(card);
    });
}

function openProductModal(product) {
    hapticImpact('light');
    const sizes = Object.keys(product.prices);
    let selectedSize = sizes[0];
    let selectedDough = product.isPizza ? 'Традиционное тесто' : '';
    let cheeseCrust = false;

    function renderModalContent() {
        const basePrice = product.prices[selectedSize];
        const extraPrice = cheeseCrust ? 120 : 0;
        const finalPrice = basePrice + extraPrice;

        modalBody.innerHTML = `
            <div style="text-align: center; margin-bottom: 10px;">
                <img src="${product.image}" alt="${product.name}" style="width: 120px; height: 120px;">
            </div>
            <h2 style="font-size: 20px; font-weight: 800; margin-bottom: 6px;">${product.name}</h2>
            <p style="font-size: 13px; color: var(--hint-color); margin-bottom: 10px;">${product.description}</p>
            
            <div class="option-group-title">Выберите размер / объем:</div>
            <div class="size-options">
                ${sizes.map(size => `
                    <button class="size-btn ${size === selectedSize ? 'active' : ''}" data-size="${size}">
                        ${size}<br><small>${product.prices[size]} ₽</small>
                    </button>
                `).join('')}
            </div>

            ${product.isPizza ? `
                <div class="option-group-title">Тип теста:</div>
                <div class="size-options">
                    <button class="size-btn dough-btn ${selectedDough === 'Традиционное тесто' ? 'active' : ''}" data-dough="Традиционное тесто">Традиционное</button>
                    <button class="size-btn dough-btn ${selectedDough === 'Тонкое тесто' ? 'active' : ''}" data-dough="Тонкое тесто">Тонкое</button>
                </div>

                <div class="option-group-title">Дополнительно:</div>
                <div class="size-options">
                    <button id="cheese-crust-btn" class="size-btn ${cheeseCrust ? 'active' : ''}">
                        🧀 Сырный бортик (+120 ₽)
                    </button>
                </div>
            ` : ''}

            <button id="modal-add-to-cart" class="primary-btn" style="margin-top: 16px;">
                Добавить в корзину за ${finalPrice} ₽
            </button>
        `;

        modalBody.querySelectorAll('[data-size]').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedSize = btn.dataset.size;
                hapticImpact('light');
                renderModalContent();
            });
        });

        modalBody.querySelectorAll('.dough-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedDough = btn.dataset.dough;
                hapticImpact('light');
                renderModalContent();
            });
        });

        const crustBtn = document.getElementById('cheese-crust-btn');
        if (crustBtn) {
            crustBtn.addEventListener('click', () => {
                cheeseCrust = !cheeseCrust;
                hapticImpact('light');
                renderModalContent();
            });
        }

        document.getElementById('modal-add-to-cart').addEventListener('click', () => {
            let variantLabel = selectedSize;
            if (product.isPizza) {
                variantLabel += `, ${selectedDough.toLowerCase()}`;
                if (cheeseCrust) variantLabel += ', сырный бортик';
            }
            addToCart(product, variantLabel, finalPrice);
            productModal.classList.add('hidden');
        });
    }

    renderModalContent();
    productModal.classList.remove('hidden');
}

function addToCart(product, variant, price) {
    hapticImpact('medium');
    const existingIndex = cart.findIndex(i => i.id === product.id && i.variant === variant);
    if (existingIndex > -1) {
        cart[existingIndex].qty += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            variant: variant,
            price: price,
            qty: 1
        });
    }
    updateCartUI();
    showToast(`«${product.name}» в корзине!`);
}

function changeQty(index, delta) {
    hapticImpact('light');
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    if (cart.length === 0) {
        isCheckoutStep = false;
        checkoutForm.classList.add('hidden');
    }
    updateCartUI();
}

function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalSum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    headerCartCount.textContent = totalCount;
    cartTotalPrice.textContent = `${totalSum} ₽`;

    if (cart.length === 0) {
        cartItemsList.innerHTML = '<p style="text-align:center; color: var(--hint-color); padding: 28px 0;">Корзина пока пуста 🍕<br><small>Выберите что-нибудь вкусное из меню</small></p>';
        fallbackCheckoutBtn.style.display = 'none';
    } else {
        fallbackCheckoutBtn.style.display = 'block';
        cartItemsList.innerHTML = cart.map((item, idx) => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.variant} • ${item.price} ₽</p>
                </div>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="changeQty(${idx}, -1)">−</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
                </div>
            </div>
        `).join('');
    }

    if (tg && tg.MainButton) {
        if (totalCount > 0) {
            tg.MainButton.setText(isCheckoutStep ? `Подтвердить заказ • ${totalSum} ₽` : `Открыть корзину • ${totalSum} ₽`);
            tg.MainButton.show();
        } else {
            tg.MainButton.hide();
        }
    }

    fallbackCheckoutBtn.textContent = isCheckoutStep ? `Подтвердить заказ (${totalSum} ₽)` : 'Перейти к оформлению';
}

async function handleCheckoutAction() {
    if (cart.length === 0) return;

    if (cartDrawer.classList.contains('hidden')) {
        cartDrawer.classList.remove('hidden');
        return;
    }

    if (!isCheckoutStep) {
        isCheckoutStep = true;
        checkoutForm.classList.remove('hidden');
        updateCartUI();
        return;
    }

    const address = document.getElementById('delivery-address').value.trim();
    const phone = document.getElementById('delivery-phone').value.trim();
    const payment = document.getElementById('payment-method').value;
    const comment = document.getElementById('order-comment').value.trim();

    if (!address || !phone) {
        hapticImpact('heavy');
        alert('Укажите, пожалуйста, адрес доставки и номер телефона!');
        return;
    }

    const totalSum = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user
        ? `@${tg.initDataUnsafe.user.username || tg.initDataUnsafe.user.first_name} (ID: ${tg.initDataUnsafe.user.id})`
        : 'Гость из браузера';

    const itemsText = cart.map(i => `• ${i.name} (${i.variant}) × ${i.qty} = ${i.price * i.qty} ₽`).join('\n');

    const messageText =
        `🍕 НОВЫЙ ЗАКАЗ ПИЦЦЫ!\n\n` +
        `👤 Клиент: ${tgUser}\n` +
        `📞 Телефон: ${phone}\n` +
        `📍 Адрес: ${address}\n` +
        `💳 Оплата: ${payment}\n` +
        `💬 Комментарий: ${comment || 'нет'}\n\n` +
        `🛒 Состав заказа:\n${itemsText}\n\n` +
        `💰 ИТОГО: ${totalSum} ₽`;

    // 1. Если вписаны BOT_TOKEN и ADMIN_CHAT_ID — отправляем напрямую тебе в Telegram без всяких серверов!
    if (BOT_TOKEN && ADMIN_CHAT_ID) {
        try {
            fallbackCheckoutBtn.disabled = true;
            fallbackCheckoutBtn.textContent = 'Отправляем заказ...';
            const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: ADMIN_CHAT_ID,
                    text: messageText
                })
            });
            if (response.ok) {
                hapticImpact('medium');
                alert('Спасибо! Заказ принят и уже передан на кухню 🍕');
                cart = [];
                isCheckoutStep = false;
                checkoutForm.classList.add('hidden');
                cartDrawer.classList.add('hidden');
                updateCartUI();
                if (tg) tg.close();
                return;
            }
        } catch (err) {
            console.error(err);
        } finally {
            fallbackCheckoutBtn.disabled = false;
        }
    }

    // 2. Иначе пробуем стандартный tg.sendData или показываем демо-уведомление
    if (tg && tg.sendData && tg.initData) {
        tg.sendData(JSON.stringify({ items: cart, total: totalSum, address, phone, payment, comment }));
    } else {
        alert(`✅ Тестовый заказ оформлен!\n\n${messageText}`);
        cart = [];
        isCheckoutStep = false;
        checkoutForm.classList.add('hidden');
        cartDrawer.classList.add('hidden');
        updateCartUI();
    }
}

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCatalog();
});

categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        hapticImpact('light');
        renderCatalog();
    });
});

cartOpenBtn.addEventListener('click', () => {
    hapticImpact('light');
    cartDrawer.classList.remove('hidden');
});

closeCartDrawerBtn.addEventListener('click', () => cartDrawer.classList.add('hidden'));
document.querySelector('.drawer-backdrop').addEventListener('click', () => cartDrawer.classList.add('hidden'));
closeProductModalBtn.addEventListener('click', () => productModal.classList.add('hidden'));
document.querySelector('.modal-backdrop').addEventListener('click', () => productModal.classList.add('hidden'));

fallbackCheckoutBtn.addEventListener('click', handleCheckoutAction);
if (tg && tg.MainButton) {
    tg.MainButton.onClick(handleCheckoutAction);
}

initUser();
renderCatalog();
updateCartUI();
