interface SearchBarProps {
  url: string
  setUrl: (value: string) => void
  onAnalyze: () => void
  loading: boolean
}

export default function SearchBar({ url, setUrl, onAnalyze, loading }: SearchBarProps) {
  return (
    <div className="flex gap-3 mb-6">
      <input
        type="text"
        value={url}
        onChange={e => setUrl(e.target.value)}
        onKeyDown={e => e.key === "Enter" && onAnalyze()}
        placeholder="https://github.com/user/repo"
        className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 outline-none focus:border-blue-500 transition-colors"
      />
      <button
        onClick={onAnalyze}
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-6 py-3 rounded-lg font-medium transition-colors"
      >
        {loading ? "Analisando..." : "Analisar"}
      </button>
    </div>
  )
}