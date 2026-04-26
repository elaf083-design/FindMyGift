const form = document.getElementById("giftForm");
const cards = document.getElementById("cards");
const resultsBox = document.getElementById("resultsBox");
const message = document.getElementById("message");
const clearBtn = document.getElementById("clearBtn");
const filterChip = document.getElementById("filterChip");
const navLinks = document.querySelectorAll(".nav-link");

const apiEndpoints = {
  "Beauty & Care": ["beauty", "skin-care"],
  "Technology & Electronics": ["mobile-accessories", "smartphones", "laptops"],
  "Fashion": ["womens-dresses", "tops", "womens-shoes"],
  "Accessories": ["sunglasses", "womens-bags"],
  "Sports": ["sports-accessories"]
};

const ageOffsets = { "10-15": 0, "16-20": 2, "21-30": 4, "31-45": 6, "46+": 8 };

const childJewellery = [
  {
    title: "Rose Gold Earrings",
    price: 9.99,
    image: "https://fakestoreapi.com/img/51eg55uWmdL._AC_UX679_.jpg",
    category: "Jewellery"
  },
  {
    title: "Charm Bracelet",
    price: 18,
    image: "https://fakestoreapi.com/img/81Zt42ioCgL._AC_SX679_.jpg",
    category: "Jewellery"
  },
  {
    title: "Silver Necklace",
    price: 26,
    image: "https://fakestoreapi.com/img/71li-ujtlUL._AC_UX679_.jpg",
    category: "Jewellery"
  }
];

const jewelleryBackup = [
  {
    title: "Gold & Silver Bracelet",
    price: 695,
    image: "https://fakestoreapi.com/img/81Zt42ioCgL._AC_SX679_.jpg",
    category: "Jewellery"
  },
  {
    title: "Gold Petite Ring",
    price: 168,
    image: "https://fakestoreapi.com/img/71YAIFU48IL._AC_UL640_QL65_ML3_.jpg",
    category: "Jewellery"
  },
  {
    title: "White Gold Princess Ring",
    price: 9.99,
    image: "https://fakestoreapi.com/img/71HblAHs5xL._AC_UY879_-2.jpg",
    category: "Jewellery"
  },
  {
    title: "Rose Gold Earrings",
    price: 10.99,
    image: "https://fakestoreapi.com/img/51eg55uWmdL._AC_UX679_.jpg",
    category: "Jewellery"
  }
];

function setMessage(text, type = "success") {
  message.textContent = text;
  message.className = `message show ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

function resetResults() {
  cards.innerHTML = "";
  resultsBox.classList.remove("has-results");
  resultsBox.classList.add("empty");
  filterChip.classList.add("hidden");
  filterChip.textContent = "";
}

function svgData(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function cleanTitle(title) {
  return String(title || "Gift Idea").replace(/\s+/g, " ").trim();
}

function cleanJewelleryTitle(title) {
  const lower = cleanTitle(title).toLowerCase();
  if (lower.includes("bracelet")) return "Gold & Silver Bracelet";
  if (lower.includes("micropave")) return "Gold Petite Ring";
  if (lower.includes("princess")) return "White Gold Princess Ring";
  if (lower.includes("rose gold")) return "Rose Gold Earrings";
  return cleanTitle(title);
}

function backupImage(title, interest) {
  const safeTitle = cleanTitle(title).replace(/&/g, "and");
  const safeInterest = cleanTitle(interest).replace(/&/g, "and");
  return svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="520" height="360" viewBox="0 0 520 360"><rect width="520" height="360" rx="28" fill="#fff7fa"/><circle cx="260" cy="130" r="62" fill="#ffe6ef"/><text x="260" y="150" text-anchor="middle" font-family="Arial" font-size="54" fill="#dc477b">🎁</text><text x="260" y="238" text-anchor="middle" font-family="Arial" font-size="24" font-weight="700" fill="#51313e">${safeTitle}</text><text x="260" y="275" text-anchor="middle" font-family="Arial" font-size="16" fill="#7a6470">${safeInterest}</text></svg>`);
}

function removeDuplicates(products) {
  const seen = new Set();
  return products.filter(product => {
    const key = `${cleanTitle(product.title).toLowerCase()}|${product.image}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function rotateByAge(products, age) {
  if (!products.length) return products;
  const offset = ageOffsets[age] || 0;
  const rotation = offset % products.length;
  return [...products.slice(rotation), ...products.slice(0, rotation)];
}

function filterByBudget(products, budget) {
  return products.filter(product => Number(product.price) <= budget);
}

function filterByRules(products, interest, age) {
  return products.filter(product => {
    const title = cleanTitle(product.title).toLowerCase();

    if (interest === "Jewellery" && age === "10-15") {
      if (title.includes("ring")) return false;
    }

    if (interest === "Fashion") {
      if (title.includes("sneaker") || title.includes("trainer") || title.includes("running") || title.includes("basketball") || title.includes("shoe")) return false;
      if ((age === "21-30" || age === "31-45" || age === "46+") && (title.includes("kid") || title.includes("baby") || title.includes("girl") || title.includes("frock"))) return false;
    }

    if (interest === "Sports") {
      if (title.includes("dress") || title.includes("blouse") || title.includes("lipstick") || title.includes("mascara") || title.includes("heel")) return false;
    }

    if (interest === "Beauty & Care" && age === "10-15") {
      if (title.includes("perfume") || title.includes("foundation")) return false;
    }

    return true;
  });
}

function takeByAge(products, age, interest) {
  if (interest === "Jewellery" && age === "10-15") return products.slice(0, 3);
  if (age === "10-15") return products.slice(0, 3);
  if (age === "16-20") return products.slice(0, 4);
  return products.slice(0, 6);
}

async function fetchCategory(category, interest) {
  const response = await fetch(`https://dummyjson.com/products/category/${category}`);
  if (!response.ok) throw new Error("API request failed");
  const data = await response.json();

  return (data.products || [])
    .map(product => ({
      title: cleanTitle(product.title),
      price: Number(product.price || 25),
      image: product.thumbnail || product.images?.[0] || "",
      category: interest
    }))
    .filter(product => product.title && product.image);
}

async function fetchJewelleryFromOldApi(age) {
  if (age === "10-15") return childJewellery;

  const response = await fetch("https://fakestoreapi.com/products/category/jewelery");
  if (!response.ok) throw new Error("Jewellery API request failed");
  const data = await response.json();

  return (data || [])
    .map(product => ({
      title: cleanJewelleryTitle(product.title),
      price: Number(product.price || 20),
      image: product.image,
      category: "Jewellery"
    }))
    .filter(product => product.title && product.image);
}

async function fetchProducts(age, interest) {
  if (interest === "Jewellery") {
    try {
      return await fetchJewelleryFromOldApi(age);
    } catch (error) {
      return age === "10-15" ? childJewellery : jewelleryBackup;
    }
  }

  const categories = apiEndpoints[interest] || [];
  const results = [];

  for (const category of categories) {
    try {
      results.push(...await fetchCategory(category, interest));
    } catch (error) {}
  }

  return results;
}

function buildProducts(apiProducts, age, interest, occasion, budget) {
  let products = removeDuplicates(apiProducts);
  products = filterByRules(products, interest, age);
  products = filterByBudget(products, budget);
  products = rotateByAge(products, age);
  products = takeByAge(products, age, interest);

  return products.map(product => ({
    title: product.title,
    price: Number(product.price),
    image: product.image,
    category: interest,
    age,
    occasion,
    description: `A thoughtful ${occasion.toLowerCase()} gift idea for age group ${age}.`
  }));
}

function showNoResults() {
  cards.innerHTML = "";
  resultsBox.classList.remove("has-results");
  resultsBox.classList.add("empty");
  filterChip.classList.add("hidden");
  filterChip.textContent = "";
  document.getElementById("emptyState").innerHTML = `
    <div class="empty-icon"><span class="gift-icon big" aria-hidden="true"></span></div>
    <h3>No matching gifts found</h3>
    <p>Try increasing the budget or choosing another interest.</p>
  `;
}

function restoreEmptyState() {
  document.getElementById("emptyState").innerHTML = `
    <div class="empty-icon"><span class="gift-icon big" aria-hidden="true"></span></div>
    <h3>Your suggested gifts will appear here</h3>
    <p>Fill in your preferences and click “Suggest Gift” to get started.</p>
  `;
}

function renderProducts(products, interest) {
  cards.innerHTML = "";

  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "gift-card";
    card.innerHTML = `
      <div class="gift-image"><img src="${product.image}" alt="${product.title}" loading="lazy"></div>
      <span class="tag">${product.category}</span>
      <h3>${product.title}</h3>
      <p>${product.description}</p>
      <div class="info-grid">
        <div class="info-box">Price<strong>$${Number(product.price).toFixed(2)}</strong></div>
        <div class="info-box">Category<strong>${product.category}</strong></div>
        <div class="info-box">Age<strong>${product.age}</strong></div>
        <div class="info-box">Occasion<strong>${product.occasion}</strong></div>
      </div>
    `;

    card.querySelector("img").addEventListener("error", event => {
      event.target.src = backupImage(product.title, interest);
    });

    cards.appendChild(card);
  });

  resultsBox.classList.add("has-results");
  resultsBox.classList.remove("empty");
  filterChip.textContent = `Interest: ${interest} ×`;
  filterChip.classList.remove("hidden");
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  restoreEmptyState();

  const age = document.getElementById("age").value;
  const interest = document.getElementById("interest").value;
  const occasion = document.getElementById("occasion").value;
  const budget = Number(document.getElementById("budget").value);

  if (!age || !interest || !occasion || !budget) {
    resetResults();
    setMessage("Please fill in age, interest, occasion, and budget.", "error");
    return;
  }

  if (budget <= 0) {
    resetResults();
    setMessage("Please enter a valid budget greater than 0.", "error");
    return;
  }

  setMessage("Loading gift suggestions from the API...", "success");

  try {
    const apiProducts = await fetchProducts(age, interest);
    const products = buildProducts(apiProducts, age, interest, occasion, budget);

    if (!products.length) {
      showNoResults();
      setMessage("No matching gifts found within this budget.", "error");
      document.getElementById("results-section").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    renderProducts(products, interest);
    setMessage(`Found ${products.length} gift suggestion(s) for age ${age}.`, "success");
    document.getElementById("results-section").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    showNoResults();
    setMessage("Failed to fetch gift data. Please check your internet connection and try again.", "error");
  }
});

clearBtn.addEventListener("click", () => {
  form.reset();
  clearMessage();
  restoreEmptyState();
  resetResults();
});

filterChip.addEventListener("click", () => {
  document.getElementById("interest").value = "";
  clearMessage();
  restoreEmptyState();
  resetResults();
});

function setActiveNav(id) {
  navLinks.forEach(nav => nav.classList.toggle("active", nav.getAttribute("href") === `#${id}`));
}

navLinks.forEach(link => link.addEventListener("click", () => setActiveNav(link.getAttribute("href").replace("#", ""))));

const scrollSections = ["home", "explore", "contact"].map(id => document.getElementById(id)).filter(Boolean);

function updateNavOnScroll() {
  const point = window.scrollY + 150;
  let current = "home";

  scrollSections.forEach(section => {
    if (point >= section.offsetTop) current = section.id;
  });

  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120) current = "contact";
  setActiveNav(current);
}

window.addEventListener("scroll", updateNavOnScroll, { passive: true });
window.addEventListener("load", updateNavOnScroll);

document.getElementById("budget").addEventListener("keyup", () => {
  if (Number(document.getElementById("budget").value) > 5000) {
    setMessage("Try a smaller budget to get more realistic suggestions.", "error");
  }
});

document.getElementById("interest").addEventListener("change", () => clearMessage());

document.querySelector(".hero-card").addEventListener("dblclick", () => {
  document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
});
