const districts = [
  "Bugesera","Burera","Gakenke","Gasabo","Gatsibo","Gicumbi","Gisagara","Huye","Kamonyi",
  "Karongi","Kayonza","Kicukiro","Kirehe","Muhanga","Musanze","Ngoma","Ngororero","Nyamagabe",
  "Nyamasheke","Nyarugenge","Nyaruguru","Nyabihu","Nyagatare","Nyanza","Rubavu","Rusizi",
  "Rulindo","Rwamagana","Rutsiro","Ruhango"
];

let products = [];

try {
  products = JSON.parse(localStorage.getItem("duhahirane-products") || "[]");
} catch (error) {
  products = [];
}

const savedSellerName = localStorage.getItem("duhahirane-seller-name") || "";
if (savedSellerName) {
  products = products.map(product =>
    product.seller === "Marketplace Seller" ? { ...product, seller: savedSellerName } : product
  );
  localStorage.setItem("duhahirane-products", JSON.stringify(products));
}

const heroDistrict = document.querySelector("#heroDistrict");
const districtGrid = document.querySelector("#districtGrid");
const productGrid = document.querySelector("#productGrid");
const modalBackdrop = document.querySelector("#modalBackdrop");
const modalContent = document.querySelector("#modalContent");

districts.forEach(district => {
  const option = document.createElement("option");
  option.value = district;
  option.textContent = district;
  heroDistrict.append(option);
});

districtGrid.innerHTML = districts.slice(0, 30).map(district =>
  `<button class="district-chip" data-district="${district}">${district}</button>`
).join("");

function renderProducts(items) {
  if (items.length === 0) {
    const kiny = localStorage.getItem("duhahirane-language") === "kiny";
    productGrid.innerHTML = `
      <div class="empty-marketplace" style="grid-column:1/-1;text-align:center;padding:60px 20px;border:1px dashed var(--line);border-radius:12px;background:#fbfdff">
        <div style="font-size:30px;margin-bottom:10px">◉</div>
        <h3 style="margin:0 0 8px">${kiny ? "Nta bicuruzwa byashyizweho" : "No products available yet"}</h3>
        <p style="color:var(--muted);margin:0 0 18px">${kiny ? "Abagurisha bazashyira ibicuruzwa nyuma yo kwiyandikisha no kwemezwa." : "Real products will appear here after sellers register and upload listings."}</p>
        <button class="primary-btn" data-open="upload">${kiny ? "Shyiraho igicuruzwa" : "Upload a product"}</button>
      </div>`;
    const uploadButton = productGrid.querySelector("[data-open='upload']");
    uploadButton?.addEventListener("click", () => openModal("upload"));
    return;
  }
  productGrid.innerHTML = items.map(product => `
    <article class="product-card" data-category="${product.category}" data-district="${product.district}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" data-product="${product.id}" style="cursor:pointer">
        <span class="condition">${product.condition}</span>
        <button class="favorite" aria-label="Save ${product.name}" data-favorite="${product.id}">♡</button>
      </div>
      <div class="product-info">
        <div class="product-location">
          <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle></svg>
          ${product.district}
        </div>
        <h3 data-product="${product.id}" style="cursor:pointer">${product.name}</h3>
        <div class="product-price">${product.price}</div>
        <div class="seller-row">
          <button data-profile="${product.id}"><strong>${product.seller}</strong>View profile</button>
          <span class="verified">Seller</span>
        </div>
      </div>
    </article>
  `).join("") || `<p style="grid-column:1/-1;color:#68736d;padding:30px 0">No products match your search.</p>`;
}

renderProducts(products);

document.querySelector("#searchForm").addEventListener("submit", event => {
  event.preventDefault();
  const term = document.querySelector("#searchInput").value.trim().toLowerCase();
  const district = heroDistrict.value;
  filterProducts(term, district);
  document.querySelector("#productGrid").scrollIntoView({ behavior: "smooth", block: "start" });
});

function filterProducts(term = "", district = "", category = "All") {
  const filtered = products.filter(product =>
    (!term || `${product.name} ${product.category} ${product.seller}`.toLowerCase().includes(term)) &&
    (!district || product.district === district) &&
    (category === "All" || product.category === category)
  );
  renderProducts(filtered);
}

document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".category").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    filterProducts(document.querySelector("#searchInput").value.trim().toLower(), heroDistrict.value, button.dataset.category);
  });
});

districtGrid.addEventListener("click", event => {
  const chip = event.target.closest("[data-district]");
  if (!chip) return;
  heroDistrict.value = chip.dataset.district;
  filterProducts("", chip.dataset.district);
  document.querySelector("#productGrid").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#viewAll").addEventListener("click", () => {
  document.querySelector("#searchInput").value = "";
  heroDistrict.value = "";
  document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item.dataset.category === "All"));
  renderProducts(products);
});

productGrid.addEventListener("click", event => {
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) {
    favorite.classList.toggle("liked");
    favorite.textContent = favorite.classList.contains("liked") ? "♥" : "♡";
    showToast(favorite.classList.contains("liked") ? "Added to saved items" : "Removed from saved items");
    return;
  }
  const productLink = event.target.closest("[data-product]");
  if (productLink) {
    openProduct(productLink.dataset.product);
    return;
  }
  const profile = event.target.closest("[data-profile]");
  if (profile) openProfile(profile.dataset.profile);
});

const menuButton = document.querySelector(".menu-btn");
const mainNav = document.querySelector(".main-nav");
menuButton.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", open);
});

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => openModal(button.dataset.open));
});

let activeModal = null;
let activeProductId = null;

function openModal(type) {
  activeModal = type;
  const kiny = localStorage.getItem("duhahirane-language") === "kiny";
  if (type === "login") {
    if (kiny) {
      modalContent.innerHTML = `
        <div class="modal-inner">
          <h2>Murakaza neza</h2><p>Injira kugira ngo ucunge ibicuruzwa byawe n'ubutumwa.</p>
          <form class="form-grid" id="loginForm">
            <label>Imeli cyangwa terefone<input type="text" required placeholder="Andika imeli cyangwa terefone"></label>
            <label>Ijambo ry'ibanga<input type="password" required placeholder="Andika ijambo ry'ibanga"></label>
            <button class="form-submit" type="submit">Injira</button>
          </form>
          <div class="switch-auth">Uri mushya kuri Duhahirane? <button data-switch="register">Fungura konti</button></div>
        </div>`;
    } else {
    modalContent.innerHTML = `
      <div class="modal-inner">
        <h2>Welcome back</h2><p>Log in to manage your products and messages.</p>
        <form class="form-grid" id="loginForm">
          <label>Email or phone<input type="text" required placeholder="Enter email or phone"></label>
          <label>Password<input type="password" required placeholder="Enter password"></label>
          <button class="form-submit" type="submit">Log in</button>
        </form>
        <div class="switch-auth">New to Duhahirane? <button data-switch="register">Create account</button></div>
      </div>`;
    }
  } else if (type === "upload") {
    if (kiny) {
      modalContent.innerHTML = `
        <div class="modal-inner">
          <h2>Shyiraho igicuruzwa</h2><p>Tanga ibisobanuro bisobanutse kugira ngo abagura bakubone byoroshye.</p>
          <form class="form-grid" id="uploadForm">
            <label>Izina ryawe cyangwa ry'ubucuruzi<input name="seller" type="text" required value="${savedSellerName || ""}" placeholder="Urugero: Jean Uwimana"></label>
            <label>Icyo igicuruzwa kitwa<input name="title" type="text" required placeholder="Urugero: Samsung Galaxy A54"></label>
            <label>Icyiciro<select name="category" required><option value="">Hitamo icyiciro</option><option>Electronics</option><option>Fashion</option><option>Home</option><option>Vehicles</option><option>Food</option><option>Jobs</option></select></label>
            <label>Igiciro (RWF)<input name="price" type="number" required min="1" max="1000000" placeholder="480000"><small>Igiciro ntikirenga: 1,000,000 RWF</small></label>
            <label>Akarere<select name="district" id="uploadDistrict" required></select></label>
            <label>Ibisobanuro<textarea name="description" placeholder="Imiterere, ingano, uburyo bwo gutangwa..."></textarea></label>
            <label>Amafoto y'igicuruzwa<input name="photos" type="file" accept="image/*" multiple></label>
            <button class="form-submit" type="submit">Shyiraho igicuruzwa</button>
          </form>
        </div>`;
    } else {
    modalContent.innerHTML = `
      <div class="modal-inner">
        <h2>Upload a product</h2><p>Add clear details so buyers can find you quickly.</p>
        <form class="form-grid" id="uploadForm">
          <label>Your or business name<input name="seller" type="text" required value="${savedSellerName || ""}" placeholder="Example: Jean Uwimana"></label>
          <label>Product title<input name="title" type="text" required placeholder="Example: Samsung Galaxy A54"></label>
          <label>Category<select name="category" required><option value="">Choose category</option><option>Electronics</option><option>Fashion</option><option>Home</option><option>Vehicles</option><option>Food</option><option>Jobs</option></select></label>
          <label>Price (RWF)<input name="price" type="number" required min="1" max="1000000" placeholder="480000"><small>Maximum listing price: 1,000,000 RWF</small></label>
          <label>District<select name="district" id="uploadDistrict" required></select></label>
          <label>Description<textarea name="description" placeholder="Condition, size, delivery options..."></textarea></label>
          <label>Product photos<input name="photos" type="file" accept="image/*" multiple></label>
          <button class="form-submit" type="submit">Publish product</button>
        </form>
      </div>`;
    }
    const uploadDistrict = document.querySelector("#uploadDistrict");
    uploadDistrict.innerHTML = `<option value="">${kiny ? "Hitamo akarere" : "Choose district"}</option>` + districts.map(d => `<option>${d}</option>`).join("");
  } else {
    if (kiny) {
      modalContent.innerHTML = `
        <div class="modal-inner">
          <h2>Fungura konti yawe</h2><p>Iyandikishe mu muryango w'abagura n'abagurisha mu Rwanda.</p>
          <form class="form-grid" id="registerForm">
            <label>Amazina yombi<input name="fullName" type="text" required placeholder="Andika amazina yawe"></label>
            <label>Numero ya terefone<input type="tel" required placeholder="07XXXXXXXX"></label>
            <label>Akarere<select required>${districts.map(d => `<option>${d}</option>`).join("")}</select></label>
            <label>Nshaka<select required><option value="buyer">Kugura ibicuruzwa</option><option value="seller">Kugurisha ibicuruzwa</option><option value="both">Kugura no kugurisha</option></select></label>
            <label>Ijambo ry'ibanga<input type="password" required minlength="6" placeholder="Byibura inyuguti 6"></label>
            <button class="form-submit" type="submit">Fungura konti</button>
          </form>
          <div class="switch-auth">Usanzwe ufite konti? <button data-switch="login">Injira</button></div>
        </div>`;
    } else {
    modalContent.innerHTML = `
      <div class="modal-inner">
        <h2>Create your account</h2><p>Join Rwanda's local buying and selling community.</p>
        <form class="form-grid" id="registerForm">
          <label>Full name<input name="fullName" type="text" required placeholder="Enter your name"></label>
          <label>Phone number<input type="tel" required placeholder="07XXXXXXXX"></label>
          <label>District<select required>${districts.map(d => `<option>${d}</option>`).join("")}</select></label>
          <label>I want to<input type="hidden"></label>
          <label><select required><option value="buyer">Buy products</option><option value="seller">Sell products</option><option value="both">Buy and sell</option></select></label>
          <label>Password<input type="password" required minlength="6" placeholder="At least 6 characters"></label>
          <button class="form-submit" type="submit">Create account</button>
        </form>
        <div class="switch-auth">Already have an account? <button data-switch="login">Log in</button></div>
      </div>`;
    }
  }
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  modalBackdrop.querySelector("[data-switch]")?.addEventListener("click", event => openModal(event.target.dataset.switch));
  const form = modalContent.querySelector("form");
  if (form) {
    form.addEventListener("submit", handleFormSubmit);
    const priceInput = form.querySelector('input[type="number"]');
    if (priceInput) {
      priceInput.addEventListener("input", () => priceInput.setCustomValidity(""));
    }
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();
  const id = event.target.id;
  if (id === "uploadForm") {
    const priceInput = event.target.querySelector('input[type="number"]');
    const price = Number(priceInput.value);
    if (price > 1000000) {
      const kiny = localStorage.getItem("duhahirane-language") === "kiny";
      priceInput.setCustomValidity(kiny ? "Igiciro ntigishobora kurenga 1,000,000 RWF." : "The product price cannot exceed 1,000,000 RWF.");
      priceInput.reportValidity();
      return;
    }
    priceInput.setCustomValidity("");

    const formData = new FormData(event.target);
    const photoInput = event.target.querySelector('input[name="photos"]');
    let image = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='700' height='500'%3E%3Crect width='100%25' height='100%25' fill='%23edf3fb'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-family='Arial' font-size='28'%3EProduct image%3C/text%3E%3C/svg%3E";

    if (photoInput.files.length > 0) {
      image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(photoInput.files[0]);
      });
    }

    const newProduct = {
      id: Date.now(),
      name: formData.get("title").trim(),
      category: formData.get("category"),
      price: `${price.toLocaleString("en-US")} RWF`,
      district: formData.get("district"),
      condition: "New",
      seller: formData.get("seller").trim(),
      description: formData.get("description").trim() || "No description provided.",
      image
    };
    localStorage.setItem("duhahirane-seller-name", newProduct.seller);

    products.unshift(newProduct);
    try {
      localStorage.setItem("duhahirane-products", JSON.stringify(products));
    } catch (error) {
      showToast("Product is too large to save in this browser");
      return;
    }
    closeModal();
    renderProducts(products);
    document.querySelector("#productGrid").scrollIntoView({ behavior: "smooth", block: "start" });
    const kiny = localStorage.getItem("duhahirane-language") === "kiny";
    showToast(kiny ? "Igicuruzwa cyashyizweho neza" : "Product published successfully");
    return;
  }
  if (id === "registerForm") {
    const fullNameInput = event.target.querySelector('input[name="fullName"]');
    if (fullNameInput?.value.trim()) {
      localStorage.setItem("duhahirane-seller-name", fullNameInput.value.trim());
    }
  }
  closeModal();
  const kiny = localStorage.getItem("duhahirane-language") === "kiny";
  if (id === "uploadForm") showToast(kiny ? "Igicuruzwa cyashyizweho neza" : "Product published successfully");
  else if (id === "registerForm") showToast(kiny ? "Konti yafunguwe neza" : "Account created successfully");
  else showToast(kiny ? "Winjiye neza" : "Logged in successfully");
}

function openProduct(id) {
  const product = products.find(item => item.id === Number(id));
  if (!product) return;
  activeModal = "product";
  activeProductId = id;
  const kiny = localStorage.getItem("duhahirane-language") === "kiny";
  const descriptionsInKiny = [
    "Samsung Galaxy A54 ya 128 GB iri mu buryo bwiza kandi ikora neza. Umugurisha agaragaza bateri, kamera, umucanwa n'ibindi bikoresho.",
    "Imeza y'ibiti ya kijyambere ifite imyanya y'abantu batandatu. Umugurisha akubwira ingano, ubwoko bw'ibiti n'uburyo bwo kuyitanga.",
    "Ahatseguri mashya yubatswe mu kirundo kimwe. Baza umugurisha umubare, aho bize, n'aho ushobora kuzicyura.",
    "Jaketi nshya y'abagabo. Umugurisha agaragaza ingano, amabara, ubwoko bw'uduseke n'ibisobanuro by'imyambarire.",
    "Toyota Corolla yo mu 2016 igurishwa. Umugura ashobora kubaza kilometero, lisansi, amateka y'ubugororangingo n'impapuro.",
    "MacBook Air M1 yakoreshejwe. Umugurisha agaragaza uko imeze, ibikoresho iherekejweho, ubuzima bwa bateri n'ibisobanuro.",
    "Agaseke gakora mu buryo bwa gakondo mu Rwanda. Baza umugurisha ingano, amabara, ibikoresho n'amasezerano y'akazi.",
    "Serivisi yo gukura inzu. Umugurisha yemeza ibyumba bizaribwemo, igihe, ibikoresho n'ahakorera."
  ];
  modalContent.innerHTML = `
    <div style="height:260px;background:#edf1ed">
      <img src="${product.image}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover">
    </div>
    <div class="modal-inner">
      <h2 id="modalTitle">${product.name}</h2>
      <p>${product.district} · ${product.condition}</p>
      <div class="product-price" style="font-size:22px;margin-bottom:14px">${product.price}</div>
      <h3 style="font-size:14px;margin:0 0 6px">${kiny ? "Ibisobanuro by'umugurisha" : "Seller description"}</h3>
      <p style="color:#68736d;font-size:13px;line-height:1.7;margin:0 0 18px">${kiny ? (descriptionsInKiny[product.id - 1] || product.description) : product.description}</p>
      <button class="form-submit" type="button" data-view-seller="${product.id}">${kiny ? "Reba umwirondoro w'umugurisha" : "View seller profile"}</button>
    </div>`;
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  modalContent.querySelector("[data-view-seller]").addEventListener("click", event => openProfile(event.target.dataset.viewSeller));
}

function openProfile(id) {
  const product = products.find(item => item.id === Number(id));
  if (!product) return;
  activeModal = "profile";
  activeProductId = id;
  const kiny = localStorage.getItem("duhahirane-language") === "kiny";
  const sellerInitials = product.seller
    .split(" ")
    .filter(Boolean)
    .map(word => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  modalContent.innerHTML = `
    <div class="profile-head">
      <div class="profile-avatar">${sellerInitials}</div>
      <div><h2 id="modalTitle">${product.seller}</h2><p>${kiny ? "Umugurisha" : "Seller"} · ${product.district}</p></div>
    </div>
    <div class="profile-body">
      <div class="profile-stats"><div><strong>${products.filter(item => item.seller === product.seller).length}</strong><span>${kiny ? "Ibicuruzwa" : "Listings"}</span></div><div><strong>${kiny ? "Igiciro" : "Direct"}</strong><span>${kiny ? "Bivugwa" : "Contact"}</span></div><div><strong>${kiny ? "Umugurisha" : "Seller"}</strong><span>${kiny ? "Umwirondoro" : "Profile"}</span></div></div>
      <p style="color:#68736d;font-size:13px;line-height:1.6">${kiny ? `Murahawe imyirondoro ya ${product.seller}. Hamagara cyangwa andikira ku bijyanye n'igicuruzwa.` : `${product.seller}'s seller profile. Contact the seller directly about this product, price, condition, and pickup.`}</p>
      <button class="form-submit" type="button" data-open-login="true">${kiny ? "Injira kugira ngo uvugane n'umugurisha" : "Log in to contact seller"}</button>
    </div>`;
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  modalContent.querySelector("[data-open-login]").addEventListener("click", () => openModal("login"));
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
  activeModal = null;
  activeProductId = null;
}

document.querySelector("#modalClose").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", event => {
  if (event.target === modalBackdrop) closeModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
});

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800);
}

const feedbackForm = document.querySelector("#feedbackForm");
if (feedbackForm) {
  feedbackForm.addEventListener("submit", event => {
    event.preventDefault();
    const formData = new FormData(feedbackForm);
    const feedback = {
      id: Date.now(),
      name: formData.get("name").trim(),
      phone: formData.get("phone").trim(),
      type: formData.get("type"),
      message: formData.get("message").trim(),
      language: localStorage.getItem("duhahirane-language") || "eng",
      createdAt: new Date().toISOString()
    };

    let feedbackItems = [];
    try {
      feedbackItems = JSON.parse(localStorage.getItem("duhahirane-feedback") || "[]");
    } catch (error) {
      feedbackItems = [];
    }
    feedbackItems.unshift(feedback);
    localStorage.setItem("duhahirane-feedback", JSON.stringify(feedbackItems));

    feedbackForm.reset();
    const kiny = localStorage.getItem("duhahirane-language") === "kiny";
    showToast(kiny ? "Murakoze! Ibyo mwatanze byoherejwe." : "Thank you! Your feedback was submitted.");
  });
}

const translations = {
  eng: {
    marketplace: "Marketplace", about_us: "About us", how_it_works: "How it works", explore_districts: "Explore districts",
    feedback: "Feedback",
    login: "Log in", join: "Join now", eyebrow: "Rwanda's trusted local marketplace",
    hero_title: "Buy local.<br><span>Sell with confidence.</span>",
    hero_description: "Discover real products from nearby sellers — clear prices, direct conversations, and no buyer commission.",
    all_districts: "All districts", search: "Search", preview: "Marketplace preview",
    preview_desc: "Explore products and seller profiles", direct_contact: "Direct contact",
    direct_contact_desc: "Connect through the seller", featured: "Featured deal", fresh_produce: "Fresh produce", from: "from",
    browse_products: "Browse products", sell_on: "Sell on Duhahirane", contact: "Contact", follow_us: "Follow us",
    cat_all: "All", cat_electronics: "Electronics", cat_fashion: "Fashion", cat_home: "Home & Living",
    cat_vehicles: "Vehicles", cat_food: "Food & Produce", cat_jobs: "Jobs & Services",
    fresh_listings: "Fresh listings", popular_near: "Popular near you", view_all: "View all products",
    explore_rwanda: "Explore Rwanda", shop_district: "Shop by district",
    simple_transparent: "Simple & transparent", three_steps: "From listing to sale in three steps",
    how_description: "Duhahirane makes local trade easier for buyers and sellers across Rwanda. Every product is uploaded directly by its seller, who provides the price, details, photos, location, and contact information. Duhahirane is a marketplace that connects buyers and sellers directly — it does not sell the products.",
    start_selling: "Start selling",
    about_kicker: "About Duhahirane", about_title: "A trusted marketplace built for Rwanda",
    market_description_title: "What is Duhahirane E-Market?",
    market_description: "Duhahirane E-Market is an online marketplace that helps buyers and sellers across Rwanda discover products, compare clear prices, and communicate directly. It reduces travel costs, expands local market reach, and makes trading more convenient.",
    what_we_do_title: "What we do",
    what_we_do: "We provide a simple digital platform where independent sellers upload their own products and buyers search by category or district. We connect both sides so they can agree on prices and arrange safe transactions directly.",
    mission_title: "Our mission",
    mission: "To make local buying and selling accessible, transparent, and trustworthy across all 30 districts of Rwanda, while giving sellers a fair way to reach more customers without sales commission fees.",
    services_title: "Services we provide",
    services: "Free buyer accounts, seller registration, product listings, district-based searching, category browsing, seller profiles, product descriptions and direct buyer-seller communication. Listing a product is currently free, with no commission on completed sales.",
    feedback_kicker: "Help us improve", feedback_title: "Share a problem or new idea",
    feedback_description: "Tell us what is difficult, what is missing, or how Duhahirane E-Market could serve buyers and sellers better.",
    feedback_fast: "Fast review", feedback_private: "Private submission", feedback_better: "Better experience",
    feedback_name: "Your name", feedback_phone: "Phone number", feedback_type: "Message type",
    feedback_problem: "Report a problem", feedback_idea: "Suggest an idea", feedback_question: "Ask a question",
    feedback_message: "Your message", feedback_submit: "Send feedback"
  },
  kiny: {
    marketplace: "Isoko", about_us: "Ibyerekeye twe", how_it_works: "Uko bikora", explore_districts: "Reba uturere",
    feedback: "Ibisubizo",
    login: "Injira", join: "Iyandikishe", eyebrow: "Isoko ryizewe ry'abaturage bo mu Rwanda",
    hero_title: "Gura hafi.<br><span>Gurisha wizeye.</span>",
    hero_description: "Shakisha ibicuruzwa by'abagurisha hafi yawe — ibiciro bisobanutse, kuganira bitaziguye, nta commission ku bagura.",
    all_districts: "Uturere twose", search: "Shakisha", preview: "Reba isoko",
    preview_desc: "Reba ibicuruzwa n'imyirondoro y'abagurisha", direct_contact: "Tuvugane",
    direct_contact_desc: "Hamagara cyangwa andikira umugurisha", featured: "Igicuruzwa cy'ingenzi", fresh_produce: "Ibihingwa bishya", from: "uva kuri",
    browse_products: "Reba ibicuruzwa", sell_on: "Gurisha kuri Duhahirane", contact: "Twandikire", follow_us: "Dukurikire",
    cat_all: "Byose", cat_electronics: "Ibikoresho bya elegitoronike", cat_fashion: "Imyambaro", cat_home: "Inzu n'ibikoresho",
    cat_vehicles: "Ibinyabiziga", cat_food: "Ibiryoshye n'ibihingwa", cat_jobs: "Akazi n'ibindi serivisi",
    fresh_listings: "Ibicuruzwa bishya", popular_near: "Ibikunzwe hafi yawe", view_all: "Reba ibicuruzwa byose",
    explore_rwanda: "Reba u Rwanda", shop_district: "Gura ukurikije akarere",
    simple_transparent: "Byoroheje kandi bisobanutse", three_steps: "Kuva ku icuruzwa kugeza kugurishwa mu byiciro bitatu",
    how_description: "Duhahirane yoroshya ubucuruzi hagati y'abagura n'abagurisha mu Rwanda hose. Igicuruzwa cyose cyashyizweho n'umugurisha ucye, atanga igiciro, ibisobanuro, amafoto, aho giherereye n'uburyo bwo kumuhamagara. Duhahirane ni isoko ihuza abagura n'abagurisha gusa — ntiyigurisha ibicuruzwa.",
    start_selling: "Tangira kugurisha",
    about_kicker: "Ibyerekeye Duhahirane", about_title: "Isoko ryizewe ryubakiye ku Rwanda",
    market_description_title: "Duhahirane E-Market ni iki?",
    market_description: "Duhahirane E-Market ni isoko ryo kuri interineti rifasha abagura n'abagurisha mu Rwanda hose kubona ibicuruzwa, kugereranya ibiciro bisobanutse no kuvugana bitaziguye. Rigabanya amafaranga n'igihe bikoreshwa mu kugenda, rigakwiza isoko ry'imbere kandi rigatuma ubucuruzi bworoha.",
    what_we_do_title: "Icyo dukora",
    what_we_do: "Tutanga urubuga rworoshye aho abagurisha bigenga bashyira ibicuruzwa byabo, naho abagura bakabishakisha hakurikijwe ibyiciro cyangwa akarere. Tuhuza impande zombi kugira ngo bumvikane ku gipimo kandi bajyane ku gucuruza mu buryo butekanye.",
    mission_title: "Intego yacu",
    mission: "Gutuma kugura no kugurisha byoroha, bisobanutse kandi byizewe mu turere 30 twose tw'u Rwanda, no guha abagurisha uburyo bworoshye bwo kugera ku bakiriya benshi nta commission ku bicuruzwa bagurishije.",
    services_title: "Serivisi dutanga",
    services: "Konti z'abaguzi ku buntu, kwiyandikisha kw'abagurisha, gushyira ibicuruzwa, gushakisha hakurikijwe akarere n'ibyiciro, imyirondoro y'abagurisha, ibisobanuro by'ibicuruzwa no kuvugana hagati y'umugura n'umugurisha. Gushyira igicuruzwa ni ubuntu ubu, nta commission ku bicuruzwa byagurishijwe.",
    feedback_kicker: "Dufashe gutera imbere", feedback_title: "Tangira ikibazo cyangwa igitekerezo gishya",
    feedback_description: "Tubwire icyagoye, icyabuze, cyangwa uko Duhahirane E-Market yakorwa neza igafasha abagura n'abagurisha.",
    feedback_fast: "Bisuzumwa vuba", feedback_private: "Tubika ku buryo bwihariye", feedback_better: "Serivisi irushijeho",
    feedback_name: "Izina ryawe", feedback_phone: "Numero ya terefone", feedback_type: "Ubwoko bw'ubutumwa",
    feedback_problem: "Tanga ikibazo", feedback_idea: "Tanga igitekerezo", feedback_question: "Baza ikibazo",
    feedback_message: "Ubutumwa bwawe", feedback_submit: "Ohereza ibitekerezo"
  }
};

function applyLanguage(language) {
  const content = translations[language] || translations.eng;
  document.documentElement.lang = language === "kiny" ? "rw" : "en";
  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (!content[key]) return;
    if (element.tagName === "H1") element.innerHTML = content[key];
    else if (element.tagName === "OPTION" || element.tagName === "BUTTON" || element.classList.contains("primary-btn") || element.classList.contains("text-btn")) element.textContent = content[key];
    else element.textContent = content[key];
  });
  const searchInput = document.querySelector("#searchInput");
  if (searchInput) searchInput.placeholder = language === "kiny" ? "Shakisha ibicuruzwa, ibyiciro cyangwa abagurisha" : "Search products, categories or sellers";
  const feedbackName = document.querySelector('#feedbackForm input[name="name"]');
  const feedbackPhone = document.querySelector('#feedbackForm input[name="phone"]');
  const feedbackMessage = document.querySelector('#feedbackForm textarea[name="message"]');
  if (feedbackName) feedbackName.placeholder = language === "kiny" ? "Si itegeko" : "Optional";
  if (feedbackPhone) feedbackPhone.placeholder = "07XXXXXXXX";
  if (feedbackMessage) feedbackMessage.placeholder = language === "kiny" ? "Sobanura ikibazo cyawe cyangwa igitekerezo..." : "Describe your problem or idea...";
  localStorage.setItem("duhahirane-language", language);
  if (!modalBackdrop.hidden) {
    if (activeModal === "login" || activeModal === "upload" || activeModal === "register") openModal(activeModal);
    else if (activeModal === "product" && activeProductId) openProduct(activeProductId);
    else if (activeModal === "profile" && activeProductId) openProfile(activeProductId);
  }
}

const languageSelect = document.querySelector("#languageSelect");
if (languageSelect) {
  const savedLanguage = localStorage.getItem("duhahirane-language") || "eng";
  languageSelect.value = savedLanguage;
  applyLanguage(savedLanguage);
  languageSelect.addEventListener("change", () => applyLanguage(languageSelect.value));
}
