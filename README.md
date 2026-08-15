# 🎹 Medley Assist - PWA para Reconhecimento de Cifras ao Vivo

**Medley Assist** é um aplicativo web progressivo (PWA) projetado para **tecladistas e músicos em apresentações ao vivo**. O app utiliza o microfone do celular continuamente para reconhecer em tempo real a música/louvor que está sendo cantada no palco e, através de um sistema de confirmação e debounce inteligente, abre automaticamente a cifra correspondente no **Cifra Club**.

---

## 🚀 Funcionalidades Principais

- 🎙️ **Captura Contínua e Streaming de Áudio**: Microfone ativo com reconexão automática e cancelamento de ruído.
- 🧠 **Motor de Identificação Musical Desacoplado**: Algoritmo de correspondência fuzzy, n-grams e sobreposição de frases-chave (*Key Phrases*) sobre um banco de letras.
- 🛡️ **Mecanismo de Confirmação & Anti-Oscilação (Debounce)**:
  - Exige **múltiplas confirmações consecutivas** antes de considerar uma nova música confirmada.
  - **Cooldown de 10 segundos** após cada troca para evitar oscilações no meio de frases transitórias.
  - **Prevenção de Duplicatas**: Não reabre a mesma música que já está em execução.
- 🔗 **Resolução Segura do Cifra Club (`findCifraClubUrl`)**:
  - Gera URLs de busca e slugs canônicos seguros sem realizar scraping agressivo ou violar termos de serviço.
- 🌙 **Interface de Palco (Dark Stage Mode)**:
  - Fundo escuro de alto contraste, tipografia gigante para leitura fácil na estante do teclado a 1–2 metros de distância.
  - Indicador visual animado de status (`OUVINDO`, `CONFIRMANDO`, `COOLDOWN`).
  - Histórico visual do medley (`✓ Me Ama ➔ Tu És / Águas Purificadoras`).
- ☀️ **Manutenção de Tela Ativa (Screen Wake Lock)**: Impede que a tela do celular apague durante o show/culto.
- 📱 **PWA Instalável**: Suporte a `manifest.json` e Service Worker para rodar em tela cheia no Android e iOS.

---

## 🏗️ Arquitetura do Sistema

```text
               Microfone do Dispositivo
                         ↓
                   Audio Stream
                         ↓
               Speech-to-Text Engine
        ┌────────────────┴────────────────┐
        ↓                                 ↓
 Web Speech API (Nativo)      Google Cloud Speech-to-Text (Serverless)
        └────────────────┬────────────────┘
                         ↓
                    Text Buffer
                         ↓
             Music Identification Engine
      (Fuzzy N-Gram & Key Phrases Matcher)
                         ↓
             Confidence / Debounce Engine
         (Múltiplas Confirmações + Cooldown)
                         ↓
               findCifraClubUrl(title, artist)
                         ↓
          Navegação Automática no Cifra Club
```

---

## 🛠️ Tecnologias Utilizadas

- **Next.js 14** (React 18, TypeScript)
- **Tailwind CSS** (Tema escuro de alto contraste para palco)
- **Lucide Icons**
- **Google Cloud Speech-to-Text API** (Backend serverless seguro)
- **Web Speech API** (Transcrição contínua no navegador)
- **Screen Wake Lock API**
- **Service Worker & Web App Manifest**

---

## ⚙️ Como Executar o Projeto

### 1. Pré-requisitos
- Node.js 18+ instalado.

### 2. Execução Imediata (Servidor Local)
Para iniciar o servidor local:
```bash
node server.js
```
Acesse no navegador: `http://localhost:3000`

### 3. Execução em Ambiente Next.js Completo
```bash
npm install
npm run dev
```

### 4. Execução dos Testes Unitários Automatizados
```bash
npm test
# ou
node --test test/*.test.js
```

---

## 🔐 Configuração do Google Cloud Speech-to-Text (Opcional)

Por padrão, o Medley Assist já funciona imediatamente utilizando a **Web Speech API** (nativa no Google Chrome no celular/desktop) e com o **Simulador de Medley**.

Caso deseje ativar o streaming via **Google Cloud Speech-to-Text no backend**:

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/).
2. Crie ou selecione um projeto GCP.
3. Ative a API **Cloud Speech-to-Text API**.
4. Crie uma **Conta de Serviço (Service Account)** com a permissão `Cloud Speech Client` ou `roles/speech.client`.
5. Gere uma chave em formato **JSON**.
6. Preencha as credenciais no arquivo `.env.local` na raiz do projeto:

```env
GCP_PROJECT_ID="seu-id-do-projeto"
GCP_CLIENT_EMAIL="medley-sa@seu-projeto.iam.gserviceaccount.com"
GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nSUA_CHAVE_PRIVADA_AQUI\n-----END PRIVATE KEY-----\n"
```
*(Ou aponte `GOOGLE_APPLICATION_CREDENTIALS=/caminho/para/chave.json`)*.

---

## 🎵 Exemplo de Fluxo de Uso em Medley

1. O tecladista clica em **INICIAR** na estante do teclado.
2. O cantor inicia o louvor: *"Ele me ama, ele me ama..."*
3. O Medley Assist transcreve os trechos, atinge 3 confirmações e **identifica "Me Ama" (André Valadão)** com 94% de confiança.
4. O app abre automaticamente a página da cifra no Cifra Club e entra em **cooldown de 10 segundos**.
5. Em seguida, a banda faz a transição espontânea para: *"Tu és mais, tu és mais... águas purificadoras..."*
6. O Medley Assist detecta a nova sequência, atinge as confirmações necessárias e **troca a cifra para "Tu És / Águas Purificadoras" (Diante do Trono)**.
7. O histórico exibe a sequência completa do medley executado.
