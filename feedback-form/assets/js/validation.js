const PHONE_PATTERN = /^\+380\d{9}$/;

function setFieldState(field, errorElement, isValid, message) {
  field.classList.remove("border-red-500", "border-green-500");
  field.classList.add(isValid ? "border-green-500" : "border-red-500");
  field.setAttribute("aria-invalid", String(!isValid));
  errorElement.textContent = isValid ? "" : message;
  errorElement.hidden = isValid;
  return isValid;
}

function initializeFormValidation() {
  const form = document.getElementById("feedbackForm");
  const dialog = document.getElementById("successDialog");
  const closeButton = document.getElementById("closeSuccessDialog");
  const nameField = document.getElementById("feedback-name");
  const phoneField = document.getElementById("feedback-phone");
  const messageField = document.getElementById("feedback-message");
  const privacyField = document.getElementById("feedback-privacy");
  const submitButton = form ? form.querySelector('button[type="submit"]') : null;

  if (!(form instanceof HTMLFormElement) || !(dialog instanceof HTMLDialogElement) ||
      !(closeButton instanceof HTMLButtonElement) || !(submitButton instanceof HTMLButtonElement) ||
      !(nameField instanceof HTMLInputElement) || !(phoneField instanceof HTMLInputElement) ||
      !(messageField instanceof HTMLTextAreaElement) || !(privacyField instanceof HTMLInputElement)) {
    return;
  }

  const items = [
    {
      field: nameField,
      error: document.getElementById("username-error"),
      valid: () => Array.from(nameField.value.trim()).length >= 2,
      message: "Ім’я має містити щонайменше 2 символи.",
    },
    {
      field: phoneField,
      error: document.getElementById("phone-error"),
      valid: () => PHONE_PATTERN.test(phoneField.value.trim()),
      message: "Введіть номер у форматі +380XXXXXXXXX без пробілів.",
    },
    {
      field: messageField,
      error: document.getElementById("message-error"),
      valid: () => Array.from(messageField.value.trim()).length >= 10,
      message: "Повідомлення має містити щонайменше 10 символів.",
    },
    {
      field: privacyField,
      error: document.getElementByById("agreement-error"),
      valid: () => privacyField.checked,
      message: "Потрібно надати згоду з політикою конфіденційності.",
    },
  ];

  form.noValidate = true;
  const started = new WeakSet();

  items.forEach((item) => {
    if (!item.error) return;
    item.field.classList.remove("border-red-500", "border-green-500");
    item.error.textContent = "";
    item.error.hidden = true;
    item.field.removeAttribute("aria-invalid");

    const validate = () => setFieldState(item.field, item.error, item.valid(), item.message);
    item.field.addEventListener("blur", () => {
      started.add(item.field);
      validate();
    });
    item.field.addEventListener(item.field.type === "checkbox" ? "change" : "input", () => {
      if (started.has(item.field)) validate();
    });
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => submitButton.focus());

  form.addEventListener("submit", (event) => {
    let valid = true;
    items.forEach((item) => {
      if (!item.error) return;
      started.add(item.field);
      if (!setFieldState(item.field, item.error, item.valid(), item.message)) valid = false;
    });

    if (!valid) {
      event.preventDefault();
      const invalid = form.querySelector('[aria-invalid="true"]');
      if (invalid instanceof HTMLElement) invalid.focus();
      return;
    }

    event.preventDefault();
    dialog.showModal();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeFormValidation, { once: true });
} else {
  initializeFormValidation();
}
