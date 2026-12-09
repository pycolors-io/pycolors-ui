import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "../../lib/utils.js";

export type NativeSelectProps = React.ComponentPropsWithoutRef<"select">;

export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  NativeSelectProps
>(({ children, className, multiple, size, ...props }, ref) => {
  const listbox = multiple || (size !== undefined && size > 1);

  return (
    <span
      data-slot="native-select-wrapper"
      className="relative inline-grid w-full min-w-0 align-middle"
    >
      <select
        {...props}
        ref={ref}
        multiple={multiple}
        size={size}
        data-slot="native-select"
        className={cn(
          "peer w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive",
          listbox
            ? "py-1.5"
            : "h-10 cursor-pointer appearance-none pe-9 forced-colors:appearance-auto forced-colors:pe-3",
          className,
        )}
      >
        {children}
      </select>
      {!listbox && (
        <ChevronDown
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground peer-disabled:opacity-50 forced-colors:hidden"
        />
      )}
    </span>
  );
});

NativeSelect.displayName = "NativeSelect";
