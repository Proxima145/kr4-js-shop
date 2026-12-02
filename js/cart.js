const cartKey = "sloy-kr4-cart-v1";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey));
    if (!Array.isArray(saved)) return new Map();
    return new Map(saved.filter((item) => {
      if (!Array.isArray(item)) return false;
      const [id, quantity] = item;
      return Number.isInteger(id) && findProductById(products, id)?.isAvailable
        && Number.isInteger(quantity) && quantity > 0 && quantity <= 99;
    }));
  } catch {
    return new Map();
  }
}

const cart = readCart();
let activePromo = false;
try { activePromo = localStorage.getItem(cartKey + "-promo") === "SLOY10"; } catch {}

function writeCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify([...cart]));
    localStorage.setItem(cartKey + "-promo", activePromo ? "SLOY10" : "");
  } catch {
    // The cart remains usable in this tab when storage is disabled.
  }
  updateCartBadge();
}

function cartQuantity(id) {
  return cart.get(id) ?? 0;
}

function setQuantity(id, quantity) {
  if (!findProductById(products, id)?.isAvailable || !Number.isInteger(quantity) || quantity > 99) return false;
  if (quantity > 0) cart.set(id, quantity);
  else cart.delete(id);
  writeCart();
  return true;
}

function addToCart(id) {
  return setQuantity(id, cartQuantity(id) + 1);
}

function updateCartBadge() {
  const quantity = [...cart.values()].reduce((total, value) => total + value, 0);
  document.querySelectorAll("[data-cart-count]").forEach((element) => { element.textContent = quantity; });
}

function getCartLines() {
  return [...cart].map(([id, quantity]) => ({ product: findProductById(products, id), quantity }));
}

function cartTotals(lines) {
  const subtotal = lines.reduce((sum, { product, quantity }) => {
    const unitPrice = calculateFinalPrice(product.price, product.discountPercent);
    return sum + Math.round(unitPrice * 100) * quantity;
  }, 0) / 100;
  const discount = activePromo ? calculateDiscount(subtotal, 10) : 0;
  return { subtotal, discount, total: Math.round((subtotal - discount) * 100) / 100 };
}

const cartPage = document.querySelector("[data-cart-page]");
if (cartPage) {
  const list = document.querySelector("#cart-items");
  const empty = document.querySelector("#cart-empty");
  const checkout = document.querySelector("#cart-checkout");
  const promo = document.querySelector("#promo-code");
  const promoMessage = document.querySelector("#promo-message");
  const notice = document.querySelector("#cart-notice");

  function renderCart() {
    const lines = getCartLines();
    list.replaceChildren();
    for (const { product, quantity } of lines) {
      const line = document.createElement("li");
      line.classList.add("cart-line");
      line.dataset.id = product.id;
      const title = document.createElement("a");
      title.classList.add("text-link");
      title.href = `product.html#${product.slug}`;
      title.textContent = product.title;
      const price = document.createElement("span");
      price.textContent = formatPrice(calculateFinalPrice(product.price, product.discountPercent) * quantity);
      const label = document.createElement("label");
      label.textContent = "Кол-во";
      const input = document.createElement("input");
      input.type = "number";
      input.min = 1;
      input.max = 99;
      input.value = quantity;
      input.setAttribute("aria-label", `Количество — ${product.title}`);
      label.append(input);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.classList.add("button", "button--outline");
      remove.dataset.remove = product.id;
      remove.textContent = "Убрать";
      remove.setAttribute("aria-label", `Убрать — ${product.title}`);
      line.append(title, label, price, remove);
      list.append(line);
    }
    empty.hidden = lines.length > 0;
    checkout.hidden = lines.length === 0;
    const { subtotal, discount, total } = cartTotals(lines);
    document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
    document.querySelector("#cart-discount").textContent = formatPrice(discount);
    document.querySelector("#cart-total").textContent = formatPrice(total);
  }

  list.addEventListener("change", (event) => {
    const input = event.target.closest('input[type="number"]');
    if (!input) return;
    const id = Number(input.closest(".cart-line").dataset.id);
    if (!input.validity.valid || !input.value || !setQuantity(id, input.valueAsNumber)) {
      input.value = cartQuantity(id);
      notice.textContent = "Укажи целое число от 1 до 99.";
      return;
    }
    renderCart();
    list.querySelector(`[data-id="${id}"] input`).focus();
    notice.textContent = "Количество обновлено.";
  });
  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove]");
    if (!button) return;
    const product = findProductById(products, button.dataset.remove);
    const line = button.closest(".cart-line");
    const focusId = (line.nextElementSibling ?? line.previousElementSibling)?.dataset.id;
    setQuantity(product.id, 0);
    renderCart();
    const next = focusId ? list.querySelector(`[data-remove="${focusId}"]`) : empty.querySelector("a");
    next.focus();
    notice.textContent = `${product.title} убрано из корзины.`;
  });
  document.querySelector("#promo-form").addEventListener("submit", (event) => {
    event.preventDefault();
    activePromo = promo.value.trim().toUpperCase() === "SLOY10";
    promoMessage.textContent = activePromo ? "Промокод применён. Скидка 10%." : "Промокод не распознан.";
    writeCart();
    renderCart();
  });
  if (activePromo) {
    promo.value = "SLOY10";
    promoMessage.textContent = "Промокод применён. Скидка 10%.";
  }
  renderCart();
}

updateCartBadge();
