/* =========================================================
   TIMECRAFT — Interactive Storefront & Cart Logic (Vanilla JS)
   ========================================================= */

"use strict";

/* ---------------------------------------------------------
   1. WATCH CATALOG DATA (6 Featured Timepieces)
   --------------------------------------------------------- */
const WATCHES = [
  {
    id: "sovereign-gold-chrono",
    name: "Sovereign Gold Chronograph",
    category: "Luxury Watches",
    price: 185000,
    rating: 4.9,
    reviews: 128,
    image: "images/watch-luxury-1.svg",
    description:
      "Sculpted in 18k gold-toned brushed steel with a deep sunburst obsidian dial, three precision chronograph subdials, and hand-stitched Italian alligator leather.",
    specs: {
      Movement: "Calibre TC-09 Automatic",
      "Case Size": "41 mm",
      Crystal: "Domed Sapphire",
      Water: "50 Meters (5 ATM)",
      Strap: "Black Alligator Leather",
      Power: "68-Hour Reserve"
    }
  },
  {
    id: "obsidian-tourbillon",
    name: "Obsidian Tourbillon Atelier",
    category: "Luxury Watches",
    price: 245000,
    rating: 5.0,
    reviews: 84,
    image: "images/watch-luxury-2.svg",
    description:
      "An architectural open-worked skeleton masterpiece framed in matte ceramic and warm rose gold, showcasing exposed bridges and an oscillating 6 o'clock balance cage.",
    specs: {
      Movement: "Hand-Wound Skeleton",
      "Case Size": "42 mm",
      Crystal: "Dual Anti-Reflective Sapphire",
      Water: "50 Meters (5 ATM)",
      Strap: "Matte Alligator Leather",
      Power: "72-Hour Reserve"
    }
  },
  {
    id: "apex-titanium-diver",
    name: "Apex Titanium Diver 300M",
    category: "Sports Watches",
    price: 112000,
    rating: 4.8,
    reviews: 164,
    image: "images/watch-sports-1.svg",
    description:
      "Engineered from featherweight Grade-5 titanium with a unidirectional ceramic bezel, luminous indices, and a screw-down gold crown built for deep exploration.",
    specs: {
      Movement: "High-Beat Automatic",
      "Case Size": "43 mm",
      Crystal: "Flat Sapphire",
      Water: "300 Meters (30 ATM)",
      Strap: "Integrated Titanium Bracelet",
      Power: "60-Hour Reserve"
    }
  },
  {
    id: "velocity-gt-tachymeter",
    name: "Velocity GT Tachymeter",
    category: "Sports Watches",
    price: 94500,
    rating: 4.7,
    reviews: 112,
    image: "images/watch-sports-2.svg",
    description:
      "Inspired by endurance motorsport, combining a black PVD tachymeter bezel, tri-compax racing counters, and a breathable perforated rally leather strap.",
    specs: {
      Movement: "Mecha-Quartz Chronograph",
      "Case Size": "42 mm",
      Crystal: "Sapphire Coating",
      Water: "100 Meters (10 ATM)",
      Strap: "Perforated Rally Leather",
      Power: "Chrono 1/5th Sec"
    }
  },
  {
    id: "heritage-ivory-dress",
    name: "Heritage Ivory Dress 38mm",
    category: "Classic Watches",
    price: 78000,
    rating: 4.9,
    reviews: 143,
    image: "images/watch-classic-1.svg",
    description:
      "Ultra-slim proportions meet timeless restraint. Features a warm ivory enamel dial, small-seconds subdial at 6 o'clock, and a supple espresso calfskin strap.",
    specs: {
      Movement: "Ultra-Thin Manual Wind",
      "Case Size": "38 mm",
      Crystal: "Sapphire Crystal",
      Water: "30 Meters (3 ATM)",
      Strap: "Espresso Calfskin",
      Power: "52-Hour Reserve"
    }
  },
  {
    id: "noir-milanese-auto",
    name: "Noir Milanese Automatic",
    category: "Classic Watches",
    price: 64500,
    rating: 4.8,
    reviews: 97,
    image: "images/watch-classic-2.svg",
    description:
      "Clean everyday sophistication in brushed 316L stainless steel, accented by a crisp midnight dial, framed date aperture, and woven Milanese mesh bracelet.",
    specs: {
      Movement: "Japanese-Regulated Auto",
      "Case Size": "40 mm",
      Crystal: "Sapphire Crystal",
      Water: "50 Meters (5 ATM)",
      Strap: "Milanese Steel Mesh",
      Power: "48-Hour Reserve"
    }
  }
];

const CART_STORAGE_KEY = "timecraft_cart_v1";

/* ---------------------------------------------------------
   2. STATE & HELPERS
   --------------------------------------------------------- */
let activeCategory = "All";
let cart = loadCartFromStorage();
let activeModalWatchId = null;
let toastTimer = null;

/**
 * Format numbers in Indian Rupee style (e.g., ₹1,85,000)
 */
function formatINR(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

/**
 * Render star glyphs from a numeric rating (e.g., 4.9 -> ★★★★★)
 */
function renderStars(rating) {
  const fullStars = Math.round(rating);
  return "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
}

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    // Ignore storage quota errors gracefully
  }
}

function showToast(message) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;

  toastEl.textContent = message;
  toastEl.hidden = false;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2800);
}

/* ---------------------------------------------------------
   3. DOM ELEMENTS
   --------------------------------------------------------- */
const productsGrid = document.getElementById("products-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const categoryCards = document.querySelectorAll("[data-category-select]");

const cartCountBadge = document.getElementById("cart-count");
const drawerItemCount = document.getElementById("drawer-item-count");
const cartItemsContainer = document.getElementById("cart-items");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartTotalEl = document.getElementById("cart-total");
const cartFooter = document.getElementById("cart-footer");

const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const openCartBtn = document.getElementById("open-cart-btn");
const closeCartBtn = document.getElementById("close-cart-btn");
const clearCartBtn = document.getElementById("clear-cart-btn");
const checkoutBtn = document.getElementById("checkout-btn");

const productModal = document.getElementById("product-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalWatchImage = document.getElementById("modal-watch-image");
const modalWatchCategory = document.getElementById("modal-watch-category");
const modalWatchName = document.getElementById("modal-watch-name");
const modalWatchPrice = document.getElementById("modal-watch-price");
const modalWatchRating = document.getElementById("modal-watch-rating");
const modalWatchDescription = document.getElementById("modal-watch-description");
const modalWatchSpecs = document.getElementById("modal-watch-specs");
const modalAddCartBtn = document.getElementById("modal-add-cart-btn");

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mainNav = document.getElementById("main-nav");
const navLinks = document.querySelectorAll(".nav-link");

const contactForm = document.getElementById("contact-form");
const contactFeedback = document.getElementById("contact-feedback");

/* ---------------------------------------------------------
   4. RENDER WATCH PRODUCTS
   --------------------------------------------------------- */
function renderWatches(category = "All") {
  activeCategory = category;

  // Update active filter tab state
  filterButtons.forEach((btn) => {
    const isSelected = btn.dataset.filter === category;
    btn.classList.toggle("active", isSelected);
    btn.setAttribute("aria-selected", String(isSelected));
  });

  const filteredWatches =
    category === "All"
      ? WATCHES
      : WATCHES.filter((watch) => watch.category === category);

  productsGrid.innerHTML = filteredWatches
    .map(
      (watch) => `
      <article class="product-card" data-watch-id="${watch.id}">
        <div class="product-media">
          <img src="${watch.image}" alt="${watch.name}" loading="lazy" />
          <span class="product-category-pill">${watch.category}</span>
        </div>

        <div class="product-content">
          <div class="product-rating" aria-label="Rated ${watch.rating} out of 5">
            <span class="rating-stars" aria-hidden="true">${renderStars(watch.rating)}</span>
            <span>${watch.rating.toFixed(1)} (${watch.reviews})</span>
          </div>

          <h3 class="product-title">${watch.name}</h3>
          <p class="product-price">${formatINR(watch.price)}</p>

          <div class="product-actions">
            <button
              type="button"
              class="btn btn-gold btn-card"
              data-add-cart="${watch.id}"
            >
              Add to Cart
            </button>
            <button
              type="button"
              class="btn btn-outline-light btn-card"
              data-view-details="${watch.id}"
            >
              View Details
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

/* ---------------------------------------------------------
   5. SHOPPING CART OPERATIONS
   --------------------------------------------------------- */
function addToCart(watchId) {
  const watch = WATCHES.find((item) => item.id === watchId);
  if (!watch) return;

  const existingItem = cart.find((item) => item.id === watchId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: watchId, quantity: 1 });
  }

  saveCartToStorage();
  renderCart();
  showToast(`${watch.name} added to your cart.`);
}

function updateItemQuantity(watchId, delta) {
  const item = cart.find((entry) => entry.id === watchId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter((entry) => entry.id !== watchId);
  }

  saveCartToStorage();
  renderCart();
}

function removeFromCart(watchId) {
  const watch = WATCHES.find((item) => item.id === watchId);
  cart = cart.filter((entry) => entry.id !== watchId);
  saveCartToStorage();
  renderCart();

  if (watch) {
    showToast(`Removed ${watch.name} from cart.`);
  }
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveCartToStorage();
  renderCart();
  showToast("Your cart has been cleared.");
}

function renderCart() {
  // Remove any invalid entries if catalog changes
  cart = cart.filter((entry) => WATCHES.some((watch) => watch.id === entry.id));

  const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  cartCountBadge.textContent = String(totalItems);
  drawerItemCount.textContent = String(totalItems);

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <p>Your TIMECRAFT cart is currently empty.</p>
        <a href="#collections" class="btn btn-gold" id="empty-browse-btn">Browse Watches</a>
      </div>
    `;
    cartFooter.style.display = "none";

    const emptyBrowseBtn = document.getElementById("empty-browse-btn");
    if (emptyBrowseBtn) {
      emptyBrowseBtn.addEventListener("click", closeCartDrawer);
    }
    return;
  }

  cartFooter.style.display = "block";

  let totalPrice = 0;

  cartItemsContainer.innerHTML = cart
    .map((entry) => {
      const watch = WATCHES.find((w) => w.id === entry.id);
      const lineTotal = watch.price * entry.quantity;
      totalPrice += lineTotal;

      return `
        <div class="cart-item">
          <img src="${watch.image}" alt="${watch.name}" class="cart-item-img" />
          <div class="cart-item-details">
            <div class="cart-item-top">
              <h3 class="cart-item-name">${watch.name}</h3>
              <button
                type="button"
                class="cart-remove-btn"
                data-remove-cart="${watch.id}"
                aria-label="Remove ${watch.name}"
              >
                Remove
              </button>
            </div>

            <span class="cart-item-price">${formatINR(watch.price)} each</span>

            <div class="cart-item-bottom">
              <div class="qty-controls" aria-label="Quantity for ${watch.name}">
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-delta="-1"
                  data-watch-id="${watch.id}"
                  aria-label="Decrease quantity"
                >
                  &minus;
                </button>
                <span class="qty-value">${entry.quantity}</span>
                <button
                  type="button"
                  class="qty-btn"
                  data-qty-delta="1"
                  data-watch-id="${watch.id}"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <span class="cart-item-subtotal">${formatINR(lineTotal)}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const formattedTotal = formatINR(totalPrice);
  cartSubtotalEl.textContent = formattedTotal;
  cartTotalEl.textContent = formattedTotal;
}

/* ---------------------------------------------------------
   6. DRAWER & MODAL CONTROLS
   --------------------------------------------------------- */
function openCartDrawer() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBackdrop.hidden = false;
  openCartBtn.setAttribute("aria-expanded", "true");
  document.body.classList.add("no-scroll");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBackdrop.hidden = true;
  openCartBtn.setAttribute("aria-expanded", "false");
  if (productModal.hidden) {
    document.body.classList.remove("no-scroll");
  }
}

function openProductModal(watchId) {
  const watch = WATCHES.find((item) => item.id === watchId);
  if (!watch) return;

  activeModalWatchId = watch.id;
  modalWatchImage.src = watch.image;
  modalWatchImage.alt = watch.name;
  modalWatchCategory.textContent = watch.category;
  modalWatchName.textContent = watch.name;
  modalWatchPrice.textContent = formatINR(watch.price);
  modalWatchRating.textContent = `${renderStars(watch.rating)} ${watch.rating.toFixed(1)} (${watch.reviews} reviews)`;
  modalWatchDescription.textContent = watch.description;

  modalWatchSpecs.innerHTML = Object.entries(watch.specs)
    .map(
      ([label, value]) => `
      <div class="spec-item">
        <dt>${label}</dt>
        <dd>${value}</dd>
      </div>
    `
    )
    .join("");

  productModal.hidden = false;
  document.body.classList.add("no-scroll");
  closeModalBtn.focus();
}

function closeProductModal() {
  productModal.hidden = true;
  activeModalWatchId = null;
  if (!cartDrawer.classList.contains("is-open")) {
    document.body.classList.remove("no-scroll");
  }
}

/* ---------------------------------------------------------
   7. EVENT LISTENERS
   --------------------------------------------------------- */
// Product Grid Actions (Add to Cart & View Details)
productsGrid.addEventListener("click", (event) => {
  const addBtn = event.target.closest("[data-add-cart]");
  if (addBtn) {
    addToCart(addBtn.dataset.addCart);
    return;
  }

  const detailsBtn = event.target.closest("[data-view-details]");
  if (detailsBtn) {
    openProductModal(detailsBtn.dataset.viewDetails);
  }
});

// Category Filter Tabs
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    renderWatches(button.dataset.filter);
  });
});

// Category Showcase Cards -> Filter & Smooth Scroll
categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    const selectedCategory = card.dataset.categorySelect;
    renderWatches(selectedCategory);
    document.getElementById("collections").scrollIntoView({ behavior: "smooth" });
  });
});

// Cart Drawer Controls
openCartBtn.addEventListener("click", openCartDrawer);
closeCartBtn.addEventListener("click", closeCartDrawer);
cartBackdrop.addEventListener("click", closeCartDrawer);
clearCartBtn.addEventListener("click", clearCart);

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return;
  const totalAmount = cartTotalEl.textContent;
  cart = [];
  saveCartToStorage();
  renderCart();
  closeCartDrawer();
  showToast(`Order reserved (${totalAmount}). Our concierge will contact you shortly!`);
});

// Cart Item Quantity & Remove Actions
cartItemsContainer.addEventListener("click", (event) => {
  const qtyBtn = event.target.closest("[data-qty-delta]");
  if (qtyBtn) {
    const watchId = qtyBtn.dataset.watchId;
    const delta = Number(qtyBtn.dataset.qtyDelta);
    updateItemQuantity(watchId, delta);
    return;
  }

  const removeBtn = event.target.closest("[data-remove-cart]");
  if (removeBtn) {
    removeFromCart(removeBtn.dataset.removeCart);
  }
});

// Modal Controls
closeModalBtn.addEventListener("click", closeProductModal);
productModal.addEventListener("click", (event) => {
  if (event.target === productModal) {
    closeProductModal();
  }
});

modalAddCartBtn.addEventListener("click", () => {
  if (!activeModalWatchId) return;
  addToCart(activeModalWatchId);
  closeProductModal();
  openCartDrawer();
});

// Escape Key closes Modal or Cart Drawer
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!productModal.hidden) {
    closeProductModal();
  } else if (cartDrawer.classList.contains("is-open")) {
    closeCartDrawer();
  }
});

// Mobile Navigation Toggle
mobileMenuBtn.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");
  mobileMenuBtn.classList.toggle("is-open", isOpen);
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    // Highlight clicked nav item
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");

    // Close mobile menu after clicking a link
    mainNav.classList.remove("is-open");
    mobileMenuBtn.classList.remove("is-open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  });
});

// Contact Form Submission & Validation
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("contact-name").value.trim();
  const email = document.getElementById("contact-email").value.trim();
  const message = document.getElementById("contact-message").value.trim();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || !email || !message) {
    contactFeedback.textContent = "Please complete all fields before submitting.";
    contactFeedback.className = "form-feedback is-error";
    return;
  }

  if (!emailPattern.test(email)) {
    contactFeedback.textContent = "Please enter a valid email address.";
    contactFeedback.className = "form-feedback is-error";
    return;
  }

  contactFeedback.textContent = `Thank you, ${name}. Your inquiry has been received by our TIMECRAFT concierge.`;
  contactFeedback.className = "form-feedback is-success";
  contactForm.reset();
  showToast("Message sent to TIMECRAFT Concierge.");
});

/* ---------------------------------------------------------
   8. INITIALIZE PAGE
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  renderWatches("All");
  renderCart();
});
