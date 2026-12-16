const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+380\d{9}$/;

function getRequiredElement(id) {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Required form element "#${id}" was not found.`);
  }

  return element;
}

function getFirstExistingElement(ids) {
  for (const id of ids) {
    const element = document.getElementById(id);
    if (element) {
      return element;
    }
  }

  throw new Error(`Required form element was not found. Expected one of: ${ids.join(", ")}.`);
}

function getErrorElement(field, fallbackId) {
  const describedBy = field.getAttribute("aria-describedby");

  if (describedBy) {
    for (const id of describedBy.trim().split(/\s+/)) {
      const errorElement = document.getElementById(id);
      if (errorElement) {
        return errorElement;
      }
    }
  }

  return getRequiredElement(fallbackId);
}

function getTextField(ids) {
  const field = getFirstExistingElement(ids);

  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
    throw new Error(`Form element "${ids.join("/")}" must be an input or textarea.`);
  }

  return field;
}

function getCheckboxField(ids) {
  const field = getFirstExistingElement(ids);

  if (!(field instanceof HTMLInputElement) || field.type !== "checkbox") {
    throw new Error(`Form element "${ids.join("/")}" must be a checkbox.`);
  }

  return field;
}

function setFieldState(field, errorElement, isValid, errorMessage) {
  field.classList.remove("border-red-500", "border-green-500");
  field.classList.add(isValid ? "border-green-500" : "border-red-500");
  field.setAttribute("aria-invalid", String(!isValid));

  errorElement.textContent = isValid ? "" : errorMessage;
  errorElement.hidden = isValid;

  return isValid;
}

function clearFieldState(field, errorElement) {
  field.classList.remove("border-red-500", "border-green-500");
  field.removeAttribute("aria-invalid");
  errorElement.textContent = "";
  errorElement.hidden = true;
}

function isUsernameValid(field) {
  return Array.from(field.value.trim()).length >= 2;
}

function isEmailValid(field) {
  return EMAIL_PATTERN.test(field.value.trim());
}

function isPhoneValid(field) {
  return PHONE_PATTERN.test(field.value);
}

function isMessageValid(field) {
  return Array.from(field.value.trim()).length >= 10;
}

function isAgreementValid(field) {
  return field.checked;
}

const FIELD_RULES = [
  {
    ids: ["username", "feedback-name"],
    errorId: "username-error",
    isValid: isUsernameValid,
    errorMessage: "Ім’я має містити щонайменше 2 символи.",
  },
  {
    ids: ["email", "feedback-email"],
    errorId: "email-error",
    isValid: isEmailValid,
    errorMessage: "Введіть коректну адресу емейлу.",
  },
  {
    ids: ["phone", "feedback-phone"],
    errorId: "phone-error",
    isValid: isPhoneValid,
    errorMessage: "Введіть номер у форматі +380XXXXXXXXX без пробілів.",
  },
  {
    ids: ["message", "feedback-message"],
    errorId: "message-error",
    isValid: isMessageValid,
    errorMessage: "Повідомлення має містити щонайменше 10 символів.",
  },
  {
    ids: ["agreement", "feedback-privacy"],
    errorId: "agreement-error",
    isValid: isAgreementValid,
    errorMessage: "Потрібно надати згоду з політикою конфіденційності.",
    isCheckbox: true,
    changeEvent: "change",
  },
];

function createValidationItem(rule) {
  const field = rule.isCheckbox
    ? getCheckboxField(rule.ids)
    : getTextField(rule.ids);

  return {
    ...rule,
    field,
    errorElement: getErrorElement(field, rule.errorId),
  };
}

function validateField(item) {
  const isValid = item.isValid(item.field);
  return setFieldState(item.field, item.errorElement, isValid, item.errorMessage);
}

function attachFieldValidation(item, validationStarted) {
  const { field, errorElement, changeEvent } = item;
  const runValidation = () => validateField(item);

  clearFieldState(field, errorElement);

  field.addEventListener("blur", () => {
    validationStarted.add(field);
    runValidation();
  });

  field.addEventListener("input", () => {
    if (validationStarted.has(field)) {
      runValidation();
    }
  });

  if (changeEvent) {
    field.addEventListener(changeEvent, () => {
      validationStarted.add(field);
      runValidation();
    });
  }
}

function validateAllFields(validationItems, validationStarted) {
  let isFormValid = true;

  validationItems.forEach((item) => {
    validationStarted.add(item.field);
    if (!validateField(item)) {
      isFormValid = false;
    }
  });

  return isFormValid;
}

function getFeedbackForm() {
  const form = document.getElementById("feedbackForm") ||
    document.querySelector('form[action="/feedback"]');

  if (!(form instanceof HTMLFormElement)) {
    throw new Error('Required form "#feedbackForm" or form[action="/feedback"] was not found.');
  }

  return form;
}

function initializeFormValidation() {
  const form = getFeedbackForm();
  const successDialog = getRequiredElement("successDialog");
  const closeSuccessDialog = getRequiredElement("closeSuccessDialog");

  if (!(successDialog instanceof HTMLDialogElement)) {
    throw new Error('Element "#successDialog" must be a dialog.');
  }

  if (!(closeSuccessDialog instanceof HTMLButtonElement)) {
    throw new Error('Element "#closeSuccessDialog" must be a button.');
  }

  const submitButton = form.querySelector('button[type="submit"]');
  if (!(submitButton instanceof HTMLButtonElement)) {
    throw new Error("The feedback form must have a submit button.");
  }

  // Run all checks here so every field can show its own error message.
  form.noValidate = true;

  closeSuccessDialog.addEventListener("click", () => successDialog.close());
  successDialog.addEventListener("close", () => submitButton.focus());

  // Keep each field's selectors, rule, and message together.
  const validationItems = FIELD_RULES.map(createValidationItem);
  const validationStarted = new WeakSet();

  validationItems.forEach((item) => attachFieldValidation(item, validationStarted));

  form.addEventListener("submit", (event) => {
    if (!validateAllFields(validationItems, validationStarted)) {
      event.preventDefault();

      const firstInvalidField = form.querySelector('[aria-invalid="true"]');
      if (firstInvalidField instanceof HTMLElement) {
        firstInvalidField.focus();
      }
      return;
    }

    event.preventDefault();
    successDialog.showModal();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeFormValidation, { once: true });
} else {
  initializeFormValidation();
}