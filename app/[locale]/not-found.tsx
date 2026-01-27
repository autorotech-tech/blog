import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold gradient-text mb-4">404</h1>
        <p className="text-slate-300 mb-8">Page not found</p>
        <Link 
          href="/en/blog" 
          className="text-[#00F5D4] hover:text-[#38bdf8] transition-colors"
        >
          Go to Blog
        </Link>
      </div>
    </div>
  )
}

