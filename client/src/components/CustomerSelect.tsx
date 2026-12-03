import { fullNameOf } from "../format/names";
import { SearchableSelect } from "./SearchableSelect";

import type { Customer } from "../types";

type CustomerSelectProps = {
  customers: Customer[];
  customerId: number | undefined;
  onChange: (customer: Customer) => void;
};

// Searchable by name and area; shows "Valitse asiakas" until one is selected
export const CustomerSelect = ({
  customers,
  customerId,
  onChange,
}: CustomerSelectProps) => (
  <SearchableSelect
    label="Asiakas"
    items={customers}
    selectedId={customerId}
    nameOf={fullNameOf}
    detailOf={(customer) => customer.area}
    placeholder="Valitse asiakas"
    searchPlaceholder="Hae nimellä tai alueella…"
    emptyText="Ei asiakkaita tällä haulla."
    onChange={onChange}
  />
);
