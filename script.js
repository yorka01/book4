const books = [
  {id:"gatsby",title:"The Great Gatsby",author:"F. Scott Fitzgerald",category:"Fiction",label:"A timeless classic",price:75000,image:"https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=500&q=85",description:"A classic story of ambition, love and the American Dream."},
  {id:"1984",title:"1984",author:"George Orwell",category:"Fiction",label:"Thought-provoking",price:85000,image:"https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=85",description:"A powerful novel about freedom, truth and surveillance."},
  {id:"atomic",title:"Atomic Habits",author:"James Clear",category:"Personal growth",label:"Build better habits",price:120000,image:"https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=500&q=85",description:"Small changes, remarkable results: a practical guide to habits."},
  {id:"alchemist",title:"The Alchemist",author:"Paulo Coelho",category:"Fiction",label:"Follow your dream",price:90000,image:"https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=500&q=85",description:"An inspiring journey about dreams, purpose and discovery."},
  {id:"norwegian",title:"Norwegian Wood",author:"Haruki Murakami",category:"Fiction",label:"A moving story",price:110000,image:"image2.png",description:"A reflective story about memory, love and growing up."},
  {id:"psychology",title:"The Psychology of Money",author:"Morgan Housel",category:"Mind & money",label:"Rethink wealth",price:100000,image:"image1.png",description:"Timeless lessons on wealth, behavior and financial decisions."}
];

const GOOGLE_FORM = {
  actionUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeoGuKpRGp2eyYY9ehqpQ_6dLLz76vI3TN_iZ8EyRIZu9JKzw/formResponse",
  fields: {
    name: "entry.1821546172",
    phone: "entry.1703194960",
    email: "entry.1993734031",
    books: "entry.262611365",
    quantity: "entry.1878884764",
    address: "entry.2119240986"
  }
};

const money = n => new Intl.NumberFormat("en-US").format(n) + " UZS";
let cart = JSON.parse(localStorage.getItem("bookpoint-cart") || "{}");
const grid = document.getElementById("product-grid");

function renderBooks(filter = "All") {
  grid.innerHTML = books.filter(b => filter === "All" || b.category === filter).map(b => `
    <article class="product-card">
      <div class="book-art"><span class="book-tag">${b.label}</span><img src="${b.image}" alt="Decorative book image for ${b.title}" loading="lazy"></div>
      <div class="product-info"><span class="product-category">${b.category}</span>
      <div class="product-title-row"><div><div class="product-title">${b.title}</div><p class="product-author">${b.author}</p></div><span class="product-price">${money(b.price)}</span></div>
      <p class="product-author">${b.description}</p><button class="add-button" data-add="${b.id}">＋ ADD TO BAG</button></div>
    </article>`).join("");
}

function saveCart() {
  localStorage.setItem("bookpoint-cart", JSON.stringify(cart));
  renderCart();
}

function cartLines() {
  return Object.entries(cart)
    .filter(([id, q]) => q > 0)
    .map(([id, q]) => ({ book: books.find(b => b.id === id), q }))
    .filter(x => x.book);
}

function total() {
  return cartLines().reduce((s, x) => s + x.book.price * x.q, 0);
}

function renderCart() {
  const lines = cartLines();
  document.getElementById("cart-count").textContent = lines.reduce((s, x) => s + x.q, 0);
  document.getElementById("cart-total").textContent = money(total());
  document.getElementById("form-total").textContent = money(total());
  document.getElementById("cart-items").innerHTML = lines.length
    ? lines.map(({ book, q }) => `
      <div class="cart-row"><div><strong>${book.title}</strong><small>${money(book.price)} each</small></div><div class="quantity-controls"><button data-change="${book.id}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${q}</span><button data-change="${book.id}" data-delta="1" aria-label="Increase quantity">+</button></div></div>`).join("")
    : '<p class="empty-cart">Your bag is waiting for a good story.</p>';
}

function show(id) {
  document.getElementById(id).hidden = false;
  document.body.style.overflow = "hidden";
}

function hide(id) {
  document.getElementById(id).hidden = true;
  document.body.style.overflow = "";
}

document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    cart[add.dataset.add] = (cart[add.dataset.add] || 0) + 1;
    saveCart();
    add.textContent = "✓ ADDED";
    setTimeout(() => add.textContent = "＋ ADD TO BAG", 900);
  }
  const change = e.target.closest("[data-change]");
  if (change) {
    const id = change.dataset.change;
    cart[id] = (cart[id] || 0) + Number(change.dataset.delta);
    if (cart[id] <= 0) delete cart[id];
    saveCart();
  }
  const filter = e.target.closest("[data-filter]");
  if (filter) {
    document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x === filter));
    renderBooks(filter.dataset.filter);
  }
});

document.getElementById("open-cart").onclick = () => show("cart-overlay");
document.getElementById("close-cart").onclick = () => hide("cart-overlay");
document.getElementById("close-order").onclick = () => hide("order-modal");
document.getElementById("cart-overlay").addEventListener("click", e => { if (e.target.id === "cart-overlay") hide("cart-overlay"); });
document.getElementById("order-modal").addEventListener("click", e => { if (e.target.id === "order-modal") hide("order-modal"); });

document.getElementById("checkout-button").onclick = () => {
  if (!cartLines().length) {
    alert("Please add a book to your bag first.");
    return;
  }
  hide("cart-overlay");
  document.getElementById("order-form").hidden = false;
  document.getElementById("order-success").hidden = true;
  show("order-modal");
};

document.getElementById("order-form").addEventListener("submit", async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const lines = cartLines();

  try {
    for (const { book, q } of lines) {
      const formData = new URLSearchParams();
      formData.append(GOOGLE_FORM.fields.name, data.name);
      formData.append(GOOGLE_FORM.fields.phone, data.phone);
      formData.append(GOOGLE_FORM.fields.email, data.email || "");
      formData.append(GOOGLE_FORM.fields.books, book.title);
      formData.append(GOOGLE_FORM.fields.quantity, String(q));
      formData.append(GOOGLE_FORM.fields.address, data.note ? `${data.address} (Note: ${data.note})` : data.address);

      await fetch(GOOGLE_FORM.actionUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString()
      });
    }

    const order = {
      orderId: "BP-" + Date.now(),
      createdAt: new Date().toISOString(),
      customer: data,
      items: lines.map(({ book, q }) => ({ title: book.title, quantity: q, unitPrice: book.price })),
      total: total()
    };
    const saved = JSON.parse(localStorage.getItem("bookpoint-orders") || "[]");
    saved.push(order);
    localStorage.setItem("bookpoint-orders", JSON.stringify(saved));

    e.target.hidden = true;
    document.getElementById("order-success").hidden = false;
    cart = {};
    saveCart();
  } catch (err) {
    alert("The order could not be sent. Please try again. " + err.message);
  }
});

document.getElementById("finish-order").onclick = () => {
  hide("order-modal");
  document.getElementById("order-form").reset();
};

document.getElementById("year").textContent = new Date().getFullYear();
renderBooks();
renderCart();