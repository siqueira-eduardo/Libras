// Transforma os pontos da mão (21 pontos com x, y, z) em um vetor normalizado
// e compara sequências de quadros com DTW (Dynamic Time Warping).

export type Ponto = { x: number; y: number; z: number };
export type Quadro = number[]; // 63 valores: 21 pontos x (x, y, z)
export type Amostra = Quadro[];

/**
 * Normaliza a mão para não depender da posição nem do tamanho na tela:
 * - origem no pulso (ponto 0)
 * - escala pela distância pulso -> base do dedo médio (ponto 9)
 */
export function normalizarMao(pontos: Ponto[]): Quadro {
  const pulso = pontos[0];
  const referencia = pontos[9];
  const escala =
    Math.hypot(referencia.x - pulso.x, referencia.y - pulso.y, referencia.z - pulso.z) || 1;

  const saida: number[] = [];
  for (const p of pontos) {
    // 3 casas decimais bastam para comparar e economizam muito espaço no localStorage.
    for (const v of [p.x - pulso.x, p.y - pulso.y, p.z - pulso.z]) {
      saida.push(Math.round((v / escala) * 1000) / 1000);
    }
  }
  return saida;
}

function distanciaQuadro(a: Quadro, b: Quadro): number {
  let soma = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    soma += d * d;
  }
  return Math.sqrt(soma);
}

/** Distância entre duas sequências, mesmo que tenham tamanhos diferentes. Menor = mais parecido. */
export function dtw(a: Amostra, b: Amostra): number {
  const n = a.length;
  const m = b.length;
  if (n === 0 || m === 0) return Infinity;

  let anterior = new Float64Array(m + 1).fill(Infinity);
  anterior[0] = 0;

  for (let i = 1; i <= n; i++) {
    const atual = new Float64Array(m + 1).fill(Infinity);
    for (let j = 1; j <= m; j++) {
      const custo = distanciaQuadro(a[i - 1], b[j - 1]);
      atual[j] = custo + Math.min(anterior[j], atual[j - 1], anterior[j - 1]);
    }
    anterior = atual;
  }
  return anterior[m] / (n + m);
}
