import { cn } from "cn";
import { formatToday } from "../format/dates";

type PageIntroProps = {
  plannedCustomerCount: number;
  newCustomerCount: number;
  cleanerCount: number;
  unassignedCount: number;
};

const Stat = ({
  label,
  value,
  isAlert = false,
}: {
  label: string;
  value: number;
  isAlert?: boolean;
}) => (
  <div
    className={cn(
      "rounded-xl bg-white/10 px-4 py-3 ring-1 ring-white/15 backdrop-blur-sm",
      isAlert && "bg-unassigned/30 ring-unassigned/50",
    )}
  >
    <p className="font-heading text-2xl font-extrabold">{value}</p>
    <p className="text-xs text-hero-foreground/75">{label}</p>
  </div>
);

// The planner's starting point: today's date and the numbers that need attention
export const PageIntro = ({
  plannedCustomerCount,
  newCustomerCount,
  cleanerCount,
  unassignedCount,
}: PageIntroProps) => (
  <section className="mx-auto w-full max-w-7xl px-4 pt-8 pb-2 text-hero-foreground md:px-6">
    <p className="text-sm text-hero-foreground/75 first-letter:uppercase">
      {formatToday()}
    </p>
    <h2 className="mt-1 text-3xl font-extrabold md:text-4xl">
      Siivousten suunnittelu
    </h2>
    <div className="mt-5 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
      <Stat label="Asiakasta" value={plannedCustomerCount} />
      <Stat label="Odottaa suunnitelmaa" value={newCustomerCount} />
      <Stat label="Siivoojaa" value={cleanerCount} />
      <Stat
        label="Vaatii käsittelyä"
        value={unassignedCount}
        isAlert={unassignedCount > 0}
      />
    </div>
  </section>
);
