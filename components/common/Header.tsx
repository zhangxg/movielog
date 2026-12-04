"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface HeaderProps {
  title: string;
}

export function Header({ title }: HeaderProps) {
  const router = useRouter();

  return (
    <header className="w-full bg-white/80 backdrop-blur-md border-b border-amber-200/60 px-4 py-3 sticky top-0 z-30 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-2xl bg-amber-100/70 hover:bg-amber-200/80 text-amber-900 transition-all active:scale-95"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg md:text-xl font-extrabold text-slate-800 tracking-tight">{title}</h1>
      </div>
    </header>
  );
}
