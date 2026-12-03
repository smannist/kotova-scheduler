import { useState } from "react";
import { resetDemoData } from "../api/demo";

const CONFIRM_TEXT =
  "Palautetaanko demodata? Lisätyt asiakkaat ja tallennetut siivoukset poistetaan.";

// "Palauta demodata": asks first, then restores the server's seed data
export const useDemoReset = (onReset: () => void) => {
  const [isResetting, setIsResetting] = useState(false);

  const reset = async () => {
    if (!window.confirm(CONFIRM_TEXT)) return;

    setIsResetting(true);
    try {
      await resetDemoData();
      onReset();
    } catch {
      window.alert("Demodatan palautus epäonnistui. Yritä uudelleen.");
    } finally {
      setIsResetting(false);
    }
  };

  return { reset, isResetting };
};
