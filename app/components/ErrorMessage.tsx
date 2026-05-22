
interface ErrorMessageProps {
  message: string
}

export default function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="bg-red-900/50 border border-red-700 rounded-lg p-4 mb-6 text-red-300">
      {message}
    </div>
  )
}