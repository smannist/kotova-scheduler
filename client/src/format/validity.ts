import type { SyntheticEvent } from "react";

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

// The browser writes its own messages in the browser's language, so they are replaced
const validityMessageOf = (field: FormField) => {
  const { validity } = field;

  if (validity.valueMissing) {
    return field instanceof HTMLSelectElement
      ? "Valitse vaihtoehto listasta."
      : "Täytä tämä kenttä.";
  }
  if (validity.patternMismatch) return field.title || "Tarkista muoto.";
  return "Tarkista tämä kenttä.";
};

// For a form's onInvalidCapture: shows the Finnish message on the invalid field
export const showFinnishValidity = (event: SyntheticEvent<HTMLFormElement>) => {
  const field = event.target as FormField;
  field.setCustomValidity("");
  field.setCustomValidity(validityMessageOf(field));
};

// For a form's onInputCapture: a custom message keeps a field invalid until cleared
export const clearValidity = (event: SyntheticEvent<HTMLFormElement>) => {
  (event.target as FormField).setCustomValidity("");
};

// Number fields are text fields that drop anything but digits, since a
// type="number" field lets "e", "+", "-" and "." through
export const onlyDigits = (value: string) => value.replace(/\D/g, "");
