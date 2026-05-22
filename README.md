<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=12,20,24&height=200&section=header&text=GitHub%20Analyzer&fontSize=60&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Analise%20qualquer%20repo%20com%20IA&descAlignY=58&descSize=16" alt="GitHub Analyzer banner" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind 4" />
  <img src="https://img.shields.io/badge/Groq-llama--3.3--70b-F55036?style=for-the-badge&logo=meta&logoColor=white" alt="Groq llama 3.3" />
</p>

<p align="center">
  <b>Analise qualquer repositório público do GitHub com IA — em segundos.</b>
</p>

---

Cole a URL de um repositório, e um modelo da [Groq](https://groq.com) lê o README e devolve um resumo objetivo em português: propósito, stack, público-alvo e pontos de destaque.

---

## Stack

- **Next.js 16** (App Router) — `app/api/analyze/route.ts` expõe a rota de análise
- **React 19** + **Tailwind CSS 4** para a UI
- **Groq SDK** com `llama-3.3-70b-versatile` para a inferência
- **TypeScript** em todo o projeto

---

## Como rodar

### 1. Instale as dependências

```bash
npm install
```

### 2. Configure sua chave da Groq

Crie uma chave gratuita em [console.groq.com/keys](https://console.groq.com/keys) e adicione em `.env.local`:

```bash
GROQ_API_KEY=gsk_...
```

> A chave precisa começar com `gsk_` — a API valida isso antes de chamar o modelo.

### 3. Suba o servidor de desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) e cole uma URL do GitHub.

> O script `scripts/dev.mjs` mata processos órfãos da porta 3000 antes de subir o Next — útil quando um dev anterior travou.

---

## Como funciona

```
┌─────────────┐    POST /api/analyze    ┌──────────────────┐
│   Browser   │ ───────────────────────▶│  Next.js Route   │
└─────────────┘                          └────────┬─────────┘
                                                  │
                                  ┌───────────────┼───────────────┐
                                  ▼                               ▼
                          ┌──────────────┐              ┌──────────────┐
                          │  GitHub API  │              │   Groq LLM   │
                          │  (/readme)   │              │  llama-3.3   │
                          └──────────────┘              └──────────────┘
```

1. O frontend (`app/page.tsx`) envia a URL pro endpoint `/api/analyze`
2. A rota baixa o README via `api.github.com/repos/{owner}/{repo}/readme`
3. O conteúdo é truncado em **15.000 caracteres** quando necessário
4. A Groq gera um resumo de até ~400 palavras com `temperature: 0.4`
5. O resultado volta como markdown e é renderizado na tela

---

## Proteções já embutidas

| Proteção | Onde | O que faz |
|----------|------|-----------|
| Rate limit por IP | `app/api/analyze/route.ts` | 10 requisições/minuto por IP |
| Validação de URL | `parseRepoUrl()` | Aceita só URLs no formato `github.com/owner/repo` |
| Truncamento de README | `MAX_README_CHARS` | Evita estourar o contexto do modelo |
| Tratamento de erros da Groq | `AuthenticationError`, `RateLimitError` | Mensagens de erro humanas pro usuário |

---

## Estrutura do projeto

```
app/
├── api/analyze/route.ts        ← endpoint POST que orquestra GitHub + Groq
├── components/
│   ├── SearchBar.tsx           ← input + botão
│   ├── AnalysisResult.tsx      ← renderização do markdown da IA
│   ├── LoadingSpinner.tsx
│   └── ErrorMessage.tsx
└── page.tsx                    ← composição da home
scripts/
└── dev.mjs                     ← dev server com cleanup de porta
```

---

## Scripts

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Sobe o Next em dev mode (porta 3000) |
| `npm run build` | Build de produção |
| `npm start` | Serve o build |
| `npm run lint` | Roda o ESLint |

---

## Troubleshooting

**`GROQ_API_KEY inválida`** → A chave precisa começar com `gsk_`. Sem aspas, sem espaços. Reinicie o servidor após editar `.env.local`.

**`README não encontrado`** → O repositório existe, mas não tem README. A análise depende dele.

**`Muitas requisições`** → Você bateu no rate limit local de 10/min. Aguarde o reset da janela.

**`Limite da Groq atingido`** → Rate limit da Groq, não do app. Espere alguns segundos.

---

## Licença

MIT
