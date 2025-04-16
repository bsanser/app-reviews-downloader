
import React, { useState, useRef, useEffect } from "react";
import { Command } from "@/components/ui/command";
import { 
  CommandDialog, 
  CommandEmpty, 
  CommandGroup, 
  CommandInput, 
  CommandItem, 
  CommandList 
} from "@/components/ui/command";
import { APPS_INFO } from "@/utils/constants";
import { AppInfo, SelectedApp } from "@/utils/types";
import { Button } from "@/components/ui/button";

interface AppSearchInputProps {
  onAppSelect: (app: SelectedApp) => void;
  disabled: boolean;
}

export function AppSearchInput({ onAppSelect, disabled }: AppSearchInputProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const filteredApps = search
    ? APPS_INFO.filter((app) => 
        app.name.toLowerCase().includes(search.toLowerCase()) ||
        app.developer.toLowerCase().includes(search.toLowerCase())
      )
    : APPS_INFO;

  const handleSelect = (app: AppInfo) => {
    onAppSelect({
      id: app.id,
      name: app.name,
      icon: app.icon,
    });
    setOpen(false);
    setSearch("");
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="w-full justify-between border-dashed border-harvest text-harvest hover:text-harvest-dark hover:border-harvest-dark"
        disabled={disabled}
      >
        <span>Search App Store apps</span>
        <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground ml-2">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
          ref={inputRef}
          placeholder="Search App Store apps..." 
          value={search}
          onValueChange={setSearch}
        />
        <CommandList>
          <CommandEmpty>No app found.</CommandEmpty>
          <CommandGroup heading="Apps">
            {filteredApps.map((app) => (
              <CommandItem
                key={app.id}
                value={app.name}
                onSelect={() => handleSelect(app)}
                className="flex items-center"
              >
                <img 
                  src={app.icon} 
                  alt={`${app.name} icon`}
                  className="w-6 h-6 mr-2 rounded-md"
                />
                <span className="font-medium">{app.name}</span>
                <span className="ml-2 text-xs text-muted-foreground">by {app.developer}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
