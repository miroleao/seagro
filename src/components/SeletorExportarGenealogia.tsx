"use client";

import { useMemo, useState } from "react";
import { CheckSquare, Square, FileDown, X } from "lucide-react";
import { baixarCSVGenealogia, type AnimalGenealogia } from "@/lib/genealogiaExport";

/**
 * Painel flutuante que gerencia a seleção de animais para exportação de
 * genealogia e, no mesmo bloco, renderiza o checkbox de cada linha.
 *
 * Como funciona: a página server-side passa a lista COMPLETA de animais via
 * prop `animais`. Este componente guarda, no estado, o `Set` de ids
 * selecionados. Nas tabelas renderizadas server-side, o checkbox fica em
 * cada linha como <SelecionarAnimalCheckbox animalId={a.id} /> — este
 * componente lê e grava no mesmo Set via contexto React.
 */

import { createContext, useContext, useCallback } from "react";

type Ctx = {
  selecionados: Set<string>;
  toggle:       (id: string) => void;
  limpar:       () => void;
  marcarTodos:  () => void;
  total:        number;
};

const SelecaoCtx = createContext<Ctx | null>(null);

export function SeletorExportarGenealogia({
  animais,
  rotuloEntidade = "animais",
  nomeArquivoBase = "genealogia",
  children,
}: {
  animais:          AnimalGenealogia[];
  rotuloEntidade?:  string;         // "doadoras" | "touros" etc
  nomeArquivoBase?: string;         // "genealogia_doadoras"
  children:         React.ReactNode;
}) {
  const [selecionados, setSelecionados] = useState<Set<string>>(() => new Set());

  const toggle = useCallback((id: string) => {
    setSelecionados(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const limpar = useCallback(() => setSelecionados(new Set()), []);
  const marcarTodos = useCallback(() => {
    setSelecionados(new Set(animais.map(a => String(a.id)).filter(Boolean)));
  }, [animais]);

  const ctx = useMemo<Ctx>(
    () => ({ selecionados, toggle, limpar, marcarTodos, total: animais.length }),
    [selecionados, toggle, limpar, marcarTodos, animais.length],
  );

  function exportarSelecionados() {
    const subset = animais.filter(a => selecionados.has(String(a.id)));
    if (subset.length === 0) return;
    baixarCSVGenealogia(subset, `${nomeArquivoBase}_${subset.length}`);
  }

  function exportarTodos() {
    if (animais.length === 0) return;
    baixarCSVGenealogia(animais, `${nomeArquivoBase}_todos`);
  }

  return (
    <SelecaoCtx.Provider value={ctx}>
      {children}

      {/* Barra flutuante — só aparece quando há seleção */}
      {selecionados.size > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-gray-900 text-white rounded-xl shadow-2xl px-4 py-2.5 flex items-center gap-3 border border-gray-700">
          <span className="text-sm font-medium">
            {selecionados.size} {selecionados.size === 1 ? rotuloEntidade.replace(/s$/, "") : rotuloEntidade} selecionado{selecionados.size === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={marcarTodos}
            className="text-xs text-gray-300 hover:text-white hover:underline"
          >
            marcar todos ({animais.length})
          </button>
          <div className="w-px h-5 bg-gray-700" />
          <button
            type="button"
            onClick={exportarSelecionados}
            className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={limpar}
            className="text-gray-400 hover:text-white"
            title="Limpar seleção"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </SelecaoCtx.Provider>
  );
}

/** Checkbox que marca/desmarca um animal na seleção global. */
export function SelecionarAnimalCheckbox({ animalId }: { animalId: string }) {
  const ctx = useContext(SelecaoCtx);
  if (!ctx) return null;
  const ativo = ctx.selecionados.has(animalId);
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); ctx.toggle(animalId); }}
      className={`inline-flex items-center justify-center p-1 rounded hover:bg-gray-100 transition-colors ${ativo ? "text-brand-600" : "text-gray-300"}`}
      title={ativo ? "Desmarcar" : "Marcar para exportar"}
      aria-label={ativo ? "Desmarcar animal" : "Marcar animal"}
    >
      {ativo ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
    </button>
  );
}

/** Botão "Exportar genealogia (todos)" para colocar no cabeçalho da página. */
export function ExportarTodosGenealogiaBotao({
  animais,
  nomeArquivoBase = "genealogia_todos",
  rotulo = "Exportar genealogia (todos)",
}: {
  animais:          AnimalGenealogia[];
  nomeArquivoBase?: string;
  rotulo?:          string;
}) {
  return (
    <button
      type="button"
      onClick={() => baixarCSVGenealogia(animais, nomeArquivoBase)}
      disabled={animais.length === 0}
      className="inline-flex items-center gap-1.5 text-sm border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-medium px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
      title="Baixar CSV da genealogia de todos os animais da lista"
    >
      <FileDown className="w-4 h-4" />
      {rotulo}
    </button>
  );
}
