import { baseSources } from "@/data/national/sources";
import type { DataSource } from "@/types";

/** Fuentes de El Bosque: las propias de la comuna y las nacionales. */
export const sources: DataSource[] = [
  ...baseSources("13105"),
];
