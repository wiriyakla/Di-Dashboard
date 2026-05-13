"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  totalCount: number;
  children: (truncated: boolean) => React.ReactNode;
  maxRows?: number;
}

export function DataTable({ title, totalCount, children, maxRows = 10 }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {children(true)}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b">
              <div>
                <h2 className="text-sm font-semibold">{title}</h2>
                <p className="text-xs text-muted-foreground">{totalCount} รายการ</p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-auto px-5 py-3">
              {children(false)}
            </div>
          </div>
        </div>
      )}

      {totalCount > maxRows && !open && (
        <div className="flex justify-center pt-3">
          <Button variant="ghost" size="sm" onClick={() => setOpen(true)} className="gap-2 text-xs text-muted-foreground hover:text-foreground">
            <Maximize2 className="h-3.5 w-3.5" />
            ดูทั้งหมด {totalCount} รายการ
            <ChevronDown className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </>
  );
}