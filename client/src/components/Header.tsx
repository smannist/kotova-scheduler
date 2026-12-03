import { CalendarCheck, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

type HeaderProps = { isResetting: boolean; onReset: () => void };

export const Header = ({ isResetting, onReset }: HeaderProps) => (
  <header className="sticky top-0 z-10 border-b border-white/10 bg-hero/90 text-hero-foreground backdrop-blur">
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:py-5 md:px-6">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20 sm:size-14">
          <CalendarCheck className="size-6 sm:size-7" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl leading-tight font-extrabold sm:text-4xl">
            Kotova Suunnittelija
          </h1>
        </div>
      </div>
      {/* Only the icon on phones, so the header stays one row */}
      <Button
        variant="outline"
        className="shrink-0 border-white/25 bg-white/10 text-hero-foreground hover:bg-white/20 hover:text-hero-foreground"
        disabled={isResetting}
        onClick={onReset}
      >
        <RotateCcw data-icon="inline-start" />
        <span className="sr-only sm:not-sr-only">
          {isResetting ? "Palautetaan…" : "Palauta demodata"}
        </span>
      </Button>
    </div>
  </header>
);
