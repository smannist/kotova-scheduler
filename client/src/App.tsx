import { useEffect, useState } from "react";

type HealthStatus = "loading" | "ok" | "error";

const App = () => {
  const [health, setHealth] = useState<HealthStatus>("loading");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((body: { status: string }) =>
        setHealth(body.status === "ok" ? "ok" : "error"),
      )
      .catch(() => setHealth("error"));
  }, []);

  return (
    <main>
      <h1>Kotova scheduler</h1>
      <p>
        Palvelimen tila:{" "}
        {health === "loading"
          ? "tarkistetaan…"
          : health === "ok"
            ? "ok"
            : "virhe tapahtui"}
      </p>
    </main>
  );
};

export default App;
