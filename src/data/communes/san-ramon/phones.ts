import {
  emergencyPhones,
  healthAdvicePhone,
  suicidePreventionPhone,
} from "@/data/national/phones";
import type { UsefulPhone } from "@/types";

/** Teléfonos útiles de San Ramón. */
export const phones: UsefulPhone[] = [
  ...emergencyPhones("sr"),
  healthAdvicePhone("sr"),
  suicidePreventionPhone("sr"),
];
