import { CheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export interface ChoiceOption {
  id: string;
  label: string;
}

/**
 * Opciones a la vista, en botones. Con `value` se elige una; con `values`, las
 * que se quiera, y las elegidas llevan además una marca.
 */
export function Choices({
  label,
  options,
  value,
  values,
  onChange,
}: {
  label: string;
  options: ChoiceOption[];
  onChange: (id: string) => void;
} & (
  | { value: string; values?: undefined }
  | { value?: undefined; values: string[] }
)) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-primary">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const on = values ? values.includes(option.id) : option.id === value;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(option.id)}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition-colors",
                on
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background hover:bg-accent"
              )}
            >
              {values && on && (
                <CheckIcon aria-hidden="true" className="size-4" />
              )}
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
