import {
  emergencyPhones,
  healthAdvicePhone,
  suicidePreventionPhone,
} from "@/data/national/phones";
import type { UsefulPhone } from "@/types";

/** Teléfonos útiles de El Bosque. */
export const phones: UsefulPhone[] = [
  ...emergencyPhones("eb"),
  healthAdvicePhone("eb"),
  suicidePreventionPhone("eb"),
];
