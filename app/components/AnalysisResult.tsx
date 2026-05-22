interface AnalysisResultProps {
  content: string
}

export default function AnalysisResult({ content }: AnalysisResultProps) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 whitespace-pre-wrap text-gray-200 leading-relaxed max-h-[500px] overflow-y-auto">
      {content}
    </div>
  )
}