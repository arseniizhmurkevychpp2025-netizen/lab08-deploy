(function () {
    const MAX_QTY = 10;
    const STORAGE_KEY = "yasnyy_cart";
    const cartButton = document.getElementById("cart-button");
    const cartCount = document.getElementById("cart-count");
    const dialog = document.createElement("dialog");
    const toast = document.createElement("div");
    let items = [];
    let cartWasLimited = false;
    let toastTimeout;

    dialog.id = "cart-dialog";
    dialog.className =
        "fixed inset-y-0 right-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-lg rounded-none border-l border-[#DEE2E6] bg-white p-0 text-[#111619] shadow-2xl backdrop:bg-[#111619]/50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#F0F6FC] sm:my-0 sm:rounded-l-2xl";
    dialog.setAttribute("aria-labelledby", "cart-title");
    dialog.innerHTML = `
        <div class="flex h-full flex-col">
            <header class="flex items-center justify-between border-b border-[#DEE2E6] p-5 dark:border-[#30363D]">
                <h2 id="cart-title" class="font-[var(--font-heading)] text-2xl font-semibold text-[#111619] dark:text-[#F0F6FC]">Ваш кошик</h2>
                <button type="button" data-cart-action="close" class="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#DEE2E6] text-2xl text-[#5C646C] transition-colors hover:border-[#00B884] hover:text-[#007B59] dark:border-[#30363D] dark:text-[#B1BAC4] dark:hover:text-[#00D69B]" aria-label="Закрити кошик">&times;</button>
            </header>
            <div data-cart-list class="flex-1 overflow-y-auto p-4"></div>
            <footer class="space-y-4 border-t border-[#DEE2E6] p-5 dark:border-[#30363D]">
                <div class="flex items-center justify-between gap-4">
                    <span class="font-medium text-[#5C646C] dark:text-[#B1BAC4]">Разом</span>
                    <output data-cart-total class="font-[var(--font-heading)] text-xl font-bold text-[#007B59] dark:text-[#00D69B]">0 грн</output>
                </div>
                <button type="button" data-cart-action="checkout" class="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#00B884] px-4 font-semibold text-[#111619] transition-colors hover:bg-[#009E71] disabled:cursor-not-allowed disabled:opacity-50">Оформити замовлення</button>
                <button type="button" data-cart-action="clear" class="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#DEE2E6] px-4 text-sm font-semibold text-[#5C646C] transition-colors hover:border-[#00B884] hover:text-[#007B59] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#30363D] dark:text-[#B1BAC4] dark:hover:text-[#00D69B]">Очистити кошик</button>
            </footer>
        </div>
    `;

    toast.className =
        "fixed bottom-4 left-1/2 z-[100] hidden max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-xl bg-[#111619] px-5 py-3 text-center text-sm font-medium text-white shadow-xl dark:border dark:border-[#30363D] dark:bg-[#1A2026] dark:text-[#F0F6FC]";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");

    document.body.append(dialog, toast);

    const cartList = dialog.querySelector("[data-cart-list]");
    const cartTotal = dialog.querySelector("[data-cart-total]");
    const clearButton = dialog.querySelector('[data-cart-action="clear"]');
    const checkoutButton = dialog.querySelector('[data-cart-action="checkout"]');

    function showToast(message) {
        toast.textContent = message;
        toast.classList.remove("hidden");
        window.clearTimeout(toastTimeout);
        toastTimeout = window.setTimeout(function () {
            toast.classList.add("hidden");
        }, 2800);
    }

    function formatPrice(price) {
        return `${Math.round(price).toLocaleString("uk-UA")} грн`;
    }

    function loadCart() {
        try {
            const storedCart = localStorage.getItem(STORAGE_KEY);
            if (storedCart === null) return [];

            const parsedCart = JSON.parse(storedCart);
            if (
                !Array.isArray(parsedCart) ||
                parsedCart.some(
                    (item) =>
                        !item ||
                        typeof item.id !== "string" ||
                        typeof item.name !== "string" ||
                        !Number.isFinite(item.price) ||
                        item.price <= 0 ||
                        !Number.isInteger(item.quantity) ||
                        item.quantity < 1 ||
                        typeof item.image !== "string"
                )
            ) {
                throw new Error("Некоректний формат збереженого кошика.");
            }
            const savedQuantity = parsedCart.reduce((total, item) => total + item.quantity, 0);
            if (savedQuantity <= MAX_QTY) return parsedCart;

            cartWasLimited = true;
            let remaining = MAX_QTY;
            return parsedCart.reduce((limitedCart, item) => {
                if (remaining === 0) return limitedCart;
                const quantity = Math.min(item.quantity, remaining);
                limitedCart.push({ ...item, quantity });
                remaining -= quantity;
                return limitedCart;
            }, []);
        } catch (error) {
            console.error("Не вдалося завантажити кошик із localStorage.", error);
            showToast("Не вдалося завантажити збережений кошик.");
            return [];
        }
    }

    function saveCart() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
            return true;
        } catch (error) {
            console.error("Не вдалося зберегти кошик у localStorage.", error);
            showToast("Не вдалося зберегти кошик у цьому браузері.");
            return false;
        }
    }

    function createQuantityButton(label, action, itemId, disabled) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.cartAction = action;
        button.dataset.cartId = itemId;
        button.textContent = label;
        button.disabled = disabled;
        button.className =
            "flex h-9 w-9 items-center justify-center rounded-lg border border-[#DEE2E6] text-lg font-semibold text-[#111619] transition-colors hover:border-[#00B884] disabled:cursor-not-allowed disabled:bg-[#F1F3F5] disabled:text-[#ADB5BD] disabled:opacity-60 dark:border-[#30363D] dark:text-[#F0F6FC] dark:hover:border-[#00B884] dark:disabled:bg-[#283236] dark:disabled:text-[#7D8590]";
        button.setAttribute("aria-label", action === "increment" ? "Збільшити кількість" : "Зменшити кількість");
        return button;
    }

    function renderCart() {
        const itemCount = items.reduce((total, item) => total + item.quantity, 0);
        const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);

        if (cartCount) {
            cartCount.textContent = String(itemCount);
            cartCount.classList.toggle("hidden", itemCount === 0);
        }

        cartList.replaceChildren();
        if (items.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "py-12 text-center text-[#5C646C] dark:text-[#B1BAC4]";
            emptyMessage.textContent = "Ваш кошик порожній";
            cartList.append(emptyMessage);
        } else {
            items.forEach((item) => {
                const article = document.createElement("article");
                article.className = "mb-3 rounded-xl border border-[#DEE2E6] bg-white p-3 dark:border-[#30363D] dark:bg-[#1A2026]";

                const itemLayout = document.createElement("div");
                itemLayout.className = "flex gap-3";

                const image = document.createElement("img");
                image.src = item.image || "assets/icons/logo.svg";
                image.alt = item.name;
                image.loading = "lazy";
                image.className = "h-20 w-20 shrink-0 rounded-lg bg-[#F4F3EF] object-contain p-2 dark:bg-[#283236]";

                const details = document.createElement("div");
                details.className = "min-w-0 flex-1";

                const title = document.createElement("h3");
                title.className = "font-semibold text-[#111619] dark:text-[#F0F6FC]";
                title.textContent = item.name;

                const unitPrice = document.createElement("p");
                unitPrice.className = "mt-1 text-sm text-[#5C646C] dark:text-[#B1BAC4]";
                unitPrice.textContent = `${formatPrice(item.price)} / шт.`;

                const controls = document.createElement("div");
                controls.className = "mt-3 flex flex-wrap items-center justify-between gap-3";

                const quantityControls = document.createElement("div");
                quantityControls.className = "flex items-center gap-2";
                quantityControls.append(
                    createQuantityButton("−", "decrement", item.id, item.quantity <= 1)
                );

                const quantity = document.createElement("span");
                quantity.className = "min-w-6 text-center text-sm font-semibold text-[#111619] dark:text-[#F0F6FC]";
                quantity.textContent = String(item.quantity);
                quantityControls.append(quantity);
                quantityControls.append(createQuantityButton("+", "increment", item.id, itemCount >= MAX_QTY));

                const lineTotal = document.createElement("p");
                lineTotal.className = "text-sm font-semibold text-[#007B59] dark:text-[#00D69B]";
                lineTotal.textContent = formatPrice(item.price * item.quantity);

                controls.append(quantityControls, lineTotal);
                details.append(title, unitPrice, controls);

                const removeButton = document.createElement("button");
                removeButton.type = "button";
                removeButton.dataset.cartAction = "remove";
                removeButton.dataset.cartId = item.id;
                removeButton.className =
                    "min-h-[40px] shrink-0 rounded-lg px-2 text-sm text-[#5C646C] transition-colors hover:text-red-700 dark:text-[#B1BAC4] dark:hover:text-red-300";
                removeButton.textContent = "Видалити";
                removeButton.setAttribute("aria-label", `Видалити ${item.name}`);

                itemLayout.append(image, details, removeButton);
                article.append(itemLayout);
                cartList.append(article);
            });
        }

        cartTotal.textContent = formatPrice(totalPrice);
        clearButton.disabled = items.length === 0;
        checkoutButton.disabled = items.length === 0;
    }

    function getCartQuantity() {
        return items.reduce((total, item) => total + item.quantity, 0);
    }

    function addItem(newItem, limitMessage) {
        if (getCartQuantity() + newItem.quantity > MAX_QTY) {
            showToast(limitMessage || "Максимальна кількість для одного замовлення — 10 шт.");
            return false;
        }

        const existingItem = items.find((item) => item.id === newItem.id);
        if (existingItem) {
            existingItem.quantity += newItem.quantity;
        } else {
            items.push(newItem);
        }
        const saved = saveCart();
        renderCart();
        showToast(saved ? "Товар додано до кошика." : "Товар додано, але кошик не збережено в браузері.");
        return true;
    }

    function parsePrice(value) {
        const normalized = String(value).replace(/\s/g, "").replace(/[^\d,.-]/g, "").replace(",", ".");
        return Number(normalized);
    }

    function addConfiguredPair() {
        const quantityInput = document.getElementById("glasses-qty");
        const materialSelect = document.getElementById("frame-material");
        const selectedLens = document.querySelector('input[name="lens-type"]:checked');
        const blueLightInput = document.getElementById("opt-bluelight");
        const engravingInput = document.getElementById("opt-engraving");
        const totalOutput = document.getElementById("total-price");

        const quantity = quantityInput ? Number(quantityInput.value) : NaN;
        const total = totalOutput ? parsePrice(totalOutput.textContent) : NaN;
        if (!Number.isInteger(quantity) || quantity <= 0 || !Number.isFinite(total) || total <= 0) {
            showToast("Перевірте кількість і підсумкову суму перед додаванням.");
            return;
        }

        if (!materialSelect || !selectedLens || !blueLightInput || !engravingInput) {
            showToast("Не вдалося зчитати параметри збірки.");
            return;
        }

        const availableQuantity = Math.max(0, MAX_QTY - getCartQuantity());
        if (quantity > availableQuantity) {
            showToast(
                availableQuantity > 0
                    ? `Можна додати ще ${availableQuantity} шт. Максимум на замовлення — 10 шт.`
                    : "Максимальна кількість для одного замовлення — 10 шт."
            );
            return;
        }

        const configuration = {
            material: materialSelect.value,
            lens: selectedLens.value,
            blueLight: blueLightInput.checked,
            engraving: engravingInput.checked,
        };
        const options = [
            blueLightInput.checked ? "Blue-Light" : "",
            engravingInput.checked ? "гравіювання" : "",
        ].filter(Boolean);
        const optionLabels = options.length > 0 ? ` · ${options.join(", ")}` : "";
        const name = `Збірка: ${materialSelect.selectedOptions[0].text} · ${selectedLens.closest("label").textContent.trim()}${optionLabels}`;
        const unitPrice = total / quantity;

        addItem({
            id: `config:${JSON.stringify(configuration)}`,
            name,
            price: unitPrice,
            quantity,
            image: "assets/images/3d-model-preview.webp",
        }, "Максимальна кількість для одного замовлення — 10 шт.");
    }

    items = loadCart();
    if (cartWasLimited) {
        const saved = saveCart();
        showToast(
            saved
                ? "Кошик обмежено до 10 товарів."
                : "Кошик обмежено до 10 товарів, але зміни не збережено в браузері."
        );
    }
    renderCart();

    if (cartButton) {
        cartButton.addEventListener("click", function () {
            dialog.showModal();
        });
    }

    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
    });

    document.addEventListener("click", function (event) {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        const catalogButton = target.closest("[data-add-to-cart]");
        if (catalogButton) {
            const price = Number(catalogButton.dataset.price);
            if (!catalogButton.dataset.addToCart || !catalogButton.dataset.name || !Number.isFinite(price) || price <= 0) {
                showToast("Не вдалося додати товар: некоректні дані.");
                return;
            }
            addItem({
                id: `frame:${catalogButton.dataset.addToCart}`,
                name: catalogButton.dataset.name,
                price,
                quantity: 1,
                image: catalogButton.dataset.image || "assets/icons/logo.svg",
            }, "Максимальна кількість для одного замовлення — 10 шт.");
            return;
        }

        if (target.closest("#add-config-to-cart")) {
            addConfiguredPair();
            return;
        }

        const actionButton = target.closest("[data-cart-action]");
        if (!actionButton) return;

        const action = actionButton.dataset.cartAction;
        const itemId = actionButton.dataset.cartId;
        if (action === "close") {
            dialog.close();
        } else if (action === "clear") {
            items = [];
            saveCart();
            renderCart();
        } else if (action === "checkout" && items.length > 0) {
            items = [];
            const saved = saveCart();
            renderCart();
            dialog.close();
            showToast(
                saved
                    ? "Замовлення оформлено! Дякуємо."
                    : "Замовлення оформлено, але не вдалося очистити кошик у браузері."
            );
        } else if (itemId) {
            const item = items.find((entry) => entry.id === itemId);
            if (!item) return;

            if (action === "increment") {
                if (getCartQuantity() >= MAX_QTY) {
                    showToast("Максимальна кількість для одного замовлення — 10 шт.");
                    return;
                }
                item.quantity += 1;
            } else if (action === "decrement" && item.quantity > 1) {
                item.quantity -= 1;
            } else if (action === "remove") {
                items = items.filter((entry) => entry.id !== itemId);
            }

            saveCart();
            renderCart();
        }
    });
})();
