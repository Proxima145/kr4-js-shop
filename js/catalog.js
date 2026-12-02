const catalog = document.querySelector("[data-catalog]");

if (catalog) {
  const search = document.querySelector("#catalog-search");
  const category = document.querySelector("#catalog-category");
  const sort = document.querySelector("#catalog-sort");
  const available = document.querySelector("#catalog-available");
  const grid = document.querySelector("#product-grid");
  const count = document.querySelector("#product-count");
  const empty = document.querySelector("#catalog-empty");
  const cartMessage = document.querySelector("#catalog-cart-message");

  function makeCard(product) {
    const card = document.createElement("article");
    card.classList.add("product-card");
    card.dataset.productId = product.id;

    const href = `product.html#${product.slug}`;
    const photoLink = document.createElement("a");
    photoLink.classList.add("product-card__media");
    photoLink.href = href;
    photoLink.setAttribute("aria-label", `Смотреть ${product.title}`);
    const photo = document.createElement("img");
    photo.src = product.image;
    photo.alt = product.alt;
    photo.width = 510;
    photo.height = 510;
    photo.loading = "lazy";
    if (product.responsiveImage) {
      photo.srcset = product.responsiveImage;
      photo.sizes = "(min-width: 68rem) 290px, (min-width: 38rem) 44vw, 92vw";
    }
    photoLink.append(photo);

    const body = document.createElement("div");
    body.classList.add("product-card__body");
    const kind = document.createElement("p");
    kind.classList.add("product-card__kind");
    kind.textContent = categoryNames[product.category];
    const title = document.createElement("h3");
    title.textContent = product.title;
    const description = document.createElement("p");
    description.classList.add("product-card__description");
    description.textContent = product.description;
    const status = document.createElement("p");
    status.classList.add("product-card__kind");
    status.textContent = `${getProductStatus(product)} · Рейтинг ${product.rating.toLocaleString("ru-RU")} из 5`;

    const bottom = document.createElement("div");
    bottom.classList.add("product-card__bottom");
    const price = document.createElement("span");
    price.classList.add("product-card__price");
    price.textContent = formatPrice(calculateFinalPrice(product.price, product.discountPercent));
    if (product.discountPercent) {
      const old = document.createElement("del");
      old.classList.add("old-price");
      old.textContent = formatPrice(product.price);
      price.prepend(old);
    }
    const details = document.createElement("a");
    details.classList.add("text-link");
    details.href = href;
    details.textContent = "Подробнее";
    details.setAttribute("aria-label", `Подробнее о товаре «${product.title}»`);
    bottom.append(price, details);

    const button = document.createElement("button");
    button.classList.add("button", "button--outline", "product-card__cart");
    button.type = "button";
    button.dataset.addToCart = product.id;
    button.disabled = !product.isAvailable;
    button.textContent = product.isAvailable ? "В корзину" : "Нет в наличии";
    button.setAttribute("aria-label", `В корзину — ${product.title}`);
    body.append(kind, title, description, status, bottom, button);
    card.append(photoLink, body);
    return card;
  }

  function updateCatalog() {
    let items = filterProductsByCategory(searchProducts(products, search.value), category.value);
    if (available.checked) items = getAvailableProducts(items);
    if (sort.value === "title") {
      items = [...items].sort((a, b) => a.title.localeCompare(b.title, "ru"));
    } else if (sort.value) {
      items = sortProductsByPrice(items, sort.value);
    }
    grid.replaceChildren();
    grid.append(...items.map(makeCard));
    empty.hidden = items.length > 0;
    count.textContent = `Найдено изделий — ${items.length}`;
  }

  search.addEventListener("input", updateCatalog);
  [category, sort, available].forEach((control) => control.addEventListener("change", updateCatalog));
  document.querySelector("#catalog-reset").addEventListener("click", () => {
    search.value = "";
    category.value = "all";
    sort.value = "";
    available.checked = false;
    updateCatalog();
    search.focus();
  });
  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-to-cart]");
    if (!button) return;
    const product = findProductById(products, button.dataset.addToCart);
    if (addToCart(product.id)) {
      cartMessage.textContent = `${product.title} · в корзине ${cartQuantity(product.id)} шт.`;
    } else {
      cartMessage.textContent = "В корзине уже 99 единиц этого изделия.";
    }
  });
  updateCatalog();
}
