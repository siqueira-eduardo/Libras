import { FilesetResolver, HandLandmarker, type HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { normalizarMao, dtw, type Amostra, type Quadro } from "./features";
import { adicionarAmostra, carregarGestos, salvarGestos, type Gesto } from "./store";

// Modelo oficial do MediaPipe, baixado pelo navegador na primeira execução.
const MODELO =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
// Copiado de node_modules para public/wasm pelo script "postinstall".
const WASM = "/wasm";

const TEMPO_MAXIMO_MS = 4000; // gravação para automaticamente após 4 segundos
const MINIMO_QUADROS = 5; // gravações muito curtas são descartadas
const TOP = 3;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const video = $<HTMLVideoElement>("video");
const canvas = $<HTMLCanvasElement>("overlay");
const ctx = canvas.getContext("2d")!;
const btnCamera = $<HTMLButtonElement>("btnCamera");
const btnGravar = $<HTMLButtonElement>("btnGravar");
const modoCadastrar = $<HTMLButtonElement>("modoCadastrar");
const modoReconhecer = $<HTMLButtonElement>("modoReconhecer");
const inputNome = $<HTMLInputElement>("nomeGesto");
const resultado = $<HTMLDivElement>("resultado");
const status = $<HTMLDivElement>("status");
const lista = $<HTMLUListElement>("lista");

let landmarker: HandLandmarker | null = null;
let ultimoResultado: HandLandmarkerResult | null = null;
let gestos: Gesto[] = carregarGestos();
let modo: "cadastrar" | "reconhecer" = "cadastrar";
let gravando = false;
let quadrosGravados: Quadro[] = [];
let inicioGravacao = 0;
let ultimoTempoVideo = -1;

/** Salva os gestos; avisa se o navegador não tiver mais espaço. */
function persistir(): boolean {
  try {
    salvarGestos(gestos);
    return true;
  } catch {
    status.textContent =
      "Sem espaço no navegador: a última mudança não foi salva. Exporte os gestos agora.";
    return false;
  }
}

function atualizarLista(): void {
  lista.innerHTML = "";
  for (const g of gestos) {
    const li = document.createElement("li");
    li.textContent = `${g.nome} (${g.amostras.length} amostras) `;
    const apagar = document.createElement("button");
    apagar.className = "perigo";
    apagar.textContent = "apagar";
    apagar.onclick = () => {
      gestos = gestos.filter((x) => x !== g);
      persistir();
      atualizarLista();
    };
    li.appendChild(apagar);
    lista.appendChild(li);
  }
}

function desenharPontos(result: HandLandmarkerResult): void {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const mao of result.landmarks) {
    ctx.fillStyle = "#22c55e";
    for (const p of mao) {
      ctx.beginPath();
      ctx.arc(p.x * canvas.width, p.y * canvas.height, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function pararGravacao(): void {
  gravando = false;
  btnGravar.classList.remove("gravando");
  btnGravar.textContent = "Gravar (toque para começar e parar)";

  if (quadrosGravados.length < MINIMO_QUADROS) {
    status.textContent = "Gravação muito curta. Tente de novo.";
    return;
  }

  const amostra: Amostra = quadrosGravados;
  if (modo === "cadastrar") {
    const nome = inputNome.value.trim();
    if (!nome) {
      status.textContent = "Digite o nome do gesto antes de gravar.";
      return;
    }
    gestos = adicionarAmostra(gestos, nome, amostra);
    const salvou = persistir();
    atualizarLista();
    if (salvou) status.textContent = `Amostra salva para "${nome}".`;
  } else {
    reconhecer(amostra);
  }
}

function reconhecer(consulta: Amostra): void {
  if (gestos.length === 0) {
    resultado.textContent = "Nenhum gesto cadastrado.";
    return;
  }
  const ranking = gestos
    .map((g) => ({
      nome: g.nome,
      // Para cada gesto, usa a amostra mais parecida entre as cadastradas.
      distancia: Math.min(...g.amostras.map((a) => dtw(consulta, a))),
    }))
    .sort((a, b) => a.distancia - b.distancia)
    .slice(0, TOP);

  resultado.textContent = ranking
    .map((r, i) => `${i + 1}. ${r.nome} (distância ${r.distancia.toFixed(3)})`)
    .join("   ");
  status.textContent = "Quanto menor a distância, mais parecido. Ajuste conforme os testes.";
}

btnGravar.onclick = () => {
  if (!landmarker) return;
  if (!gravando) {
    if (modo === "cadastrar" && !inputNome.value.trim()) {
      status.textContent = "Digite o nome do gesto antes de gravar.";
      return;
    }
    gravando = true;
    quadrosGravados = [];
    inicioGravacao = performance.now();
    btnGravar.classList.add("gravando");
    btnGravar.textContent = "Parar gravação";
    status.textContent = "Gravando...";
  } else {
    pararGravacao();
  }
};

modoCadastrar.onclick = () => {
  modo = "cadastrar";
  modoCadastrar.classList.add("ativo");
  modoReconhecer.classList.remove("ativo");
  resultado.textContent = "";
};

modoReconhecer.onclick = () => {
  modo = "reconhecer";
  modoReconhecer.classList.add("ativo");
  modoCadastrar.classList.remove("ativo");
  resultado.textContent = "";
};

$<HTMLButtonElement>("btnExportar").onclick = () => {
  const blob = new Blob([JSON.stringify(gestos)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "gestos.json";
  link.click();
};

$<HTMLButtonElement>("btnApagarTudo").onclick = () => {
  if (!confirm("Apagar todos os gestos cadastrados?")) return;
  gestos = [];
  persistir();
  atualizarLista();
};

async function iniciarDeteccao(): Promise<void> {
  const vision = await FilesetResolver.forVisionTasks(WASM);
  landmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODELO, delegate: "GPU" },
    runningMode: "VIDEO",
    numHands: 1,
  });
  status.textContent = "Pronto. Faça o gesto diante da câmera.";
  btnGravar.disabled = false;
  loop();
}

function loop(): void {
  // Só processa quadros novos da câmera (a tela costuma atualizar mais rápido que ela).
  if (landmarker && video.readyState >= 2 && video.currentTime !== ultimoTempoVideo) {
    ultimoTempoVideo = video.currentTime;
    const agora = performance.now();
    ultimoResultado = landmarker.detectForVideo(video, agora);
    desenharPontos(ultimoResultado);

    if (gravando && ultimoResultado.landmarks.length > 0) {
      quadrosGravados.push(normalizarMao(ultimoResultado.landmarks[0]));
    }
  }
  if (gravando && performance.now() - inicioGravacao > TEMPO_MAXIMO_MS) {
    pararGravacao();
  }
  requestAnimationFrame(loop);
}

btnCamera.onclick = async () => {
  btnCamera.disabled = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    status.textContent = "Câmera ligada. Carregando modelo de mãos...";
    await iniciarDeteccao();
  } catch (erro) {
    status.textContent = `Não foi possível usar a câmera: ${String(erro)}`;
    btnCamera.disabled = false;
  }
};

atualizarLista();
