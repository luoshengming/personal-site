"use client";

import { Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

const CommandPaletteDialog = dynamic(
  () =>
    import("@/components/command-palette-dialog").then(
      (mod) => mod.CommandPaletteDialog,
    ),
  { ssr: false },
);

export function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="打开命令面板"
        aria-keyshortcuts="Meta+K Control+K"
        title="命令面板 (⌘K)"
      >
        <Search className="size-4" />
      </Button>

      {open ? (
        <CommandPaletteDialog open={open} onOpenChange={setOpen} />
      ) : null}
    </>
  );
}
