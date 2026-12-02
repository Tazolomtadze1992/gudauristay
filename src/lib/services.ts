const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

/** Keys into `dict.services.items`. */
export type ServiceKey = "transfer" | "rental" | "instructors";

export type Service = { key: ServiceKey; slug: string; images: string[] };

// Placeholder photos — swap for real ones (the friend's cars, rental shop, instructors).
export const services: Service[] = [
  {
    key: "transfer",
    slug: "transfers",
    images: [u("1449965408869-eaa3f722e40d"), u("1503376780353-7e6692767b70"), u("1491002052546-bf38f186af56"), u("1519681393784-d120267933ba")],
  },
  {
    key: "rental",
    slug: "ski-rental",
    images: [u("1551698618-1dfe5d97d256"), u("1551524559-8af4e6624178"), u("1565992441121-4367c2967103"), u("1517299321609-52687d1bc55a")],
  },
  {
    key: "instructors",
    slug: "ski-lessons",
    images: [u("1605540436563-5bca919ae766"), u("1486078695445-0497c2f58cfe"), u("1548777123-e216912df7d8"), u("1454496522488-7a8e488e8606")],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
