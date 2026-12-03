import { useState } from "react";
import { createCustomer } from "../api/customers";

import type { Customer } from "../types";

const EMPTY_DRAFT = {
  firstName: "",
  lastName: "",
  streetAddress: "",
  postalCode: "",
  city: "",
  area: "",
  squareMeters: "",
  notes: "",
};

type Draft = typeof EMPTY_DRAFT;

// "Lisää asiakas": the form's own state, then saving the customer
export const useNewCustomerForm = (onCreated: (customer: Customer) => void) => {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const open = () => setIsOpen(true);

  const close = () => {
    setIsOpen(false);
    setDraft(EMPTY_DRAFT);
    setErrorMessage(null);
  };

  const updateDraft = (changes: Partial<Draft>) =>
    setDraft((current) => ({ ...current, ...changes }));

  const save = async () => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const customer = await createCustomer({
        ...draft,
        squareMeters: Number(draft.squareMeters),
      });
      close();
      onCreated(customer);
    } catch {
      setErrorMessage("Asiakasta ei voitu tallentaa. Tarkista tiedot.");
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isOpen,
    draft,
    isSaving,
    errorMessage,
    open,
    close,
    updateDraft,
    save,
  };
};
