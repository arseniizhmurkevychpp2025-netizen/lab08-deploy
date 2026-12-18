document.addEventListener("DOMContentLoaded", () => {
    const DATA_URL = "assets/data/data.json";
    const catalogGrid = document.getElementById("catalog-grid");
    const reviewsWrapper = document.getElementById("reviews-wrapper");

    if (catalogGrid) {
        initCatalog(DATA_URL, catalogGrid);
    }

    if (reviewsWrapper) {
        initReviews(DATA_URL, reviewsWrapper);
    }
});

async function fetchSiteData(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Помилка завантаження даних (HTTP ${response.status})`);
    }
    return response.json();
}

function formatPrice(price) {
    return `${Number(price).toLocaleString("uk-UA")} грн`;
}

async function initCatalog(dataUrl, grid) {
    const materialSelect = document.getElementById("filter-material");
    const stockCheckbox = document.getElementById("filter-stock");
    const sortSelect = document.getElementById("sort-price");
    const resultsCount = document.getElementById("catalog-count");

    let allFrames = [];

    grid.innerHTML = `
        <div class="col-span-full rounded-2xl border border-[#DEE2E6] bg-white p-8 text-center text-[#5C646C] dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#B1BAC4]">
            Завантаження каталогу оправ...
        </div>
    `;

    try {
        const data = await fetchSiteData(dataUrl);
        if (!Array.isArray(data.frames)) {
            throw new Error("Некоректний формат каталогу в data.json");
        }
        allFrames = data.frames;
        renderFilteredCatalog();
    } catch (error) {
        console.error(error);
        grid.innerHTML = `
            <div class="col-span-full rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700 dark:border-red-900 dark:bg-[#2B1619] dark:text-red-300" role="alert">
                <p class="font-semibold dark:text-red-300">Не вдалося завантажити каталог оправ.</p>
                <p class="mt-1 text-sm">Перевірте, що сайт відкрито через Live Server або веб-сервер (не через file://).</p>
            </div>
        `;
        if (resultsCount) resultsCount.textContent = "Помилка завантаження";
        return;
    }

    function renderFilteredCatalog() {
        const material = materialSelect ? materialSelect.value : "all";
        const onlyInStock = stockCheckbox ? stockCheckbox.checked : false;
        const sortBy = sortSelect ? sortSelect.value : "default";

        let filtered = allFrames.filter((frame) => {
            const matchesMaterial = material === "all" || frame.material === material;
            const matchesStock = !onlyInStock || frame.inStock;
            return matchesMaterial && matchesStock;
        });

        if (sortBy === "price-asc") {
            filtered = [...filtered].sort((a, b) => a.price - b.price);
        } else if (sortBy === "price-desc") {
            filtered = [...filtered].sort((a, b) => b.price - a.price);
        }

        if (resultsCount) {
            resultsCount.textContent = `Знайдено моделей: ${filtered.length}`;
        }

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full rounded-2xl border border-[#DEE2E6] bg-white p-8 text-center text-[#5C646C] dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#B1BAC4]">
                    За обраними фільтрами моделей не знайдено. Спробуйте змінити параметри.
                </div>
            `;
            return;
        }

        grid.innerHTML = filtered
            .map(
                (frame) => `
                <article class="group flex flex-col overflow-hidden rounded-2xl border border-[#DEE2E6] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#00B884] hover:shadow-xl dark:border-[#30363D] dark:bg-[#161B22]">
                    <div class="aspect-[4/3] overflow-hidden bg-[#F4F3EF] p-4 dark:bg-[#1A2026]">
                        <a data-fancybox="collection" href="${frame.image}" class="block h-full w-full cursor-zoom-in">
                            <img class="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105" src="${frame.image}" alt="${frame.alt}" loading="lazy">
                        </a>
                    </div>
                    <div class="flex flex-1 flex-col p-5">
                        <div class="flex flex-wrap items-center gap-2">
                            ${
                                frame.inStock
                                    ? `<span class="inline-flex min-h-[32px] w-fit items-center gap-2 rounded-full bg-[#E8F7F1] px-3 text-sm font-medium text-[#007B59] dark:bg-[#12372D] dark:text-[#00D69B]"><span class="h-2 w-2 rounded-full bg-[#00B884]" aria-hidden="true"></span>В наявності</span>`
                                    : `<span class="inline-flex min-h-[32px] w-fit items-center gap-2 rounded-full bg-[#F1F3F5] px-3 text-sm font-medium text-[#5C646C] dark:bg-[#283236] dark:text-[#B1BAC4]"><span class="h-2 w-2 rounded-full bg-[#ADB5BD]" aria-hidden="true"></span>Під замовлення</span>`
                            }
                            <span class="rounded-full border border-[#DEE2E6] px-2.5 py-1 text-xs text-[#5C646C] dark:border-[#30363D] dark:text-[#B1BAC4]">${frame.materialLabel}</span>
                        </div>
                        <h2 class="mt-4 font-[var(--font-heading)] text-xl font-semibold leading-tight text-[#111619] dark:text-[#F0F6FC]">${frame.name}</h2>
                        <p class="mt-3 flex-1 text-sm leading-relaxed text-[#5C646C] dark:text-[#B1BAC4]">${frame.description}</p>
                        <div class="mt-5 flex items-end justify-between gap-3 border-t border-[#DEE2E6] pt-4 dark:border-[#30363D]">
                            <div>
                                <p class="text-xs text-[#5C646C] dark:text-[#B1BAC4]">${frame.shape} · Параметри</p>
                                <p class="mt-1 font-[var(--font-mono)] text-sm text-[#111619] dark:text-[#F0F6FC]">${frame.specs}</p>
                            </div>
                            <p class="font-[var(--font-heading)] text-xl font-semibold text-[#111619] dark:text-[#F0F6FC]">${formatPrice(frame.price)}</p>
                        </div>
                        <div class="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <button type="button" data-add-to-cart="${frame.id}" data-name="${frame.name}" data-price="${frame.price}" data-image="${frame.image}" class="flex min-h-[44px] items-center justify-center rounded-lg bg-[#00B884] px-3 text-sm font-semibold text-[#111619] transition-colors hover:bg-[#009E71] focus-visible:ring-[3px] focus-visible:ring-[#00B884]">
                                У кошик
                            </button>
                            <a class="flex min-h-[44px] items-center justify-center rounded-lg border border-[#DEE2E6] px-3 text-sm font-semibold text-[#111619] transition-colors hover:border-[#00B884] hover:text-[#007B59] dark:border-[#30363D] dark:text-[#F0F6FC] dark:hover:text-[#00D69B]" href="#configurator">
                                В 3D
                            </a>
                        </div>
                    </div>
                </article>
            `
            )
            .join("");

        if (typeof Fancybox !== "undefined") {
            Fancybox.bind('[data-fancybox="collection"]');
        }
    }

    if (materialSelect) materialSelect.addEventListener("change", renderFilteredCatalog);
    if (stockCheckbox) stockCheckbox.addEventListener("change", renderFilteredCatalog);
    if (sortSelect) sortSelect.addEventListener("change", renderFilteredCatalog);
}

async function initReviews(dataUrl, wrapper) {
    try {
        const data = await fetchSiteData(dataUrl);
        if (!Array.isArray(data.reviews)) {
            throw new Error("Некоректний формат відгуків у data.json");
        }

        wrapper.innerHTML = data.reviews
            .map(
                (review) => `
                <article class="swiper-slide rounded-2xl border border-[#DEE2E6] bg-white p-6 dark:border-[#30363D] dark:bg-[#161B22]">
                    <p class="mb-4 font-[var(--font-mono)] text-xs uppercase tracking-wider text-[#007B59] dark:text-[#00D69B]">${review.tag}</p>
                    <blockquote class="text-[#111619] dark:text-[#F0F6FC]">«${review.text}»</blockquote>
                    <p class="mt-4 text-sm font-semibold text-[#5C646C] dark:text-[#B1BAC4]">— ${review.author}</p>
                </article>
            `
            )
            .join("");

        if (document.querySelector(".reviews-swiper") && typeof Swiper !== "undefined") {
            new Swiper(".reviews-swiper", {
                slidesPerView: 1,
                spaceBetween: 24,
                loop: true,
                grabCursor: true,
                keyboard: { enabled: true },
                pagination: { el: ".reviews-pagination", clickable: true },
                navigation: { nextEl: ".reviews-next", prevEl: ".reviews-prev" },
                breakpoints: {
                    768: { slidesPerView: 2, spaceBetween: 24 },
                    1024: { slidesPerView: 3, spaceBetween: 24 },
                },
                a11y: { prevSlideMessage: "Попередній відгук", nextSlideMessage: "Наступний відгук" },
            });
        }
    } catch (error) {
        console.error(error);
        wrapper.innerHTML = `
            <p class="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-[#2B1619] dark:text-red-300" role="alert">
                Не вдалося завантажити відгуки.
            </p>
        `;
    }
}
