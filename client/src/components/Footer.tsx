import { CalendarCheck } from "lucide-react";

export const Footer = () => (
  <footer className="mt-10 bg-hero text-hero-foreground">
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center md:px-6">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
          <CalendarCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-heading text-lg leading-tight font-extrabold">
            Kotova Suunnittelija
          </p>
          <p className="text-sm text-hero-foreground/70">
            Toistuvien kotisiivouksien suunnittelu
          </p>
        </div>
      </div>
    </div>
  </footer>
);
