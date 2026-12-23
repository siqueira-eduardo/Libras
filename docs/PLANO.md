# Plano do projeto: app de mensagens com Libras

## Objetivo

Um aplicativo para Android que permite à minha cunhada (surda e muda, conhece um pouco de Libras) trocar mensagens com a família e com pessoas que não sabem Libras.

- Ela **faz gestos** com a câmera do celular; o app **reconhece** os gestos que ela mesma cadastrou e transforma em texto.
- As pessoas que ela quer alcançar recebem **texto** (e podem ouvir a mensagem em voz alta).
- Ela pode **ler as mensagens recebidas** e, quando possível, ver a tradução em Libras feita por um avatar.

## Decisões já tomadas

| Tema | Decisão |
|---|---|
| Aparelho dela | Android |
| Com quem ela conversa | Eu, a família e pessoas que não sabem Libras |
| Onde programamos | Meu notebook |
| Formato | Aplicativo web instalável (PWA), acessado pelo Chrome no Android |
| Reconhecimento de gestos | Personalizado: ela cadastra os próprios gestos |
| Avatar de Libras | VLibras como primeira opção, com interface trocável |
| Privacidade | O vídeo da câmera nunca sai do aparelho. Guardamos só o texto das mensagens e os pontos (coordenadas) dos gestos cadastrados |

## Decisões atualizadas (somente serviços gratuitos)

| Tema | Decisão |
|---|---|
| Login | Firebase Authentication, com login por Google ou e-mail. Evitar login por SMS, que tem custo fora da cota |
| Banco de dados e mensagens em tempo real | Firestore, plano Spark (gratuito) |
| Hospedagem | Firebase Hosting (gratuito) ou GitHub Pages, como alternativa |
| Primeira entrega | PWA; depois empacotado em APK com Capacitor |
| Distribuição do APK | Arquivo direto no celular (gratuito). Google Play fica de fora por causa da taxa de US$ 25 |
| Pessoas sem o app | Link de convite que abre no navegador, sem instalação |
| Avatar | VLibras, se a API for gratuita. Confirmar com a equipe (rascunho em `docs/contato-vlibras.md`). Hand Talk fica de fora por ser paga |

## Limitação do plano gratuito

Notificações em segundo plano (avisar quando o app está fechado) precisam de funções na nuvem, que o plano gratuito do Firebase não oferece de forma confiável. Por isso, a primeira versão recebe mensagens quando o app está aberto. Se o aviso em segundo plano for necessário, avaliamos depois uma alternativa gratuita.

## Pontos em aberto

1. **Cotas exatas do Firestore e do Hosting** no plano Spark: confirmar na [página de preços do Firebase](https://firebase.google.com/pricing) antes do Marco 1.
2. **API do VLibras:** confirmar se o uso em app próprio é gratuito. Sem isso, o avatar fica para depois.

## Protótipo em andamento

O Marco 0 está em `prototipo-gestos/`. Ele ainda precisa ser testado no celular Android dela.

## Arquitetura sugerida

```
Celular Android (Chrome, PWA)
 ├── Câmera → MediaPipe Hands (no navegador) → pontos das mãos
 │              └── Reconhecedor de gestos (compara com os gestos cadastrados)
 ├── Interface de mensagens
 ├── Voz do celular (ler mensagens em voz alta)
 └── Avatar VLibras (traduzir mensagens recebidas para Libras)

Firebase (plano Spark, gratuito)
 ├── Authentication (contas e links de convite)
 ├── Firestore (usuários, conversas, mensagens, gestos, tempo real)
 └── Hosting (PWA)
```

### Stack

- **Frontend:** Next.js (App Router) + TypeScript, configurado como PWA.
- **Reconhecimento:** `@mediapipe/tasks-vision` (Hand Landmarker), rodando no navegador.
- **Backend:** Firebase Authentication e Firestore (sem servidor próprio no começo).
- **Hospedagem:** Firebase Hosting.

## Ambiente de desenvolvimento (notebook)

- Node.js 22 ou superior, Git, editor de código.
- Clonar o repositório `siqueira-eduardo/libras` e trabalhar na branch `ccr-bb19aeef-fd4jvk`.
- Para testar a câmera no celular dela, é preciso HTTPS (o Firebase Hosting já fornece). Em desenvolvimento local, usar `localhost` ou um túnel HTTPS.
- Testes de reconhecimento precisam ser feitos **no celular dela**, com a iluminação e o enquadramento reais.

## Marcos

### Marco 0: prova de conceito do reconhecimento (antes de qualquer outra coisa)
- Tela de teste com a câmera e os pontos das mãos desenhados na tela.
- Cadastro de **5 gestos**, com 10 a 20 amostras cada.
- Reconhecimento em tempo real, mostrando as 3 opções mais prováveis e a confiança.
- **Critério de sucesso:** precisão adequada para os 5 gestos no celular dela. Se não atingir, ajustamos antes de seguir.

### Marco 1: base do app
- Login, perfil e lista de contatos.
- Conversa de texto entre dois usuários, em tempo real.
- Instalação como PWA no Android.

### Marco 2: gestos dentro das mensagens
- Ela faz o gesto → reconhecido → vira texto → ela confirma → envia.
- Tela de cadastro de gestos com nome, revisão e correção.

### Marco 3: acesso para quem não tem o app
- Link de convite que abre a conversa no navegador, sem instalação.
- Botão para ouvir a mensagem em voz alta (voz do celular).

### Marco 4: avatar
- Mensagens recebidas podem ser traduzidas para Libras pelo avatar.
- Interface de avatar trocável (VLibras como padrão).

## Riscos

| Risco | Como reduzir |
|---|---|
| Reconhecimento impreciso | Marco 0 antes de tudo; confirmação com opções; cadastro com muitas amostras |
| Iluminação e enquadramento | Orientação na tela e teste no ambiente real |
| Avatar pouco claro | Testar com ela; manter o texto como principal |
| Termos do VLibras | Confirmar antes do Marco 4 |
| Dados pessoais | Não guardar vídeo; dados protegidos pelas regras de segurança do Firestore |

## Testes com ela

Cada marco termina com teste no celular dela. Os resultados (o que funcionou, o que confundiu, o que faltou) guiam o próximo passo.
