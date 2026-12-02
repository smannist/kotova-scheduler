import { useEffect, useState } from "react";
import { fetchServerHealth } from "../api/health";

export const useServerHealth = () => {
  const [isServerUp, setIsServerUp] = useState<boolean | null>(null);

  useEffect(() => {
    fetchServerHealth()
      .then(setIsServerUp)
      .catch(() => setIsServerUp(false));
  }, []);

  return isServerUp;
};
