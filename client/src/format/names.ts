// Name of the cleaner with this id, or "–" if there is none
export const nameOf = (
  items: { id: number; name: string }[],
  id: number | null,
) => items.find((item) => item.id === id)?.name ?? "–";

type PersonName = { firstName: string; lastName: string };

export const fullNameOf = ({ firstName, lastName }: PersonName) =>
  `${firstName} ${lastName}`;

// Full name of the customer with this id, or "–" if there is none
export const customerNameOf = (
  customers: (PersonName & { id: number })[],
  id: number,
) => {
  const customer = customers.find((item) => item.id === id);
  return customer ? fullNameOf(customer) : "–";
};

type Address = { streetAddress: string; postalCode: string; city: string };

// "Kalliorinne 5 A 3, 00530 Helsinki"
export const addressOf = ({ streetAddress, postalCode, city }: Address) =>
  `${streetAddress}, ${postalCode} ${city}`;
