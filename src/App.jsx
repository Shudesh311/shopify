import { useEffect, useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  CreditCard,
  Gift,
  Headphones,
  Minus,
  PlayCircle,
  Plus,
  Search,
  ShoppingCart,
  Star,
  Trash2,
  UserRound,
  X,
  Zap
} from "lucide-react";

const heroImage = "/assets/pocket-f1.jpeg";
const videoOne = "/assets/pocket-demo-1.mp4";
const videoTwo = "/assets/pocket-demo-2.mp4";

const products = [
  {
    id: "pocket-f1-drift",
    name: "Pocket F1 Open-Wheel Drift",
    description: "Low-profile formula body with bright LED headlights and smooth indoor drift control.",
    price: 1799,
    compareAt: 2249,
    badge: "20% off",
    rating: "4.9",
    tint: "tint-red"
  },
  {
    id: "turbo-mini-rally-x",
    name: "Turbo Mini Rally X",
    description: "Fast-grip mini racer tuned for tiles, marble floors, and compact obstacle tracks.",
    price: 1599,
    compareAt: 1999,
    badge: "New",
    rating: "4.8",
    tint: "tint-blue"
  },
  {
    id: "drift-pro-night-runner",
    name: "Drift Pro Night Runner",
    description: "LED-lit drift car with balanced steering for figure-eights, corners, and stunt runs.",
    price: 1949,
    compareAt: 2499,
    badge: "Hot",
    rating: "4.7",
    tint: "tint-green"
  },
  {
    id: "pocket-monster-climb",
    name: "Pocket Monster Climb 4x4",
    description: "Compact climbing RC with chunky tires for sofa tracks, mats, and playful terrain.",
    price: 2149,
    compareAt: 2529,
    badge: "15% off",
    rating: "4.9",
    tint: "tint-orange"
  },
  {
    id: "speed-rookie-kit",
    name: "Speed Rookie Starter Kit",
    description: "Beginner-friendly RC set with controller, USB charging, practice cones, and quick guide.",
    price: 1399,
    compareAt: 1799,
    badge: "Gift pick",
    rating: "4.6",
    tint: "tint-purple"
  }
];

const bundles = [
  { minQty: 2, title: "Buy 2 cars", label: "Starter Duo", text: "Save 12% and get extra cones free.", price: "From Rs. 2,999", cta: "Choose duo" },
  { minQty: 3, title: "Buy 3 cars", label: "Family Race Pack", text: "Save 18% with free shipping and priority dispatch.", price: "From Rs. 4,299", cta: "Build bundle", featured: true },
  { minQty: 5, title: "Buy 5 cars", label: "Track Party", text: "Save 25% for events, parties, and hobby groups.", price: "From Rs. 6,499", cta: "Get offer" }
];

const faqs = [
  ["Do you offer Cash on Delivery?", "Yes. COD is available on eligible Indian pin codes, along with UPI, cards, and netbanking."],
  ["What comes in the box?", "Each kit includes an RC car, remote controller, USB charging cable, quick-start guide, and packaging."],
  ["Are these suitable for kids?", "They are best for ages 6+ with adult supervision. Hobby enthusiasts also enjoy them for desk racing and drifting."],
  ["How fast is delivery?", "Most orders ship within 24 to 48 hours. Delivery timelines depend on your city and courier coverage."]
];

const emptyCustomer = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  pincode: ""
};

function formatMoney(amount) {
  return `Rs. ${amount.toLocaleString("en-IN")}`;
}

function readStoredCart() {
  try {
    return JSON.parse(localStorage.getItem("pocketRcCart")) || [];
  } catch {
    return [];
  }
}

function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [cart, setCart] = useState(readStoredCart);
  const [toast, setToast] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [addedProduct, setAddedProduct] = useState("");
  const [customer, setCustomer] = useState(emptyCustomer);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [order, setOrder] = useState(null);

  useEffect(() => {
    localStorage.setItem("pocketRcCart", JSON.stringify(cart));
  }, [cart]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return products;

    return products.filter((product) =>
      `${product.name} ${product.description} ${product.badge}`.toLowerCase().includes(normalizedQuery)
    );
  }, [query]);

  const totals = useMemo(() => calculateTotals(cart), [cart]);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function showToast(message) {
    setToast(message);
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToast(""), 2400);
  }

  function addToCart(product, quantity = 1) {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) {
        return items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...items, { ...product, quantity }];
    });
    setAddedProduct(product.name);
    setCartOpen(true);
    showToast(`${product.name} added to cart.`);
    window.setTimeout(() => setAddedProduct(""), 1300);
  }

  function updateQuantity(id, nextQuantity) {
    if (nextQuantity < 1) {
      removeFromCart(id);
      return;
    }
    setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: nextQuantity } : item));
  }

  function removeFromCart(id) {
    setCart((items) => items.filter((item) => item.id !== id));
  }

  function addBundle(minQty) {
    products.slice(0, minQty).forEach((product) => addToCart(product, 1));
    showToast(`${minQty}-car bundle added with automatic savings.`);
  }

  function submitOrder(event) {
    event.preventDefault();
    if (!cart.length) {
      showToast("Your cart is empty.");
      return;
    }

    const missingField = Object.entries(customer).find(([, value]) => !value.trim());
    if (missingField) {
      showToast("Please complete all checkout details.");
      return;
    }

    const nextOrder = {
      id: `PRC${Date.now().toString().slice(-6)}`,
      customer,
      paymentMethod,
      items: cart,
      totals,
      placedAt: new Date().toLocaleString()
    };

    setOrder(nextOrder);
    localStorage.setItem("pocketRcLastOrder", JSON.stringify(nextOrder));
    setCart([]);
    setCartOpen(false);
    setCheckoutOpen(false);
    showToast("Order placed successfully.");
  }

  return (
    <>
      <div className="announcement" role="banner">
        <span>Launch offer: Flat 20% off Pocket F1 kits</span>
        <span>Free shipping above Rs. 1,999</span>
        <span>COD available across India</span>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Pocket RC Cars home">
          <span className="brand-mark">PRC</span>
          <span>
            <strong>Pocket RC Cars</strong>
            <small>Mini speed. Big thrill.</small>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#products">Shop</a>
          <a href="#bundles">Bundles</a>
          <a href="#video">Videos</a>
          <a href="#reviews">Reviews</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="header-actions">
          <button className="icon-button" type="button" aria-label="Open search" onClick={() => setSearchOpen((open) => !open)}>
            <Search size={19} />
          </button>
          <button className="icon-button account-button" type="button" aria-label="Account" onClick={() => setAccountOpen(true)}>
            <UserRound size={19} />
          </button>
          <button className="cart-button" type="button" aria-label="Shopping cart" onClick={() => setCartOpen(true)}>
            <ShoppingCart size={18} />
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section className={`search-panel ${searchOpen ? "is-open" : ""}`} aria-label="Product search">
          <label htmlFor="store-search">Search RC cars</label>
          <div>
            <input
              id="store-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search F1, drift, monster, bundle..."
            />
            <button type="button" className="btn btn-dark" onClick={() => showToast(`${filteredProducts.length} product found`)}>
              Search
            </button>
          </div>
        </section>

        <section className="hero">
          <picture className="hero-media">
            <img src={heroImage} alt="Pocket F1 RC drift car in a racing garage" fetchPriority="high" />
          </picture>
          <div className="hero-overlay">
            <div className="hero-copy">
              <span className="eyebrow">Pocket-sized racing machines</span>
              <h1>Pocket F1</h1>
              <p>Premium mini RC cars built for indoor drifting, gifting, racing nights, and hobby-grade fun at home.</p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#products">Shop best sellers</a>
                <button className="btn btn-glass" type="button" onClick={() => addToCart(products[0])}>Buy Pocket F1</button>
              </div>
              <div className="hero-proof" aria-label="Store benefits">
                <span>4.8/5 rated</span>
                <span>COD + online payment</span>
                <span>Ready-to-run kits</span>
              </div>
            </div>
          </div>
        </section>

        <section className="promo-strip" aria-label="Promotional offers">
          <Promo title="RC Week Sale" text="Save up to Rs. 1,800 on starter bundles" />
          <Promo title="Gift-ready kits" text="Car, controller, charger and display box included" />
          <Promo title="Easy checkout" text="UPI, cards, netbanking and Cash on Delivery" />
        </section>

        <section className="section" id="products">
          <SectionHeading eyebrow="Featured collection" title="Best-selling RC cars" text="Five ready-to-run models for young racers, collectors, and drift hobbyists." />
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} addedProduct={addedProduct} onAdd={addToCart} />
            ))}
          </div>
          {!filteredProducts.length && <p className="empty-note">No products match your search.</p>}
        </section>

        <section className="bundle-section" id="bundles">
          <SectionHeading eyebrow="Buy more, save more" title="Race-night bundles" text="Perfect for siblings, birthdays, friend groups, and weekend tournaments." />
          <div className="bundle-grid">
            {bundles.map((bundle) => (
              <article className={`bundle-card ${bundle.featured ? "featured-bundle" : ""}`} key={bundle.title}>
                <span>{bundle.label}</span>
                <h3>{bundle.title}</h3>
                <p>{bundle.text}</p>
                <strong>{bundle.price}</strong>
                <button className={`btn ${bundle.featured ? "btn-primary" : "btn-light"}`} type="button" onClick={() => addBundle(bundle.minQty)}>
                  {bundle.cta}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="section video-section" id="video">
          <SectionHeading eyebrow="Watch it move" title="Product video showcase" text="See the pocket-sized speed, light effects, and drift handling in action." />
          <div className="video-grid">
            <video src={videoOne} controls muted preload="metadata" poster={heroImage} />
            <video src={videoTwo} controls muted preload="metadata" poster={heroImage} />
          </div>
        </section>

        <section className="section split-section" id="reviews">
          <SectionHeading alignLeft eyebrow="Customer loved" title="Built for instant smiles and repeat races" text="Premium feel, quick delivery, and simple controls make these easy to gift and hard to put down." />
          <div className="review-grid">
            <Review text="The Pocket F1 looks premium and my son learned the controls in minutes. Great birthday gift." name="Rohan M." rating="5.0" />
            <Review text="Tiny car, serious fun. The lights and drift control make evening races feel amazing." name="Anika S." rating="5.0" />
            <Review text="Ordered COD and received it fast. The bundle pricing is worth it if buying for two kids." name="Vikram P." rating="4.7" />
          </div>
        </section>

        <section className="trust-section">
          <Trust icon={<Zap size={22} />} title="Ready to race" text="Controller, charger and car packed in every kit." />
          <Trust icon={<CreditCard size={22} />} title="Flexible payments" text="UPI, cards, netbanking and COD supported." />
          <Trust icon={<Headphones size={22} />} title="7-day replacement" text="Simple support for transit damage or defects." />
          <Trust icon={<Gift size={22} />} title="Gift-ready" text="Premium packaging for birthdays and rewards." />
        </section>

        <section className="section faq-section" id="faq">
          <SectionHeading eyebrow="Questions" title="FAQ" />
          <div className="faq-list">
            {faqs.map(([question, answer], index) => (
              <div className={`faq-item ${openFaq === index ? "is-open" : ""}`} key={question}>
                <button type="button" onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>{question}</button>
                {openFaq === index && <p>{answer}</p>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <CartDrawer
        cart={cart}
        isOpen={cartOpen}
        totals={totals}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onRemove={removeFromCart}
        onUpdateQuantity={updateQuantity}
      />

      {checkoutOpen && (
        <CheckoutModal
          customer={customer}
          paymentMethod={paymentMethod}
          totals={totals}
          cart={cart}
          onClose={() => setCheckoutOpen(false)}
          onCustomerChange={setCustomer}
          onPaymentChange={setPaymentMethod}
          onSubmit={submitOrder}
        />
      )}

      {accountOpen && <AccountModal order={order} customer={customer} onClose={() => setAccountOpen(false)} />}
      {order && <OrderSuccess order={order} onClose={() => setOrder(null)} />}

      <a className="whatsapp" href="https://wa.me/919999999999?text=Hi%20Pocket%20RC%20Cars%2C%20I%20need%20help%20choosing%20an%20RC%20car" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <Headphones size={26} />
      </a>

      <footer className="site-footer">
        <div>
          <strong>Pocket RC Cars</strong>
          <p>Premium mini remote control cars for kids, collectors, and hobby racers.</p>
        </div>
        <nav aria-label="Footer policies">
          <a href="#">Shipping Policy</a>
          <a href="#">Returns</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms</a>
        </nav>
        <div className="social-links">
          <a href="#" aria-label="Instagram"><Camera size={18} /> Instagram</a>
          <a href="#" aria-label="YouTube"><PlayCircle size={18} /> YouTube</a>
        </div>
      </footer>

      <div className={`toast ${toast ? "is-visible" : ""}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}

function calculateTotals(items) {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const compareSubtotal = items.reduce((total, item) => total + item.compareAt * item.quantity, 0);
  const quantity = items.reduce((total, item) => total + item.quantity, 0);
  const bundleRate = quantity >= 5 ? 0.25 : quantity >= 3 ? 0.18 : quantity >= 2 ? 0.12 : 0;
  const bundleDiscount = Math.round(subtotal * bundleRate);
  const productDiscount = compareSubtotal - subtotal;
  const shipping = subtotal - bundleDiscount >= 1999 || subtotal === 0 ? 0 : 99;
  const total = subtotal - bundleDiscount + shipping;

  return { subtotal, compareSubtotal, productDiscount, bundleDiscount, shipping, total, quantity, bundleRate };
}

function Promo({ title, text }) {
  return (
    <article>
      <strong>{title}</strong>
      <span>{text}</span>
    </article>
  );
}

function SectionHeading({ eyebrow, title, text, alignLeft = false }) {
  return (
    <div className={`section-heading ${alignLeft ? "align-left" : ""}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function ProductCard({ product, addedProduct, onAdd }) {
  return (
    <article className="product-card">
      <div className={`product-media ${product.tint}`}>
        <span className="badge">{product.badge}</span>
        <img src={heroImage} alt={`${product.name} RC car`} loading="lazy" />
      </div>
      <div className="product-body">
        <div className="rating">
          {Array.from({ length: 5 }).map((_, index) => <Star key={index} size={14} fill="currentColor" />)}
          <span>{product.rating}</span>
        </div>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="price-row"><strong>{formatMoney(product.price)}</strong><del>{formatMoney(product.compareAt)}</del></div>
        <button className="btn btn-cart" type="button" onClick={() => onAdd(product)}>
          {addedProduct === product.name ? "Added" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}

function CartDrawer({ cart, isOpen, totals, onClose, onCheckout, onRemove, onUpdateQuantity }) {
  return (
    <aside className={`cart-drawer ${isOpen ? "is-open" : ""}`} aria-label="Shopping cart">
      <div className="drawer-head">
        <div>
          <strong>Your cart</strong>
          <span>{totals.quantity} item{totals.quantity === 1 ? "" : "s"}</span>
        </div>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close cart"><X size={18} /></button>
      </div>

      <div className="cart-items">
        {!cart.length && (
          <div className="empty-cart">
            <ShoppingCart size={34} />
            <strong>Your cart is empty</strong>
            <p>Add a Pocket RC car to start checkout.</p>
          </div>
        )}
        {cart.map((item) => (
          <div className="cart-item" key={item.id}>
            <img src={heroImage} alt={item.name} />
            <div>
              <strong>{item.name}</strong>
              <span>{formatMoney(item.price)}</span>
              <div className="quantity-control">
                <button type="button" onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}><Minus size={14} /></button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button>
              </div>
            </div>
            <button className="remove-button" type="button" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}>
              <Trash2 size={17} />
            </button>
          </div>
        ))}
      </div>

      <OrderTotals totals={totals} />
      <button className="btn btn-primary checkout-button" type="button" disabled={!cart.length} onClick={onCheckout}>
        Checkout now
      </button>
      <p className="drawer-note">Secure demo checkout with COD, UPI, card and netbanking options.</p>
    </aside>
  );
}

function CheckoutModal({ cart, customer, paymentMethod, totals, onClose, onCustomerChange, onPaymentChange, onSubmit }) {
  function updateField(field, value) {
    onCustomerChange({ ...customer, [field]: value });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Checkout">
      <form className="checkout-modal" onSubmit={onSubmit}>
        <div className="drawer-head">
          <div>
            <strong>Checkout</strong>
            <span>{cart.length} product line{cart.length === 1 ? "" : "s"}</span>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close checkout"><X size={18} /></button>
        </div>

        <div className="checkout-grid">
          <div className="checkout-fields">
            <h3>Delivery details</h3>
            <label>Full name<input required value={customer.name} onChange={(event) => updateField("name", event.target.value)} /></label>
            <label>Phone number<input required inputMode="tel" value={customer.phone} onChange={(event) => updateField("phone", event.target.value)} /></label>
            <label>Email<input required type="email" value={customer.email} onChange={(event) => updateField("email", event.target.value)} /></label>
            <label>Address<textarea required rows="3" value={customer.address} onChange={(event) => updateField("address", event.target.value)} /></label>
            <div className="field-row">
              <label>City<input required value={customer.city} onChange={(event) => updateField("city", event.target.value)} /></label>
              <label>Pincode<input required inputMode="numeric" value={customer.pincode} onChange={(event) => updateField("pincode", event.target.value)} /></label>
            </div>

            <h3>Payment method</h3>
            <div className="payment-options">
              <label className={paymentMethod === "cod" ? "selected" : ""}>
                <input type="radio" name="payment" checked={paymentMethod === "cod"} onChange={() => onPaymentChange("cod")} />
                <span>Cash on Delivery</span>
              </label>
              <label className={paymentMethod === "online" ? "selected" : ""}>
                <input type="radio" name="payment" checked={paymentMethod === "online"} onChange={() => onPaymentChange("online")} />
                <span>Online payment demo</span>
              </label>
            </div>
          </div>

          <div className="checkout-summary">
            <h3>Order summary</h3>
            {cart.map((item) => (
              <div className="summary-line" key={item.id}>
                <span>{item.name} x {item.quantity}</span>
                <strong>{formatMoney(item.price * item.quantity)}</strong>
              </div>
            ))}
            <OrderTotals totals={totals} />
            <button className="btn btn-primary checkout-button" type="submit">
              Place order
            </button>
            <p className="drawer-note">
              Online payment here is a frontend demo. Connect Razorpay, Shopify Payments, or another gateway for real charges.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

function OrderTotals({ totals }) {
  return (
    <div className="order-totals">
      <div><span>Subtotal</span><strong>{formatMoney(totals.subtotal)}</strong></div>
      <div><span>Product discount</span><strong>-{formatMoney(totals.productDiscount)}</strong></div>
      <div><span>Bundle saving</span><strong>-{formatMoney(totals.bundleDiscount)}</strong></div>
      <div><span>Shipping</span><strong>{totals.shipping ? formatMoney(totals.shipping) : "Free"}</strong></div>
      <div className="total-row"><span>Total</span><strong>{formatMoney(totals.total)}</strong></div>
    </div>
  );
}

function OrderSuccess({ order, onClose }) {
  return (
    <div className="modal-backdrop compact" role="dialog" aria-modal="true" aria-label="Order placed">
      <div className="success-modal">
        <CheckCircle2 size={48} />
        <h2>Order placed</h2>
        <p>Order #{order.id} is confirmed for {order.customer.name}. Payment: {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online payment demo"}.</p>
        <strong>{formatMoney(order.totals.total)}</strong>
        <button className="btn btn-primary" type="button" onClick={onClose}>Continue shopping</button>
      </div>
    </div>
  );
}

function AccountModal({ order, customer, onClose }) {
  return (
    <div className="modal-backdrop compact" role="dialog" aria-modal="true" aria-label="Account">
      <div className="success-modal account-modal">
        <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close account"><X size={18} /></button>
        <UserRound size={42} />
        <h2>Customer account</h2>
        <p>{customer.email ? `Signed in as ${customer.email}` : "Guest checkout is enabled. Your latest order appears here after checkout."}</p>
        {order ? (
          <div className="account-order">
            <span>Latest order</span>
            <strong>#{order.id}</strong>
            <p>{formatMoney(order.totals.total)} · {order.items.length} product line{order.items.length === 1 ? "" : "s"}</p>
          </div>
        ) : (
          <div className="account-order">
            <span>No orders yet</span>
            <strong>Start with a Pocket F1</strong>
          </div>
        )}
      </div>
    </div>
  );
}

function Review({ text, name, rating }) {
  return (
    <article className="review-card">
      <div className="rating">
        {Array.from({ length: 5 }).map((_, index) => <Star key={index} size={14} fill="currentColor" />)}
        <span>{rating}</span>
      </div>
      <p>"{text}"</p>
      <strong>{name}</strong>
    </article>
  );
}

function Trust({ icon, title, text }) {
  return (
    <div className="trust-card">
      <span aria-hidden="true">{icon}</span>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

export default App;
