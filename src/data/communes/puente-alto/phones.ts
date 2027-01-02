import {
  emergencyPhones,
  healthAdvicePhone,
  suicidePreventionPhone,
} from "@/data/national/phones";
import type { UsefulPhone } from "@/types";

/** Teléfonos útiles de Puente Alto. */
export const phones: UsefulPhone[] = [
  ...emergencyPhones("pa"),
  healthAdvicePhone("pa"),
  suicidePreventionPhone("pa"),
];
