export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Circle5Eco Invoice Generator</h1>
        <p className="text-lg text-gray-600 mb-8">
          Professional invoice management and tracking system
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/login"
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Get Started
          </a>
        </div>
      </div>
    </main>
  )
}
