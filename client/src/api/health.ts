import { api } from "./client";

// just used for server health check

export const fetchServerHealth = async (): Promise<boolean> => {
  const response = await api.health.$get();
  return response.ok;
};
