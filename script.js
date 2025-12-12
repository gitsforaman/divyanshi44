// Menu Data
const MENU = [
  { id: 'm1', title: 'Margherita Pizza', desc: 'Fresh mozzarella, tomato, basil on thin crust', price: 329, tag: 'veg', img: 'https://tse1.mm.bing.net/th/id/OIP.diib6W3XLdZcf2MmOZkq9gHaLE?rs=1&pid=ImgDetMain&o=7&rm=3' },
  { id: 'm2', title: 'Paneer Butter Masala', desc: 'Creamy tomato gravy with soft paneer cubes', price: 379, tag: 'veg', img: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800' },
  { id: 'm3', title: 'Butter Chicken', desc: 'Silky butter sauce, tender chicken pieces', price: 449, tag: 'nonveg', img: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800' },
  { id: 'm4', title: 'Peri Peri Burger', desc: 'Spicy grilled patty with fresh veggies & fries', price: 259, tag: 'veg', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800' },
  { id: 'm5', title: 'Chicken Biryani', desc: 'Hyderabadi style with raita and boiled egg', price: 479, tag: 'nonveg', img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800' },
  { id: 'm6', title: 'Cold Brew Coffee', desc: 'Slow-brewed 12 hours, ice cold perfection', price: 199, tag: 'beverage', img: 'https://images.unsplash.com/photo-1517959053-f6e9387a0e16?w=800' },
  { id: 'm7', title: 'Tandoori Platter', desc: 'Assorted kebabs with mint chutney', price: 549, tag: 'nonveg', img: 'https://images.unsplash.com/photo-1585937421612-70ca003675ed?w=800' },
  { id: 'm8', title: 'Chocolate Lava Cake', desc: 'Warm chocolate cake with molten center', price: 229, tag: 'veg', img: 'https://images.unsplash.com/photo-1624353365286-3f8d62dadadf?w=800' },
];

// DOM Elements
const els = {
  categories: document.getElementById('categories'),
  cards: document.getElementById('cards'),
  search: document.getElementById('search'),
  filter: document.getElementById('filter'),
  cartCount: document.getElementById('cartCount'),
  cartItems: document.getElementById('cartItems'),
  totalPrice: document.getElementById('totalPrice'),
  modal: document.getElementById('modalRoot'),
  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toastMessage'),
  checkoutForm: document.getElementById('checkoutForm'),
  closeModal: document.getElementById('closeModal'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  clearCart: document.getElementById('clearCart'),
  openCart: document.getElementById('openCart')
};

// State
let cart = JSON.parse(localStorage.getItem('foodfast_dark_cart') || '{}');
let activeCategory = 'all';

// Utility Functions
function formatINR(n) { 
  return '₹' + n.toLocaleString('en-IN'); 
}

function saveCart() { 
  localStorage.setItem('foodfast_dark_cart', JSON.stringify(cart)); 
}

function showToast(message, type = 'success') {
  els.toastMessage.textContent = message;
  els.toast.className = `toast ${type}`;
  els.toast.classList.add('show');
  
  // Update icon based on type
  const icon = els.toast.querySelector('.toast-icon');
  if (type === 'success') {
    icon.className = 'fas fa-check-circle toast-icon';
  } else {
    icon.className = 'fas fa-exclamation-circle toast-icon';
  }
  
  setTimeout(() => {
    els.toast.classList.remove('show');
  }, 3000);
}

// Cart Functions
function updateCart() {
  const items = Object.values(cart);
  els.cartCount.textContent = items.reduce((a, i) => a + i.qty, 0) || 0;

  if (items.length === 0) {
    els.cartItems.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-basket"></i>
        Your cart feels lonely<br>
        <small>Add some delicious food!</small>
      </div>
    `;
    els.totalPrice.textContent = '₹0';
    return;
  }

  let total = 0;
  els.cartItems.innerHTML = '';
  items.forEach(item => {
    total += item.price * item.qty;
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div style="flex:1">
        <div class="ci-title">${item.title}</div>
        <div style="color:var(--text-muted);margin:8px 0;font-size:14px;font-weight:300">${item.desc}</div>
        <div style="color:var(--primary);font-weight:800;font-size:16px">${formatINR(item.price)} × ${item.qty} = ${formatINR(item.price * item.qty)}</div>
      </div>
      <div style="text-align:right">
        <div class="qty">
          <button data-id="${item.id}" class="decrease"><i class="fas fa-minus"></i></button>
          <span style="font-weight:700;min-width:30px;text-align:center">${item.qty}</span>
          <button data-id="${item.id}" class="increase"><i class="fas fa-plus"></i></button>
        </div>
        <div style="color:var(--danger);margin-top:12px;cursor:pointer;font-size:14px;font-weight:600;transition:all 0.3s" 
             data-id="${item.id}" class="remove-item">
          <i class="fas fa-trash-alt"></i> Remove
        </div>
      </div>
    `;
    els.cartItems.appendChild(el);
  });

  els.totalPrice.textContent = formatINR(total);
  attachCartEventListeners();
}

function attachCartEventListeners() {
  // Increase quantity
  document.querySelectorAll('.increase').forEach(button => {
    button.onclick = () => { 
      cart[button.dataset.id].qty++; 
      updateCart(); 
      saveCart(); 
      showToast(`Added one more ${cart[button.dataset.id].title}`);
    };
  });
  
  // Decrease quantity
  document.querySelectorAll('.decrease').forEach(button => {
    button.onclick = () => { 
      if (cart[button.dataset.id].qty === 1) {
        showToast(`Removed ${cart[button.dataset.id].title} from cart`, 'error');
        delete cart[button.dataset.id]; 
      } else {
        cart[button.dataset.id].qty--; 
      }
      updateCart(); 
      saveCart(); 
    };
  });
  
  // Remove item
  document.querySelectorAll('.remove-item').forEach(button => {
    button.onclick = () => { 
      showToast(`Removed ${cart[button.dataset.id].title} from cart`, 'error');
      delete cart[button.dataset.id]; 
      updateCart(); 
      saveCart(); 
    };
  });
}

function addToCart(item) {
  cart[item.id] ? cart[item.id].qty++ : cart[item.id] = {...item, qty: 1};
  updateCart();
  saveCart();
  showToast(`${item.title} added to cart!`);
  
  // Animate cart button
  els.openCart.animate([
    {transform: 'scale(1)'},
    {transform: 'scale(1.2)'},
    {transform: 'scale(1)'}
  ], {duration: 300});
}

// Render Functions
function renderCategories() {
  const tags = ['all', ...new Set(MENU.map(i => i.tag))];
  els.categories.innerHTML = tags.map(tag => `
    <button class="cat ${tag === activeCategory ? 'active' : ''}" 
            data-category="${tag}">
      ${tag === 'all' ? '<i class="fas fa-fire"></i> All' : 
        tag === 'veg' ? '<i class="fas fa-leaf"></i> Vegetarian' : 
        tag === 'nonveg' ? '<i class="fas fa-drumstick-bite"></i> Non-Veg' : 
        '<i class="fas fa-wine-glass-alt"></i> Drinks'}
    </button>
  `).join('');
  
  // Attach event listeners to category buttons
  document.querySelectorAll('.cat').forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderCards();
    });
  });
}

function renderCards() {
  const searchQuery = els.search.value.toLowerCase();
  const filterValue = els.filter.value;
  
  let filteredMenu = MENU.filter(item => {
    // Filter by active category
    if (activeCategory !== 'all' && item.tag !== activeCategory) return false;
    
    // Filter by select filter
    if (filterValue !== 'all' && item.tag !== filterValue) return false;
    
    // Filter by search query
    if (searchQuery && 
        !item.title.toLowerCase().includes(searchQuery) && 
        !item.desc.toLowerCase().includes(searchQuery)) return false;
    
    return true;
  });

  if (filteredMenu.length === 0) {
    els.cards.innerHTML = `
      <div class="no-results">
        <i class="fas fa-search" style="font-size:48px;margin-bottom:20px;opacity:0.5"></i>
        <div style="font-size:20px;font-weight:600;margin-bottom:10px">Nothing found</div>
        <div style="font-weight:300">Try searching for something else</div>
      </div>
    `;
    return;
  }

  els.cards.innerHTML = filteredMenu.map(item => `
    <div class="card">
      <div class="thumb" style="background-image:url(${item.img})">
        <div class="tag ${item.tag}">${item.tag.toUpperCase()}</div>
      </div>
      <div class="card-body">
        <div class="food-title">${item.title}</div>
        <div class="food-desc">${item.desc}</div>
        <div class="food-meta">
          <div class="price">${formatINR(item.price)}</div>
          <button class="add-btn" data-id="${item.id}">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Attach event listeners to add buttons
  document.querySelectorAll('.add-btn').forEach(button => {
    button.addEventListener('click', () => {
      const item = MENU.find(x => x.id === button.dataset.id);
      addToCart(item);
    });
  });

  // Add entrance animation to cards
  setTimeout(() => {
    document.querySelectorAll('.card').forEach((card, index) => {
      card.style.animationDelay = `${index * 0.1}s`;
    });
  }, 100);
}

// Event Listeners
function setupEventListeners() {
  // Search input
  els.search.addEventListener('input', renderCards);
  
  // Filter select
  els.filter.addEventListener('change', renderCards);
  
  // Clear cart button
  els.clearCart.addEventListener('click', () => {
    if (Object.keys(cart).length && confirm('Clear your entire cart?')) {
      cart = {};
      updateCart();
      saveCart();
      showToast('Cart cleared', 'error');
    }
  });
  
  // Checkout button
  els.checkoutBtn.addEventListener('click', () => {
    if (Object.keys(cart).length) {
      els.modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      showToast('Your cart is empty!', 'error');
    }
  });
  
  // Close modal button
  els.closeModal.addEventListener('click', () => {
    els.modal.classList.remove('active');
    document.body.style.overflow = 'auto';
  });
  
  // Close modal when clicking outside
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) {
      els.modal.classList.remove('active');
      document.body.style.overflow = 'auto';
    }
  });
  
  // Checkout form submission
  els.checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  
  // Keyboard shortcuts
  document.addEventListener('keydown', handleKeyboardShortcuts);
}

// Checkout Handler
function handleCheckoutSubmit(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  
  const orderData = {
    items: Object.values(cart),
    total: Object.values(cart).reduce((sum, item) => sum + (item.price * item.qty), 0),
    name: formData.get('name'),
    phone: formData.get('phone'),
    address: formData.get('address'),
    timestamp: new Date().toISOString()
  };
  
  // Show loading state
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
  submitBtn.disabled = true;
  
  // Simulate order processing
  setTimeout(() => {
    // Reset form and cart
    e.target.reset();
    cart = {};
    updateCart();
    saveCart();
    
    // Close modal
    els.modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // Reset button
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
    
    // Show success message
    showToast(`Order placed successfully! Total: ${formatINR(orderData.total)}`);
    
    // Log order to console (for demo purposes)
    console.log('🎉 Order Details:', orderData);
    console.log('📦 Order Summary:');
    orderData.items.forEach(item => {
      console.log(`   ${item.qty}x ${item.title} - ${formatINR(item.price * item.qty)}`);
    });
    console.log(`💰 Total: ${formatINR(orderData.total)}`);
    
  }, 2000);
}

// Keyboard Shortcuts
function handleKeyboardShortcuts(e) {
  // Close modal with Escape key
  if (e.key === 'Escape' && els.modal.classList.contains('active')) {
    els.modal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
  
  // Focus search with / key (when not in input/textarea)
  if (e.key === '/' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
    e.preventDefault();
    els.search.focus();
  }
}

// Initialize Application
function init() {
  renderCategories();
  renderCards();
  updateCart();
  setupEventListeners();
  
  console.log('🍕 FoodFast Midnight Edition loaded successfully!');
  console.log('📝 Available keyboard shortcuts:');
  console.log('   / - Focus search box');
  console.log('   ESC - Close modal');
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);