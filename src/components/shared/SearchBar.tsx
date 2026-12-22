"use client";

import React, { useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  paramKey?: string;
}

export function SearchBar({
  placeholder = "Search...",
  className,
  paramKey = "q",
}: SearchBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const currentQuery = searchParams.get(paramKey) || "";
  const [value, setValue] = React.useState(currentQuery);

  const handleSearch = (newQuery: string) => {
    setValue(newQuery);
    const params = new URLSearchParams(searchParams.toString());
    if (newQuery) {
      params.set(paramKey, newQuery);
    } else {
      params.delete(paramKey);
    }
    params.delete("page");

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className={cn("relative flex items-center w-full max-w-md", className)}>
      <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-amber-500 shadow-2xs transition-all"
      />
      {value && (
        <button
          onClick={() => handleSearch("")}
          className="absolute right-2.5 p-0.5 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
