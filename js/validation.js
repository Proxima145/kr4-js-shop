const orderForm = document.querySelector("#order-form");

if (orderForm) {
  const nameInput = orderForm.elements.customer_name;
  const email = orderForm.elements.email;
  const phone = orderForm.elements.phone;
  const productSelect = orderForm.elements.product;
  const consent = orderForm.elements.consent;
  const summary = orderForm.querySelector("#cart-order-summary");
  const status = document.querySelector("#order-status");
  const submit = orderForm.querySelector("button[type=submit]");
  const params = new URLSearchParams(location.search);
  const cartOrder = params.get("cart") === "1";
  const lines = cartOrder ? getCartLines() : [];
  const fromCart = lines.length > 0;
  const fields = [nameInput, email, phone, productSelect, consent];

  for (const product of getAvailableProducts(products)) {
    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = product.title;
    productSelect.append(option);
  }
  const requested = findProductById(products, params.get("product"));
  if (requested?.isAvailable) productSelect.value = String(requested.id);

  if (fromCart) {
    productSelect.closest(".order-form__field").hidden = true;
    productSelect.required = false;
    summary.hidden = false;
    const total = cartTotals(lines).total;
    summary.textContent = `${lines.map(({ product, quantity }) => `${product.title} × ${quantity}`).join(", ")} · ${formatPrice(total)}`;
  } else if (cartOrder) {
    status.textContent = "Корзина пуста. Можно выбрать изделие прямо в форме.";
  }

  function getError(field) {
    if (field === nameInput && nameInput.value.trim().length < 2) return "Введи имя из двух или более символов.";
    if (field === email && (!email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value))) return "Введи почту в формате name@example.ru.";
    if (field === phone) {
      const digits = phone.value.replace(/\D/g, "");
      if (!/^\+?[\d\s()\-]+$/.test(phone.value.trim()) || digits.length < 10 || digits.length > 15) {
        return "Введи номер телефона с 10–15 цифрами.";
      }
    }
    if (field === productSelect && !fromCart && !findProductById(products, productSelect.value)?.isAvailable) return "Выбери изделие.";
    if (field === consent && !consent.checked) return "Отметь согласие для проверки формы.";
    return "";
  }

  function validate(field) {
    const error = getError(field);
    document.getElementById(`${field.id}-error`).textContent = error;
    if (error) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !error;
  }

  for (const field of fields) {
    field.addEventListener("input", () => {
      if (!status.classList.contains("order-status--pending")) status.textContent = "";
      if (field.hasAttribute("aria-invalid")) validate(field);
    });
  }

  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const invalid = fields.filter((field) => !validate(field));
    if (invalid.length) {
      status.textContent = "Проверь выделенные поля.";
      invalid[0].focus();
      return;
    }
    const orderTitle = fromCart ? "Заявка на товары из корзины" : findProductById(products, productSelect.value).title;
    const customer = nameInput.value.trim();
    submit.disabled = true;
    status.classList.add("order-status--pending");
    status.textContent = "Подготавливаем учебную заявку…";
    setTimeout(() => {
      orderForm.reset();
      if (fromCart) {
        cart.clear();
        activePromo = false;
        writeCart();
        orderForm.hidden = true;
      }
      status.classList.remove("order-status--pending");
      status.textContent = `${customer}, заявка готова. ${orderTitle}. Это учебная форма, данные никуда не отправлены.`;
      status.focus();
      submit.disabled = false;
    }, 350);
  });
}
