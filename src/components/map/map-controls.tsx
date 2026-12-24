import {
  FocusIcon,
  LocateFixedIcon,
  Maximize2Icon,
  MinusIcon,
  PlusIcon,
  RotateCwIcon,
  XIcon,
} from "lucide-react";

/** Botón sobre el mapa: 44 px, fácil de tocar. */
const controlClass =
  "flex size-11 items-center justify-center rounded-lg border bg-white text-[#17375e] shadow-md hover:bg-[#eef3f8] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60";

interface MapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onShowAll: () => void;
  /** Solo en 3D: gira la vista un octavo de vuelta. */
  onRotate?: () => void;
  expanded?: boolean;
  onToggleExpanded?: () => void;
  onLocate?: () => void;
  locating?: boolean;
}

/** Botones del mapa, los mismos en plano y en 3D. */
export function MapControls({
  onZoomIn,
  onZoomOut,
  onShowAll,
  onRotate,
  expanded = false,
  onToggleExpanded,
  onLocate,
  locating = false,
}: MapControlsProps) {
  const button = (
    label: string,
    onClick: () => void,
    Icon: typeof PlusIcon,
    disabled = false
  ) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={controlClass}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );

  return (
    <div className="absolute top-3 right-3 z-20 flex flex-col items-end gap-2">
      {onToggleExpanded && (
        <button
          type="button"
          onClick={onToggleExpanded}
          className="flex min-h-11 items-center gap-1.5 rounded-lg border bg-white px-3 text-sm font-semibold text-[#17375e] shadow-md hover:bg-[#eef3f8] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {expanded ? (
            <>
              <XIcon aria-hidden="true" className="size-5" />
              Cerrar mapa
            </>
          ) : (
            <>
              <Maximize2Icon aria-hidden="true" className="size-4" />
              Ampliar
            </>
          )}
        </button>
      )}
      <div className="flex flex-col gap-1">
        {button("Acercar", onZoomIn, PlusIcon)}
        {button("Alejar", onZoomOut, MinusIcon)}
      </div>
      {onRotate && button("Girar la vista", onRotate, RotateCwIcon)}
      {button("Ver toda la comuna", onShowAll, FocusIcon)}
      {onLocate && button("Mi ubicación", onLocate, LocateFixedIcon, locating)}
    </div>
  );
}
