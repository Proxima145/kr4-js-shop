const deliveryDialog = document.querySelector("#delivery");
if (deliveryDialog) {
  let opener;
  document.querySelectorAll("[data-dialog-open]").forEach((button) => {
    button.addEventListener("click", () => {
      opener = button;
      deliveryDialog.showModal();
      deliveryDialog.querySelector(".icon-button").focus();
    });
  });
  deliveryDialog.addEventListener("close", () => opener?.focus());
}


document.querySelectorAll(".product-view").forEach((view) => {
  const product = products.find(({ slug }) => slug === view.id);
  if (!product) return;
  const orderLink = view.querySelector('a[href="order.html"]');
  const price = view.querySelector(".product-view__price");
  price.textContent = `${formatPrice(calculateFinalPrice(product.price, product.discountPercent))} · ${getProductStatus(product)}`;
  if (product.isAvailable) orderLink.href = `order.html?product=${product.id}`;
  else orderLink.hidden = true;
});
