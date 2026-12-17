(function () {
  const quantityInput = document.getElementById('glasses-qty');
  const frameMaterialInput = document.getElementById('frame-material');
  const lensInputs = document.querySelectorAll('input[name="lens-type"]');
  const blueLightInput = document.getElementById('opt-bluelight');
  const engravingInput = document.getElementById('opt-engraving');
  const totalPriceOutput = document.getElementById('total-price');
  const quantityError = document.getElementById('error-qty');

  const missingElements = [];

  if (!quantityInput) missingElements.push('#glasses-qty');
  if (!frameMaterialInput) missingElements.push('#frame-material');
  if (!lensInputs.length) missingElements.push('input[name="lens-type"]');
  if (!blueLightInput) missingElements.push('#opt-bluelight');
  if (!engravingInput) missingElements.push('#opt-engraving');
  if (!totalPriceOutput) missingElements.push('#total-price');
  if (!quantityError) missingElements.push('#error-qty');

  if (missingElements.length) {
    console.error('Калькулятор окулярів не ініціалізовано. Не знайдено елементи:', missingElements.join(', '));
    return;
  }

  const framePrices = {
    acetate: 2500,
    titanium: 4800,
    wood: 3900,
  };
  const lensPrices = {
    standard: 0,
    photochromic: 1800,
    polarized: 2200,
  };

  function updateTotal() {
    const rawQuantity = quantityInput.value.trim();
    const quantity = Number(rawQuantity);

    if (
      rawQuantity === '' ||
      !Number.isFinite(quantity) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 10
    ) {
      quantityError.textContent = 'Введіть ціле число від 1 до 10.';
      totalPriceOutput.textContent = '— грн';
      return;
    }

    quantityError.textContent = '';

    const frameMaterial = frameMaterialInput.value;
    const selectedLens = Array.from(lensInputs).find(function (lensInput) {
      return lensInput.checked;
    });
    const framePrice = framePrices[frameMaterial];
    const lensPrice = selectedLens && lensPrices[selectedLens.value];

    if (!Number.isFinite(framePrice) || !Number.isFinite(lensPrice)) {
      console.error('Калькулятор окулярів не може обчислити вартість: невідомий матеріал оправи або тип лінз.');
      totalPriceOutput.textContent = '— грн';
      return;
    }

    const optionsPrice = (blueLightInput.checked ? 900 : 0) + (engravingInput.checked ? 600 : 0);
    const total = (framePrice + lensPrice + optionsPrice) * quantity;

    if (!Number.isFinite(total)) {
      console.error('Калькулятор окулярів отримав некоректну суму.');
      totalPriceOutput.textContent = '— грн';
      return;
    }

    totalPriceOutput.textContent = `${total.toLocaleString('uk-UA')} грн`;
  }

  const controls = [quantityInput, frameMaterialInput, blueLightInput, engravingInput].concat(
    Array.from(lensInputs)
  );

  controls.forEach(function (control) {
    control.addEventListener('input', updateTotal);
    control.addEventListener('change', updateTotal);
  });

  updateTotal();
})();
