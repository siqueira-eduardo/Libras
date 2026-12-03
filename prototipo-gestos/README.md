# Protótipo: reconhecimento de gestos (Marco 0)

Teste de viabilidade: a pessoa cadastra alguns gestos com a câmera e o sistema reconhece esses gestos depois.

## Como rodar

```bash
npm install     # também copia os arquivos do MediaPipe para public/wasm
npm run dev     # abre em http://localhost:5173
```

## Testar no celular Android

A câmera só funciona em **HTTPS** (ou em `localhost`). Para testar no celular:

1. Rode `npm run build` e publique a pasta `dist/` em um endereço HTTPS. Opções: Firebase Hosting, Cloudflare Pages ou um túnel temporário.
2. Abra o endereço no Chrome do Android e permita o acesso à câmera.
3. Toque em **Ligar câmera** e aguarde "Pronto".

## Roteiro de teste

1. **Cadastrar:** digite o nome do gesto (ex.: "água") e toque em Gravar. Faça o gesto por 2 a 3 segundos e toque em Parar. Repita de 10 a 20 vezes.
2. **Reconhecer:** troque para o modo Reconhecer, faça o gesto e toque em Gravar/Parar. O app mostra os 3 gestos mais parecidos e a distância.
3. Anote o que errou e em que condições (iluminação, distância da câmera, velocidade do gesto).

## Como o reconhecimento funciona

- O MediaPipe encontra os 21 pontos da mão em cada quadro. Nada de vídeo é salvo.
- Os pontos são normalizados pelo pulso e pelo tamanho da mão.
- A comparação usa DTW (Dynamic Time Warping), que tolera gestos feitos em velocidades diferentes.
- Os gestos ficam guardados no próprio navegador (localStorage). Use **Exportar** para salvar um backup em JSON.

## Limites desta versão

- Só usa uma mão e só os pontos da mão (sem expressão facial nem corpo).
- Sem conta, sem sincronização e sem mensagens. Isso entra nos próximos marcos.
