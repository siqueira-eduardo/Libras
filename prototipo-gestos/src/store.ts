// Guarda os gestos cadastrados no navegador (localStorage).
// Só são guardados pontos da mão, nunca vídeo.

import type { Amostra } from "./features";

export type Gesto = { nome: string; amostras: Amostra[] };

const CHAVE = "libras-gestos-v1";

export function carregarGestos(): Gesto[] {
  const bruto = localStorage.getItem(CHAVE);
  return bruto ? (JSON.parse(bruto) as Gesto[]) : [];
}

export function salvarGestos(gestos: Gesto[]): void {
  localStorage.setItem(CHAVE, JSON.stringify(gestos));
}

export function adicionarAmostra(gestos: Gesto[], nome: string, amostra: Amostra): Gesto[] {
  const existente = gestos.find((g) => g.nome === nome);
  if (existente) {
    existente.amostras.push(amostra);
    return gestos;
  }
  return [...gestos, { nome, amostras: [amostra] }];
}
