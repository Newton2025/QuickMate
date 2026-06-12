import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PopoverProps {
  children: ReactNode;
}

interface PopoverTriggerProps {
  asChild?: boolean;
  children: ReactNode;
}

interface PopoverContentProps {
  align?: "start" | "end";
  className?: string;
  children: ReactNode;
}

const PopoverContext = createContext<{
  open: boolean;
  setOpen: (v: boolean) => void;
}>({ open: false, setOpen: () => {} });

export function Popover({ children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  return (
    <PopoverContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block">{children}</div>
    </PopoverContext.Provider>
  );
}

export function PopoverTrigger({ asChild, children }: PopoverTriggerProps) {
  const { open, setOpen } = useContext(PopoverContext);
  return (
    <span onClick={() => setOpen(!open)} style={{ display: "contents" }}>
      {children}
    </span>
  );
}

export function PopoverContent({ align = "start", className, children }: PopoverContentProps) {
  const { open, setOpen } = useContext(PopoverContext);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className={cn(
        "absolute z-50 mt-2 bg-card border border-border rounded-xl shadow-xl overflow-hidden",
        align === "end" ? "right-0" : "left-0",
        className
      )}
    >
      {children}
    </div>
  );
}
