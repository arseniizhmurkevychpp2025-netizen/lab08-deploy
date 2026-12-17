(function () {
  const quantityInput = document.getElementById("glasses-qty");
  const frameMaterialInput = document.getElementById("frame-material");
  const lensInputs = document.querySelectorAll('input[name="lens-type"]');
  const blueLightInput = document.getElementById("opt-bluelight");
  const engravingInput = document.getElementById("opt-engraving");
  const totalPriceOutput = document.getElementById("total-price");
  const quantityError = document.getElementById("error-qty");
  if (!quantityInput || !frameMaterialInput || !lensInputs.length || !blueLightInput ||
      !engravingInput || !totalPriceOutput || !quantityError) return;

  const framePrices = { acetate: 2500, titanium: 4800, wood: 3900 };
  const lensPrices = { standard: 0, photochromic: 1800, polarized: 2200 };

  function updateTotal() {
    const rawQuantity = quantityInput.value.trim();
    const quantity = Number(rawQuantity);
    if (rawQuantity === "" || !Number.isFinite(quantity) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      quantityError.textContent = "Введіть ціле число від 1 до 10.";
      totalPriceOutput.textContent = "— грн";
      return;
    }
    quantityError.textContent = "";
    const selectedLens = Array.from(lensInputs).find((input) => input.checked);
    const framePrice = framePrices[frameMaterialInput.value];
    const lensPrice = selectedLens ? lensPrices[selectedLens.value] : undefined;
    if (!Number.isFinite(framePrice) || !Number.isFinite(lensPrice)) {
      totalPriceOutput.textContent = "— грн";
      return;
    }
    const optionsPrice = (blueLightInput.checked ? 900 : 0) + (engravingInput.checked ? 600 : 0);
    totalPriceOutput.textContent = `${((framePrice + lensPrice + optionsPrice) * quantity).toLocaleString("uk-UA")} грн`;
  }

  [quantityInput, frameMaterialInput, blueLightInput, engravingInput].concat(Array.from(lensInputs))
    .forEach((control) => {
      control.addEventListener("input", updateTotal);
      control.addEventListener("change", updateTotal);
    });
  updateTotal();
})();
