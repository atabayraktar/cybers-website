import { json } from "@/lib/server/http";
import { getShop } from "@/lib/server/shop";

export const dynamic = "force-dynamic";

/** The catalogue as it is this moment, for the cart. */
export const GET = async () => json((await getShop()).products);
