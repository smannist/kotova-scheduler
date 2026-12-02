// just used for server health check

export const fetchServerHealth = async (): Promise<boolean> => {
  const response = await fetch("/api/health");
  return response.ok;
};
