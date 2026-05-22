"use client"

import { useState } from "react"
import SearchBar from "./components/SearchBar"
import AnalysisResult from "./components/AnalysisResult"
import ErrorMessage from "./components/ErrorMessage"
import LoadingSpinner from "./components/LoadingSpinner"

export default function Home() {
  const [url, setUrl] = useState("")
  const [analysis, setAnalysis] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function analyze() {
    if (!url) return
    setLoading(true)
    setError("")
    setAnalysis("")

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error)
      } else {
        setAnalysis(data.analysis)
      }
    } catch (e) {
      setError("Erro ao conectar com o servidor.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-4xl font-bold mb-2">GitHub Analyzer</h1>
        <p className="text-gray-400 mb-8">Analise qualquer repositório público com IA</p>

        <SearchBar
          url={url}
          setUrl={setUrl}
          onAnalyze={analyze}
          loading={loading}
        />

        {error && <ErrorMessage message={error} />}
        {loading && <LoadingSpinner />}
        {analysis && <AnalysisResult content={analysis} />}

      </div>
    </main>
  )
}