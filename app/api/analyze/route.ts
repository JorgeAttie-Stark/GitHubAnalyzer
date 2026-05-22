import Groq, { AuthenticationError, RateLimitError } from "groq-sdk"
import { NextResponse, NextRequest } from "next/server"

// apiKey resolved per request below; client recreated to use trimmed key

const rateLimit = new Map<string, { count: number; start: number }>()
const MAX_README_CHARS = 15_000

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000
  const maxRequests = 10

  if (!rateLimit.has(ip)) {
    rateLimit.set(ip, { count: 1, start: now })
    return true
  }

  const data = rateLimit.get(ip)!

  if (now - data.start > windowMs) {
    rateLimit.set(ip, { count: 1, start: now })
    return true
  }

  if (data.count >= maxRequests) return false

  data.count++
  return true
}

function parseRepoUrl(url: string): string | null {
  const match = url.match(/github\.com\/([^/?#]+)\/([^/?#]+)/i)
  if (!match) return null
  const [, owner, repo] = match
  return `https://api.github.com/repos/${owner}/${repo.replace(/\.git$/, "")}`
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "unknown"

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto." },
      { status: 429 }
    )
  }

  const apiKey = process.env.GROQ_API_KEY?.trim()

  if (!apiKey) {
    return NextResponse.json(
      { error: "GROQ_API_KEY não configurada no servidor." },
      { status: 500 }
    )
  }

  if (!apiKey.startsWith("gsk_")) {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY inválida: chaves da Groq começam com gsk_. Crie uma em https://console.groq.com/keys e cole só o valor da chave (sem aspas)."
      },
      { status: 500 }
    )
  }

  const { url } = await request.json()

  if (!url || !url.includes("github.com")) {
    return NextResponse.json(
      { error: "URL inválida. Use uma URL do GitHub." },
      { status: 400 }
    )
  }

  const apiUrl = parseRepoUrl(url)
  if (!apiUrl) {
    return NextResponse.json(
      { error: "URL inválida. Use o formato https://github.com/owner/repo" },
      { status: 400 }
    )
  }

  const readmeRes = await fetch(`${apiUrl}/readme`, {
    headers: { Accept: "application/vnd.github.v3.raw" }
  })

  if (!readmeRes.ok) {
    return NextResponse.json(
      { error: "README não encontrado nesse repositório." },
      { status: 404 }
    )
  }

  let readme = await readmeRes.text()
  if (readme.length > MAX_README_CHARS) {
    readme =
      readme.slice(0, MAX_README_CHARS) +
      "\n\n[README truncado — repositório muito grande para análise completa.]"
  }

  try {
    const groq = new Groq({ apiKey })
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "Você analisa repositórios GitHub em português. Resuma propósito, stack/tecnologias, público-alvo e pontos de destaque. Seja objetivo (máx. ~400 palavras)."
        },
        {
          role: "user",
          content: `Repositório: ${url}\n\nREADME:\n${readme}`
        }
      ],
      temperature: 0.4,
      max_tokens: 1024
    })

    const analysis = completion.choices[0]?.message?.content?.trim()
    if (!analysis) {
      return NextResponse.json(
        { error: "A IA não retornou uma análise. Tente novamente." },
        { status: 502 }
      )
    }

    return NextResponse.json({ analysis })
  } catch (err: unknown) {
    if (err instanceof AuthenticationError) {
      return NextResponse.json(
        {
          error:
            "Chave da Groq inválida. Atualize GROQ_API_KEY em .env.local (https://console.groq.com/keys) e reinicie o servidor."
        },
        { status: 500 }
      )
    }

    if (err instanceof RateLimitError) {
      return NextResponse.json(
        { error: "Limite da Groq atingido. Aguarde um momento e tente de novo." },
        { status: 429 }
      )
    }

    return NextResponse.json(
      { error: "Erro ao gerar análise com IA. Tente novamente." },
      { status: 502 }
    )
  }
}
