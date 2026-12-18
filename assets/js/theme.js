(function () {
    const STORAGE_KEY = "yasnyy_theme";
    const root = document.documentElement;
    const toggle = document.getElementById("theme-toggle");
    const logos = document.querySelectorAll("header > a > img");
    const sunIcon = toggle ? toggle.querySelector('[data-theme-icon="sun"]') : null;
    const moonIcon = toggle ? toggle.querySelector('[data-theme-icon="moon"]') : null;
    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
        console.error("Не вдалося прочитати тему з localStorage.", error);
    }

    const prefersDark =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme =
        savedTheme === "dark" || savedTheme === "light"
            ? savedTheme
            : prefersDark
              ? "dark"
              : "light";

    function applyTheme(theme, shouldSave) {
        const isDark = theme === "dark";
        root.classList.toggle("dark", isDark);
        root.style.colorScheme = isDark ? "dark" : "light";

        logos.forEach((logo) => {
            logo.src = isDark ? "assets/icons/logo-white.svg" : "assets/icons/logo.svg";
        });

        if (toggle) {
            toggle.setAttribute("aria-pressed", String(isDark));
            toggle.setAttribute(
                "aria-label",
                isDark ? "Перемкнути на світлу тему" : "Перемкнути на темну тему"
            );
        }
        if (sunIcon) sunIcon.classList.toggle("hidden", isDark);
        if (moonIcon) moonIcon.classList.toggle("hidden", !isDark);

        if (shouldSave) {
            try {
                localStorage.setItem(STORAGE_KEY, theme);
            } catch (error) {
                console.error("Не вдалося зберегти тему в localStorage.", error);
            }
        }
    }

    applyTheme(initialTheme, false);

    if (toggle) {
        toggle.addEventListener("click", function () {
            applyTheme(root.classList.contains("dark") ? "light" : "dark", true);
        });
    }
})();
