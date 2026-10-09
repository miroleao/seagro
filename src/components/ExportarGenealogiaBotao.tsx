"use client";

import { FileDown } from "lucide-react";
import { baixarCSVGenealogia, type AnimalGenealogia } from "@/lib/genealogiaExport";

type Variant = "primary" | "ghost" | "compact";

export function ExportarGenealogiaBotao({
  animais,
  nomeArquivo,
  rotulo = "Exportar genealogia",
  variant = "ghost",
  disabled,
  title,
}: {
  animais:     AnimalGenealogia[];
  nomeArquivo?: string;
  rotulo?:     string;
  variant?:    Variant;
  disabled?:   boolean;
  title?:      string;
}) {
  const cls =
    variant === "primary"
      ? "inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    : variant === "compact"
      ? "inline-flex items-center gap-1 text-[11px] text-brand-600 hover:text-brand-800 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
      : "inline-flex items-center gap-1.5 text-xs border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-medium px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <button
      type="button"
      onClick={() => baixarCSVGenealogia(animais, nomeArquivo)}
      disabled={disabled || animais.length === 0}
      className={cls}
      title={title ?? (animais.length === 0 ? "Nenhum animal para exportar" : "Baixar CSV da genealogia")}
    >
      <FileDown className={variant === "compact" ? "w-3 h-3" : "w-3.5 h-3.5"} />
      {rotulo}
    </button>
  );
}
