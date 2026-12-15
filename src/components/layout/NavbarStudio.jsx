"use client";

import { Boxes, ExternalLink } from "lucide-react";

export function NavbarStudio({ nombreArchivo }) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
          <Boxes size={20} />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-wide text-slate-100">
            SpriteBake 3D <span className="ml-2 text-xs font-normal text-slate-400">v0.0.1</span>
          </h1>
          <p className="text-[11px] text-slate-400">Convierte modelos 3D animados en spritesheets 2D</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {nombreArchivo ? (
          <span className="hidden max-w-[260px] truncate rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-300 md:inline-block">
            {nombreArchivo}
          </span>
        ) : (
          <span className="hidden text-xs text-slate-500 md:inline-block">Sin modelo cargado</span>
        )}
        <a
          href="https://github.com/EarmLog/SpriteBake_3D"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
        >
          <ExternalLink size={14} />
          <span className="hidden sm:inline">GitHub</span>
        </a>
      </div>
    </header>
  );
}
