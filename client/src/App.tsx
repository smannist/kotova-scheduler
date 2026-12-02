import { useServerHealth } from "./hooks/useServerHealth";

const App = () => {
  const isServerUp = useServerHealth();

  const statusText =
    isServerUp === null
      ? "tarkistetaan…"
      : isServerUp
        ? "ok"
        : "virhe tapahtui";

  return (
    <main>
      <h1>Kotova scheduler</h1>
      <p>Palvelimen tila: {statusText}</p>
    </main>
  );
};

export default App;
