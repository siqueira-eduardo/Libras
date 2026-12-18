# Libras — mensagens acessíveis

Projeto em desenvolvimento para facilitar a comunicação entre pessoas surdas e pessoas que não sabem Libras, usando a câmera do celular.

A ideia: a pessoa faz gestos cadastrados por ela mesma, o aplicativo reconhece e transforma em texto; as mensagens recebidas podem ser lidas em texto e, numa etapa seguinte, traduzidas para Libras com avatar.

## Estado atual

**Marco 0 — protótipo de reconhecimento de gestos** ([`prototipo-gestos/`](./prototipo-gestos/))

- Cadastro de gestos personalizados com a câmera.
- Reconhecimento dos gestos cadastrados, mostrando os mais parecidos.
- MediaPipe localiza os 21 pontos da mão em cada quadro; a comparação usa DTW, que tolera gestos em velocidades diferentes.
- **Privacidade:** nenhum vídeo é salvo ou enviado. Ficam no aparelho apenas as coordenadas dos gestos cadastrados.

## Como rodar o protótipo

```bash
cd prototipo-gestos
npm install
npm run dev
```

A câmera exige HTTPS ou `localhost`. Detalhes e roteiro de teste no [README do protótipo](./prototipo-gestos/README.md).

## Plano

O desenho completo do projeto — formato PWA para Android, mensagens em tempo real, avatar VLibras e decisões de privacidade — está em [`docs/PLANO.md`](./docs/PLANO.md).

## Tecnologias

TypeScript · MediaPipe · PWA · Firebase (planejado) · VLibras (planejado)

---

Projeto pessoal de Eduardo Siqueira, Ouricuri-PE.
