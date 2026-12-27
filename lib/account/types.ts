import type { Address } from "@/lib/api/types";

export type User = { name: string; email: string; phone: string };
export type Account = { user: User; addresses: Address[] };
export const MIN_PASSWORD = 8;
