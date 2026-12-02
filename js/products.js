const rubles = new Intl.NumberFormat("ru-RU", {
  style: "currency", currency: "RUB", maximumFractionDigits: 2, minimumFractionDigits: 0,
});

function formatPrice(price) {
  return rubles.format(price);
}

function calculateDiscount(price, discountPercent) {
  return Math.round(price * discountPercent) / 100;
}

function calculateFinalPrice(price, discountPercent) {
  return Math.round((price - calculateDiscount(price, discountPercent)) * 100) / 100;
}

function getProductStatus(product) {
  return product.isAvailable ? "В наличии" : "Нет в наличии";
}

function createProductSummary(product) {
  return `${product.title} · ${formatPrice(calculateFinalPrice(product.price, product.discountPercent))} · ${getProductStatus(product)}`;
}

function normalizeText(text) {
  return text.trim().toLocaleLowerCase("ru").replaceAll("ё", "е");
}

function getProductTitles(items) {
  return items.map(({ title }) => title);
}

function getAvailableProducts(items) {
  return items.filter(({ isAvailable }) => isAvailable);
}

function searchProducts(items, query) {
  const search = normalizeText(query);
  return items.filter(({ title }) => normalizeText(title).includes(search));
}

function filterProductsByCategory(items, category) {
  return category === "all" ? items : items.filter((product) => product.category === category);
}

function sortProductsByPrice(items, direction) {
  const sign = direction === "desc" ? -1 : 1;
  return [...items].sort((a, b) => sign * (a.price - b.price));
}

function findProductById(items, id) {
  return items.find((product) => product.id === Number(id));
}

function calculateTotalPrice(items) {
  return items.reduce((total, { price }) => total + price, 0);
}

function countAvailableProducts(items) {
  return getAvailableProducts(items).length;
}

function calculateAveragePrice(items) {
  return items.length ? calculateTotalPrice(items) / items.length : 0;
}
