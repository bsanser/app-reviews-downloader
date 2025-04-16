
import React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SelectedApp } from "@/utils/types";

interface SelectedAppsListProps {
  selectedApps: SelectedApp[];
  onRemoveApp: (appId: string) => void;
  disabled: boolean;
}

export function SelectedAppsList({ selectedApps, onRemoveApp, disabled }: SelectedAppsListProps) {
  if (selectedApps.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground italic">
        No apps selected. Search and add apps above.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {selectedApps.map((app) => (
        <Badge
          key={app.id}
          variant="secondary"
          className="flex items-center gap-1 py-1 px-2"
        >
          <img src={app.icon} alt={`${app.name} icon`} className="w-4 h-4 rounded-sm" />
          <span>{app.name}</span>
          {!disabled && (
            <button 
              type="button"
              onClick={() => onRemoveApp(app.id)} 
              className="ml-1 text-muted-foreground hover:text-foreground focus:outline-none"
              aria-label={`Remove ${app.name}`}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </Badge>
      ))}
    </div>
  );
}
