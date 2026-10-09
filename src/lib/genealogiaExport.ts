// ─── Exportação de genealogia (CSV) ──────────────────────────────────────────
//
// Gera um CSV com uma linha por animal e colunas: identificação + pai + mãe +
// 4 avós + 8 bisavós. Separador ponto-e-vírgula e BOM UTF-8 para o Excel
// brasileiro abrir com acentos corretos e separar colunas automaticamente.
//
// A função roda apenas no browser (usa Blob + <a download>) — importar
// dentro de um client component ("use client").

export type AnimalGenealogia = {
  id?:          string;
  nome?:        string | null;
  rgn?:         string | null;
  rgd?:         string | null;
  brinco?:      string | null;
  tipo?:        string | null;
  sexo?:        string | null;
  nascimento?:  string | null;
  pai_nome?:    string | null;
  mae_nome?:    string | null;
  avo_paterno?: string | null;
  avo_paterna?: string | null;
  avo_materno?: string | null;
  avo_materna?: string | null;
  bisavo_pat_pat?: string | null;
  bisava_pat_pat?: string | null;
  bisavo_pat_mat?: string | null;
  bisava_pat_mat?: string | null;
  bisavo_materno?: string | null;
  bisava_mat_pat?: string | null;
  bisavo_materna?: string | null;
  bisavo?:         string | null;
  // qualquer outro campo é ignorado
  [key: string]: unknown;
};

const COLUNAS: { key: keyof AnimalGenealogia; label: string }[] = [
  { key: "nome",            label: "Nome"                       },
  { key: "rgn",             label: "RGN"                        },
  { key: "rgd",             label: "RGD"                        },
  { key: "brinco",          label: "Brinco"                     },
  { key: "tipo",            label: "Tipo"                       },
  { key: "sexo",            label: "Sexo"                       },
  { key: "nascimento",      label: "Nascimento"                 },
  { key: "pai_nome",        label: "Pai"                        },
  { key: "mae_nome",        label: "Mãe"                        },
  { key: "avo_paterno",     label: "Avô Paterno"                },
  { key: "avo_paterna",     label: "Avó Paterna"                },
  { key: "avo_materno",     label: "Avô Materno"                },
  { key: "avo_materna",     label: "Avó Materna"                },
  { key: "bisavo_pat_pat",  label: "Bisavô (pai do avô pat.)"   },
  { key: "bisava_pat_pat",  label: "Bisavó (mãe do avô pat.)"   },
  { key: "bisavo_pat_mat",  label: "Bisavô (pai da avó pat.)"   },
  { key: "bisava_pat_mat",  label: "Bisavó (mãe da avó pat.)"   },
  { key: "bisavo_materno",  label: "Bisavô (pai do avô mat.)"   },
  { key: "bisava_mat_pat",  label: "Bisavó (mãe do avô mat.)"   },
  { key: "bisavo_materna",  label: "Bisavô (pai da avó mat.)"   },
  { key: "bisavo",          label: "Bisavó (mãe da avó mat.)"   },
];

const TIPO_LABEL: Record<string, string> = {
  DOADORA: "Doadora", TOURO: "Touro", RECEPTORA: "Receptora",
  NASCIDO: "Nascido", DESCARTE: "Descarte",
};

const SEXO_LABEL: Record<string, string> = { F: "Fêmea", M: "Macho" };

function formatarValor(valor: unknown, key: string): string {
  if (valor === null || valor === undefined || valor === "") return "";
  if (key === "tipo") return TIPO_LABEL[String(valor)] ?? String(valor);
  if (key === "sexo") return SEXO_LABEL[String(valor)] ?? String(valor);
  if (key === "nascimento") {
    const s = String(valor);
    // ISO (YYYY-MM-DD) → DD/MM/YYYY
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      const [y, m, d] = s.slice(0, 10).split("-");
      return `${d}/${m}/${y}`;
    }
    return s;
  }
  return String(valor);
}

/** Escape de valor para CSV: aspas duplas, duplica aspas internas. */
function escapeCSV(valor: string): string {
  if (valor === "") return "";
  const precisaAspas = /[;"\n\r]/.test(valor);
  const escapado = valor.replace(/"/g, '""');
  return precisaAspas ? `"${escapado}"` : escapado;
}

/**
 * Gera o conteúdo CSV (sem BOM) a partir de uma lista de animais.
 * Separador: ponto-e-vírgula (padrão PT-BR do Excel).
 */
export function montarCSVGenealogia(animais: AnimalGenealogia[]): string {
  const linhas: string[] = [];
  linhas.push(COLUNAS.map(c => escapeCSV(c.label)).join(";"));
  for (const a of animais) {
    const campos = COLUNAS.map(c => escapeCSV(formatarValor(a[c.key], String(c.key))));
    linhas.push(campos.join(";"));
  }
  return linhas.join("\r\n");
}

/**
 * Gera e dispara o download do CSV no navegador.
 * `nomeArquivo` pode vir sem extensão; .csv é anexado.
 */
export function baixarCSVGenealogia(
  animais: AnimalGenealogia[],
  nomeArquivo?: string,
): void {
  if (typeof window === "undefined") return;
  if (animais.length === 0) return;

  const csv = montarCSVGenealogia(animais);
  // BOM UTF-8 para o Excel abrir com acentos corretos
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });

  const dataStr = new Date().toISOString().slice(0, 10);
  const baseNome = nomeArquivo
    ?? (animais.length === 1
      ? `genealogia_${(animais[0].nome ?? animais[0].rgn ?? "animal").replace(/\s+/g, "_")}_${dataStr}`
      : `genealogia_${animais.length}_animais_${dataStr}`);
  const nomeFinal = baseNome.endsWith(".csv") ? baseNome : `${baseNome}.csv`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeFinal;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
