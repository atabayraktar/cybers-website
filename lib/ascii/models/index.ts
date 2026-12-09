import type { Model } from "../sdf";
import { ashtray } from "./ashtray";
import { bowl } from "./bowl";
import { mug } from "./mug";
import { plate } from "./plate";
import { slug } from "./slug";
import { vase } from "./vase";
import { wrinkledCup } from "./wrinkledCup";

/** Scene order: the signature cup comes first and is used twice. */
export const MODELS: readonly Model[] = [wrinkledCup, mug, bowl, slug, vase, plate, ashtray];
export { ashtray, bowl, mug, plate, slug, vase, wrinkledCup };
