const menuButton = document.querySelector(".site-header__menu");
const siteNav = document.querySelector("#site-nav");
const mobileMenu = matchMedia("(width < 48rem)");

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  siteNav.hidden = mobileMenu.matches && !open;
}

function syncMenu() {
  const restoreFocus = mobileMenu.matches && siteNav.contains(document.activeElement);
  menuButton.hidden = !mobileMenu.matches;
  setMenu(false);
  if (restoreFocus) menuButton.focus();
}

if (menuButton && siteNav) {
  syncMenu();
  mobileMenu.addEventListener("change", syncMenu);
  menuButton.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") !== "true");
  });
  document.querySelector(".site-header").addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menuButton.focus();
    }
  });
}

document.querySelectorAll(".order-dialog").forEach((formPanel) => {
  formPanel.addEventListener("close", () => formPanel.nextElementSibling?.focus());
});


const practice = document.querySelector("#practice-check");
if (practice) {
  const sample = sortProductsByPrice(filterProductsByCategory(searchProducts(products, "о"), "drinks"), "asc");
  practice.textContent = `Всего ${products.length}, в наличии ${countAvailableProducts(products)}. Средняя цена — ${formatPrice(calculateAveragePrice(products))}. ${createProductSummary(products[0])}`;
  practice.closest("details").addEventListener("toggle", (event) => {
    if (!event.currentTarget.open) return;
    console.table(products);
    console.log("Названия", getProductTitles(products));
    console.log("Поиск, категория и сортировка", sample);
    console.log("Первый товар по ID", findProductById(products, 1));
    console.log("Общая стоимость", calculateTotalPrice(products));
  });
}
