import { TriangleAlert } from "lucide-react";

type CustomerNotesProps = { notes: string };

// Same yellow as a substitute visit: something the cleaner must take into account
export const CustomerNotes = ({ notes }: CustomerNotesProps) => (
  <div className="flex gap-2.5 rounded-lg border border-substitute/25 bg-substitute-soft px-3 py-2.5 text-sm">
    <TriangleAlert
      className="mt-0.5 size-4 shrink-0 text-substitute"
      aria-hidden="true"
    />
    <div>
      <p className="text-xs font-medium text-substitute">Huomioitavaa</p>
      <p>{notes}</p>
    </div>
  </div>
);
