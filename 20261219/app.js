// =========================================
// 1. Starting Products & Image Locations
// =========================================
// Each product points to its matching SVG illustration inside "images/".
let products = [
  {
    id: 1,
    name: 'Wireless Speaker',
    type: 'Electronics',
    cost: 890.00,
    image: 'images/speaker.svg',
    featured: true,
    note: 'Warm, room-filling sound wrapped in a compact matte silhouette designed for home and travel.'
  },
  {
    id: 2,
    name: 'Instant Camera',
    type: 'Electronics',
    cost: 2490.00,
    image: 'images/camera.svg',
    size: 'small'
  },
  {
    id: 3,
    name: 'Linen Shirt',
    type: 'Clothing',
    cost: 450.00,
    image: 'images/linen-shirt.svg',
    size: 'small'
  },
  {
    id: 4,
    name: 'Knit Sweater',
    type: 'Clothing',
    cost: 690.00,
    image: 'images/sweater.svg',
    size: 'large'
  },
  {
    id: 5,
    name: 'Mango Sticky Rice',
    type: 'Food',
    cost: 60.00,
    image: 'images/mango-sticky-rice.svg',
    size: 'small'
  },
  {
    id: 6,
    name: 'The Little Prince',
    type: 'Books',
    cost: 250.00,
    image: 'images/little-prince.svg',
    size: 'large'
  }
];

let nextProductId = products.length + 1;

// App State
let activeFilter = 'All';
let searchQuery = '';
let sortOrder = 'default';
let cart = []; // Each entry: { productId, quantity }

// =========================================
// 2. DOM Element References
// =========================================
const featuredSection = document.getElementById('featuredSection');
const productGrid = document.getElementById('productGrid');
const emptyProductsState = document.getElementById('emptyProductsState');
const catalogTitle = document.getElementById('catalogTitle');
const productCountText = document.getElementById('productCountText');

const categoryFilters = document.getElementById('categoryFilters');
const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const sortSelect = document.getElementById('sortSelect');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');

const navCartCount = document.getElementById('navCartCount');
const cartItemsLabel = document.getElementById('cartItemsLabel');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCartBtn');

const addProductForm = document.getElementById('addProductForm');
const productNameInput = document.getElementById('productName');
const productTypeSelect = document.getElementById('productType');
const productCostInput = document.getElementById('productCost');
const productCostError = document.getElementById('productCostError');

const addProductModalEl = document.getElementById('addProductModal');
const addProductModal = new bootstrap.Modal(addProductModalEl);

const cartToastEl = document.getElementById('cartToast');
const cartToastMessage = document.getElementById('cartToastMessage');
const cartToast = new bootstrap.Toast(cartToastEl, { delay: 2200 });

// =========================================
// 3. Helper Functions
// =========================================
function formatPrice(amount) {
  return `฿${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

// Safely escape user-entered text before rendering HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showNotification(message) {
  cartToastMessage.textContent = message;
  cartToast.show();
}

// Renders the product image centered with object-fit: cover,
// and falls back to the placeholder box if a custom product image is missing.
function renderPhotoBox(product, label = 'Photo Placeholder') {
  const pathText = product.image || 'images/new-product.svg';
  const safeName = escapeHtml(product.name);
  const safePath = escapeHtml(pathText);

  if (!product.image) {
    return `
      <div class="photo-placeholder" data-placeholder>
        <span class="placeholder-label">${label}</span>
        <span class="placeholder-path">${safePath}</span>
      </div>
    `;
  }

  return `
    <img src="${safePath}" alt="${safeName}" class="product-photo" loading="eager"
         onerror="this.replaceWith(createFallbackPlaceholder('${escapeHtml(label)}', '${safePath}'));">
  `;
}

function createFallbackPlaceholder(label, pathText) {
  const wrapper = document.createElement('div');
  wrapper.className = 'photo-placeholder';
  wrapper.innerHTML = `
    <span class="placeholder-label">${label}</span>
    <span class="placeholder-path">${pathText}</span>
  `;
  return wrapper;
}

// Keep sidebar category counts up to date when products are added
function updateCategoryCounts() {
  const categories = ['All', 'Electronics', 'Clothing', 'Food', 'Books'];
  categories.forEach((cat) => {
    const countEl = document.querySelector(`[data-count-for="${cat}"]`);
    if (!countEl) return;
    countEl.textContent =
      cat === 'All'
        ? products.length
        : products.filter((p) => p.type === cat).length;
  });
}

// =========================================
// 4. Render Featured Product Showcase
// =========================================
function renderFeatured() {
  const featured = products.find((p) => p.featured) || products[0];
  if (!featured) {
    featuredSection.classList.add('d-none');
    return;
  }

  featuredSection.classList.remove('d-none');
  featuredSection.innerHTML = `
    <div class="featured-media">
      ${renderPhotoBox(featured, 'Featured Photo')}
    </div>
    <div class="featured-body">
      <span class="small-caps text-terracotta">Featured · ${escapeHtml(featured.type)}</span>
      <h1 class="featured-title">${escapeHtml(featured.name)}</h1>
      <p class="text-muted-ink mb-4">
        ${escapeHtml(featured.note || 'Selected from our current boutique edit for enduring form and everyday utility.')}
      </p>
      <div class="d-flex flex-wrap align-items-center gap-4">
        <span class="featured-price">${formatPrice(featured.cost)}</span>
        <button type="button" class="btn btn-terracotta" data-add-id="${featured.id}">
          Add to Bag
        </button>
      </div>
    </div>
  `;
}

// =========================================
// 5. Filter, Sort & Render Mixed-Size Grid
// =========================================
function getFilteredProducts() {
  const query = searchQuery.trim().toLowerCase();

  let list = products.filter((product) => {
    const matchesType = activeFilter === 'All' || product.type === activeFilter;
    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.type.toLowerCase().includes(query);
    return matchesType && matchesSearch;
  });

  if (sortOrder === 'price-asc') {
    list = [...list].sort((a, b) => a.cost - b.cost);
  } else if (sortOrder === 'price-desc') {
    list = [...list].sort((a, b) => b.cost - a.cost);
  }

  return list;
}

function renderProducts() {
  updateCategoryCounts();

  const visibleProducts = getFilteredProducts();
  catalogTitle.textContent = activeFilter === 'All' ? 'All Pieces' : activeFilter;
  productCountText.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? 'item' : 'items'}`;

  if (visibleProducts.length === 0) {
    productGrid.innerHTML = '';
    emptyProductsState.classList.remove('d-none');
    return;
  }

  emptyProductsState.classList.add('d-none');

  productGrid.innerHTML = visibleProducts
    .map((product, index) => {
      // Preserve mixed magazine rhythm: explicit large cards, or every 3rd card when unfiltered
      const isLarge = product.size === 'large' || (product.size == null && index % 4 === 0);

      return `
        <article class="product-card ${isLarge ? 'is-large' : ''}">
          <div class="photo-wrap">
            ${renderPhotoBox(product, 'Photo · 3:4')}
            <button
              type="button"
              class="card-add-overlay"
              data-add-id="${product.id}"
            >
              Add to cart
            </button>
          </div>
          <div class="card-meta">
            <div class="card-title-row">
              <h3 class="card-name">${escapeHtml(product.name)}</h3>
              <span class="card-price">${formatPrice(product.cost)}</span>
            </div>
            <div class="card-category">${escapeHtml(product.type)}</div>
          </div>
        </article>
      `;
    })
    .join('');
}

// =========================================
// 6. Cart Actions & Drawer Render
// =========================================
function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ productId, quantity: 1 });
  }

  renderCart();
  showNotification(`Added "${product.name}" to your bag.`);
}

function updateCartQuantity(productId, delta) {
  const item = cart.find((entry) => entry.productId === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter((entry) => entry.productId !== productId);
  }

  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((entry) => entry.productId !== productId);
  renderCart();
}

function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCost = cart.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? sum + product.cost * item.quantity : sum;
  }, 0);

  navCartCount.textContent = totalItems;
  cartItemsLabel.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
  cartTotalEl.textContent = formatPrice(totalCost);

  if (cart.length === 0) {
    cartItemsList.innerHTML = `
      <div class="text-center py-5 text-muted-ink">
        <p class="small-caps mb-2">Empty Bag</p>
        <p class="font-serif h5 mb-1">Nothing selected yet.</p>
        <p class="small mb-0">Explore the catalog to add pieces to your bag.</p>
      </div>
    `;
    checkoutBtn.disabled = true;
    clearCartBtn.classList.add('d-none');
    return;
  }

  checkoutBtn.disabled = false;
  clearCartBtn.classList.remove('d-none');

  cartItemsList.innerHTML = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return '';

      const lineTotal = product.cost * item.quantity;

      return `
        <div class="cart-item">
          <div class="cart-item-thumb">
            ${
              product.image
                ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" class="product-photo"
                     onerror="this.parentElement.innerHTML='<span>Photo</span>';">`
                : '<span>Photo</span>'
            }
          </div>
          <div class="flex-grow-1 min-w-0">
            <div class="d-flex justify-content-between align-items-baseline gap-2">
              <div class="font-serif fw-semibold text-truncate">${escapeHtml(product.name)}</div>
              <div class="small fw-medium">${formatPrice(lineTotal)}</div>
            </div>
            <div class="small-caps text-terracotta mb-2">${escapeHtml(product.type)}</div>
            <div class="d-flex justify-content-between align-items-center">
              <div class="d-flex align-items-center gap-2">
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-id="${product.id}"
                  data-delta="-1"
                  aria-label="Decrease quantity of ${escapeHtml(product.name)}"
                >−</button>
                <span class="small fw-medium">${item.quantity}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-id="${product.id}"
                  data-delta="1"
                  aria-label="Increase quantity of ${escapeHtml(product.name)}"
                >+</button>
              </div>
              <button
                type="button"
                class="remove-btn"
                data-remove-id="${product.id}"
              >Remove</button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

// =========================================
// 7. Add Product Form Validation & Submit
// =========================================
function clearValidation() {
  [productNameInput, productTypeSelect, productCostInput].forEach((field) => {
    field.classList.remove('is-invalid');
  });
}

addProductForm.addEventListener('submit', (event) => {
  event.preventDefault();
  clearValidation();

  const name = productNameInput.value.trim();
  const type = productTypeSelect.value;
  const rawCost = productCostInput.value.trim();
  const cost = Number(rawCost);

  let isValid = true;

  if (!name) {
    productNameInput.classList.add('is-invalid');
    isValid = false;
  }

  if (!type) {
    productTypeSelect.classList.add('is-invalid');
    isValid = false;
  }

  if (rawCost === '') {
    productCostError.textContent = 'Please enter a product price.';
    productCostInput.classList.add('is-invalid');
    isValid = false;
  } else if (Number.isNaN(cost) || cost <= 0) {
    productCostError.textContent = 'Price must be a valid number greater than 0.';
    productCostInput.classList.add('is-invalid');
    isValid = false;
  }

  if (!isValid) return;

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';
  products.unshift({
    id: nextProductId++,
    name,
    type,
    cost: Number(cost.toFixed(2)),
    image: `images/${slug}.svg`,
    size: 'small'
  });

  if (activeFilter !== 'All' && activeFilter !== type) {
    activeFilter = 'All';
    updateActiveCategory('All');
  }

  renderProducts();
  addProductForm.reset();
  addProductModal.hide();
  showNotification(`Added "${name}" to the catalog.`);
});

[productNameInput, productTypeSelect, productCostInput].forEach((field) => {
  field.addEventListener('input', () => field.classList.remove('is-invalid'));
  field.addEventListener('change', () => field.classList.remove('is-invalid'));
});

addProductModalEl.addEventListener('hidden.bs.modal', clearValidation);

// =========================================
// 8. Event Listeners
// =========================================
function updateActiveCategory(type) {
  categoryFilters.querySelectorAll('.category-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.type === type);
  });
}

// Sidebar category buttons
categoryFilters.addEventListener('click', (event) => {
  const btn = event.target.closest('.category-item');
  if (!btn) return;
  activeFilter = btn.dataset.type;
  updateActiveCategory(activeFilter);
  renderProducts();
});

// Live search
searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  clearSearchBtn.classList.toggle('d-none', searchQuery.trim() === '');
  renderProducts();
});

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  searchQuery = '';
  clearSearchBtn.classList.add('d-none');
  searchInput.focus();
  renderProducts();
});

// Sort dropdown
sortSelect.addEventListener('change', () => {
  sortOrder = sortSelect.value;
  renderProducts();
});

// Reset filters
resetFiltersBtn.addEventListener('click', () => {
  activeFilter = 'All';
  searchQuery = '';
  sortOrder = 'default';
  searchInput.value = '';
  sortSelect.value = 'default';
  clearSearchBtn.classList.add('d-none');
  updateActiveCategory('All');
  renderProducts();
});

// Delegated "Add to cart" clicks from both featured showcase & product grid
document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-add-id]');
  if (!btn) return;
  addToCart(Number(btn.dataset.addId));
});

// Cart drawer quantity & remove controls
cartItemsList.addEventListener('click', (event) => {
  const qtyBtn = event.target.closest('[data-qty-id]');
  if (qtyBtn) {
    updateCartQuantity(Number(qtyBtn.dataset.qtyId), Number(qtyBtn.dataset.delta));
    return;
  }

  const removeBtn = event.target.closest('[data-remove-id]');
  if (removeBtn) {
    removeFromCart(Number(removeBtn.dataset.removeId));
  }
});

// Clear bag & demo checkout
clearCartBtn.addEventListener('click', () => {
  cart = [];
  renderCart();
  showNotification('Your bag has been cleared.');
});

checkoutBtn.addEventListener('click', () => {
  const totalText = cartTotalEl.textContent;
  cart = [];
  renderCart();
  showNotification(`Order placed — Total ${totalText}`);
});

// =========================================
// 9. Initial Render
// =========================================
renderFeatured();
renderProducts();
renderCart();
