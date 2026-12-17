"use strict";

const CART_STORAGE_KEY = "nike-cart";
const AUTH_TOKEN_KEY = "nike-auth-token";
const currency = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

function readCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
        if (!Array.isArray(savedCart)) {
            throw new TypeError("Saved cart data is not an array.");
        }
        return savedCart.filter(function (item) {
            return item && typeof item.id === "string" &&
                typeof item.name === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0;
        }).map(function (item) {
            return Object.assign({}, item, {
                price: Number(item.price),
                quantity: Number(item.quantity)
            });
        });
    } catch (error) {
        console.error("Could not read the saved cart.", error);
        localStorage.removeItem(CART_STORAGE_KEY);
        return [];
    }
}

let cart = readCart();

function saveCart() {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
        console.error("Could not save the cart in this browser.", error);
        window.alert("Your cart could not be saved. Check your browser storage settings.");
    }
    updateCartCount();
    renderCartPage();
    renderCheckoutSummary();
}

function updateCartCount() {
    const cartLink = document.getElementById("cart-link");
    const quantity = cart.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);

    if (cartLink) {
        cartLink.textContent = "Bag (" + quantity + ")";
        cartLink.setAttribute("aria-label", "Shopping cart, " + quantity + " items");
    }
}

function productFromButton(button) {
    return {
        id: button.dataset.productId,
        name: button.dataset.productName,
        subtitle: button.dataset.productSubtitle || "",
        price: Number(button.dataset.productPrice),
        image: button.dataset.productImage || "",
        alt: button.dataset.productAlt || button.dataset.productName
    };
}

function addToCart(button) {
    const product = productFromButton(button);
    const quantitySelect = document.getElementById("quantity");
    const quantity = quantitySelect ? Number(quantitySelect.value) : 1;
    const existingItem = cart.find(function (item) {
        return item.id === product.id;
    });

    if (!product.id || !product.name || !Number.isFinite(product.price) ||
        !Number.isInteger(quantity) || quantity < 1) {
        console.error("Could not add product because its details are invalid.", product);
        return;
    }

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push(Object.assign(product, { quantity: quantity }));
    }

    saveCart();
    const originalText = button.textContent;
    button.textContent = "Added";
    window.setTimeout(function () {
        button.textContent = originalText;
    }, 900);
}

function renderProduct(product) {
    const article = document.createElement("article");
    article.className = "product-card";
    article.dataset.category = product.category;

    const productLink = document.createElement("a");
    productLink.href = "/product/" + encodeURIComponent(product.id);

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.alt;
    productLink.appendChild(image);

    const info = document.createElement("div");
    info.className = "product-info";
    const description = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = product.name;
    const subtitle = document.createElement("p");
    subtitle.textContent = product.subtitle;
    description.append(name, subtitle);

    const price = document.createElement("strong");
    price.textContent = currency.format(product.price);
    info.append(description, price);

    const button = document.createElement("button");
    button.className = "button button-dark add-to-cart";
    button.type = "button";
    button.textContent = "Add to Cart";
    button.dataset.productId = product.id;
    button.dataset.productName = product.name;
    button.dataset.productSubtitle = product.subtitle;
    button.dataset.productPrice = product.price;
    button.dataset.productImage = product.image;
    button.dataset.productAlt = product.alt;

    article.append(productLink, info, button);
    if (Number(product.price) > 1000) {
        const badge = document.createElement("span");
        badge.className = "premium-badge";
        badge.textContent = "Premium";
        article.appendChild(badge);
    }
    return article;
}

function initializeProductListing() {
    const grid = document.querySelector(".product-grid");
    if (!grid) return;

    const count = document.getElementById("product-count");
    const loadError = document.getElementById("product-load-error");
    const searchBox = document.getElementById("search-input");
    const headerSearch = document.getElementById("header-search");
    const sortButton = document.getElementById("sort-btn");
    let products = [];
    let sortLowToHigh = true;

    function renderProducts() {
        const searchText = searchBox ? searchBox.value.trim().toLowerCase() : "";
        const checkedCategory = document.querySelector('input[name="category"]:checked');
        const category = checkedCategory ? checkedCategory.id.replace("cat-", "") : "all";
        const matchingProducts = products.filter(function (product) {
            const categoryMatches = category === "all" || product.category === category;
            const searchMatches = (product.name + " " + product.subtitle)
                .toLowerCase().includes(searchText);
            return categoryMatches && searchMatches;
        });

        grid.replaceChildren();
        matchingProducts.map(renderProduct).forEach(function (card) {
            grid.appendChild(card);
        });
        count.textContent = matchingProducts.length + " of " + products.length + " products";

        let noResults = document.getElementById("no-results");
        if (matchingProducts.length === 0) {
            if (!noResults) {
                noResults = document.createElement("p");
                noResults.id = "no-results";
                noResults.className = "no-results";
                noResults.textContent = "No products found";
                grid.parentElement.insertBefore(noResults, grid);
            }
        } else if (noResults) {
            noResults.remove();
        }
    }

    fetch("/api/products")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Product request failed with status " + response.status);
            }
            return response.json();
        })
        .then(function (productData) {
            if (!Array.isArray(productData)) {
                throw new TypeError("The product catalog must be a JSON array.");
            }
            products = productData;
            renderProducts();
        })
        .catch(function (error) {
            console.error("Unable to load products.", error);
            count.textContent = "Products unavailable";
            loadError.hidden = false;
        });

    if (searchBox) {
        searchBox.addEventListener("input", function () {
            if (headerSearch) headerSearch.value = searchBox.value;
            renderProducts();
        });
    }
    if (headerSearch) {
        headerSearch.addEventListener("input", function () {
            if (searchBox) searchBox.value = headerSearch.value;
            renderProducts();
        });
    }
    document.querySelectorAll('input[name="category"]').forEach(function (radio) {
        radio.addEventListener("change", renderProducts);
    });
    if (sortButton) {
        sortButton.addEventListener("click", function () {
            products.sort(function (first, second) {
                return sortLowToHigh
                    ? first.price - second.price
                    : second.price - first.price;
            });
            sortLowToHigh = !sortLowToHigh;
            sortButton.textContent = sortLowToHigh ? "Sort by price ↑" : "Sort by price ↓";
            renderProducts();
        });
    }
}

function initializeProductDetail() {
    const detail = document.getElementById("product-detail");
    if (!detail) return;

    fetch("/api/products/" + encodeURIComponent(detail.dataset.productId))
        .then(function (response) {
            if (!response.ok) throw new Error("Product request failed with status " + response.status);
            return response.json();
        })
        .then(function (product) {
            document.getElementById("product-breadcrumb").textContent = product.name;
            document.getElementById("detail-name").textContent = product.name;
            document.getElementById("detail-price").textContent = currency.format(product.price);
            document.getElementById("detail-description").textContent =
                product.name + " delivers comfort and a bold look for everyday movement.";
            const image = document.getElementById("detail-image");
            image.src = product.image;
            image.alt = product.alt || product.name;
            const button = document.getElementById("detail-add-to-cart");
            button.dataset.productId = product.id;
            button.dataset.productName = product.name;
            button.dataset.productSubtitle = product.subtitle || "";
            button.dataset.productPrice = product.price;
            button.dataset.productImage = product.image || "";
            button.dataset.productAlt = product.alt || product.name;
            button.disabled = false;
        })
        .catch(function (error) {
            console.error("Unable to load product details.", error);
            document.getElementById("detail-name").textContent = "Product unavailable";
            document.getElementById("detail-load-error").hidden = false;
        });
}

function renderCartPage() {
    const container = document.getElementById("cart-items");
    if (!container) return;

    container.replaceChildren();
    const emptyMessage = document.getElementById("empty-cart");
    const checkoutLink = document.getElementById("checkout-link");
    const total = cart.reduce(function (sum, item) {
        return sum + item.price * item.quantity;
    }, 0);

    if (cart.length === 0) {
        emptyMessage.hidden = false;
        checkoutLink.setAttribute("aria-disabled", "true");
        checkoutLink.classList.add("disabled");
    } else {
        emptyMessage.hidden = true;
        checkoutLink.removeAttribute("aria-disabled");
        checkoutLink.classList.remove("disabled");
    }

    cart.map(function (item) {
        const row = document.createElement("article");
        row.className = "cart-item";

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.alt || item.name;
            row.appendChild(image);
        }

        const details = document.createElement("div");
        details.className = "cart-item-details";
        const name = document.createElement("h2");
        name.textContent = item.name;
        const unitPrice = document.createElement("p");
        unitPrice.textContent = currency.format(item.price) + " each";
        details.append(name, unitPrice);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        const quantityLabel = document.createElement("label");
        quantityLabel.textContent = "Quantity";
        const quantityInput = document.createElement("input");
        quantityInput.type = "number";
        quantityInput.min = "1";
        quantityInput.max = "99";
        quantityInput.value = item.quantity;
        quantityInput.setAttribute("aria-label", "Quantity for " + item.name);
        quantityInput.addEventListener("change", function () {
            const newQuantity = Number(quantityInput.value);
            if (!Number.isInteger(newQuantity) || newQuantity < 1 || newQuantity > 99) {
                quantityInput.value = item.quantity;
                return;
            }
            cart = cart.map(function (cartItem) {
                return cartItem.id === item.id
                    ? Object.assign({}, cartItem, { quantity: newQuantity })
                    : cartItem;
            });
            saveCart();
        });
        quantityLabel.appendChild(quantityInput);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "text-button";
        removeButton.textContent = "Remove";
        removeButton.addEventListener("click", function () {
            cart = cart.filter(function (cartItem) {
                return cartItem.id !== item.id;
            });
            saveCart();
        });
        controls.append(quantityLabel, removeButton);

        const lineTotal = document.createElement("strong");
        lineTotal.className = "cart-line-total";
        lineTotal.textContent = currency.format(item.price * item.quantity);
        row.append(details, controls, lineTotal);
        return row;
    }).forEach(function (row) {
        container.appendChild(row);
    });

    document.getElementById("cart-total").textContent = currency.format(total);
}

function renderCheckoutSummary() {
    const summary = document.getElementById("checkout-summary");
    if (!summary) return;

    summary.replaceChildren();
    const total = cart.reduce(function (sum, item) {
        return sum + item.price * item.quantity;
    }, 0);
    cart.map(function (item) {
        const line = document.createElement("p");
        line.textContent = item.name + " × " + item.quantity + " — " +
            currency.format(item.price * item.quantity);
        return line;
    }).forEach(function (line) {
        summary.appendChild(line);
    });
    document.getElementById("checkout-total").textContent = currency.format(total);

    const form = document.getElementById("checkout-form");
    const emptyMessage = document.getElementById("checkout-empty");
    if (form && emptyMessage) {
        const isEmpty = cart.length === 0;
        emptyMessage.hidden = !isEmpty;
        form.querySelector('button[type="submit"]').disabled = isEmpty;
    }
}

function initializeCheckout() {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phonePattern = /^\+?[0-9][0-9\s().-]*[0-9]$/;

    function showFieldError(fieldName, message) {
        const input = document.getElementById(fieldName);
        const error = document.getElementById(fieldName + "-error");
        error.textContent = message;
        input.setAttribute("aria-invalid", message ? "true" : "false");
        return message === "";
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const phoneDigits = phone.replace(/\D/g, "");
        let valid = true;

        valid = showFieldError("name",
            document.getElementById("name").value.trim() ? "" : "Please enter your name.") && valid;
        valid = showFieldError("email",
            emailPattern.test(email) ? "" : "Enter a valid email address (for example, name@example.com).") && valid;
        valid = showFieldError("phone",
            phonePattern.test(phone) && phoneDigits.length >= 7 && phoneDigits.length <= 15
                ? ""
                : "Enter a valid phone number with 7 to 15 digits.") && valid;
        valid = showFieldError("address",
            document.getElementById("address").value.trim() ? "" : "Please enter your address.") && valid;

        if (!valid) {
            const firstInvalid = form.querySelector('[aria-invalid="true"]');
            if (firstInvalid) firstInvalid.focus();
            return;
        }

        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        const confirmation = document.getElementById("checkout-confirmation");
        if (!token) {
            confirmation.textContent = "Please sign in before placing your order.";
            window.location.href = "/login";
            return;
        }

        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-auth-token": token
            },
            body: JSON.stringify({
                items: cart.map(function (item) {
                    return { id: item.id, quantity: item.quantity };
                }),
                shippingInfo: {
                    fullName: document.getElementById("name").value.trim(),
                    email: email,
                    phone: phone,
                    address: document.getElementById("address").value.trim()
                }
            })
        })
            .then(function (response) {
                return response.json().then(function (data) {
                    if (!response.ok) throw new Error(data.message || "Order could not be placed.");
                    return data;
                });
            })
            .then(function (data) {
                confirmation.textContent = "Thank you! Order " + data.orderId + " has been placed.";
                cart = [];
                saveCart();
                form.reset();
            })
            .catch(function (error) {
                confirmation.textContent = error.message;
                console.error("Unable to place order.", error);
            })
            .finally(function () {
                submitButton.disabled = false;
            });
    });

    form.querySelectorAll("input, textarea").forEach(function (input) {
        input.addEventListener("input", function () {
            const error = document.getElementById(input.id + "-error");
            if (error && input.getAttribute("aria-invalid") === "true") {
                error.textContent = "";
                input.setAttribute("aria-invalid", "false");
            }
        });
    });
}

function initializeAuthForm() {
    const form = document.getElementById("auth-form");
    if (!form) return;

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const isRegister = form.dataset.mode === "register";
        const message = document.getElementById("auth-message");
        const payload = {
            email: document.getElementById("auth-email").value.trim(),
            password: document.getElementById("auth-password").value
        };
        if (isRegister) payload.name = document.getElementById("auth-name").value.trim();

        fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
            .then(function (response) {
                return response.json().then(function (data) {
                    if (!response.ok) throw new Error(data.message || "Authentication failed.");
                    return data;
                });
            })
            .then(function (data) {
                localStorage.setItem(AUTH_TOKEN_KEY, data.token);
                message.textContent = "Signed in successfully. Taking you to your bag...";
                window.location.href = "/cart.html";
            })
            .catch(function (error) {
                message.textContent = error.message;
            });
    });
}

document.addEventListener("click", function (event) {
    const checkoutLink = event.target.closest("#checkout-link");
    if (checkoutLink && checkoutLink.getAttribute("aria-disabled") === "true") {
        event.preventDefault();
        return;
    }

    const button = event.target.closest(".add-to-cart");
    if (button) addToCart(button);
});

updateCartCount();
initializeProductListing();
initializeProductDetail();
renderCartPage();
renderCheckoutSummary();
initializeCheckout();
initializeAuthForm();
