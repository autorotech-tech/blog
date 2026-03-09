export function PostCardSkeleton() {
  return (
    <div className="flex flex-col h-full rounded-lg border border-white/10 bg-slate-900/50 overflow-hidden animate-pulse">
      <div className="w-full h-48 bg-slate-700/50 rounded-t-lg" />
      <div className="p-4 space-y-3">
        <div className="h-6 w-3/4 bg-slate-700/50 rounded" />
        <div className="h-4 w-1/2 bg-slate-700/50 rounded" />
      </div>
      <div className="px-4 flex-grow space-y-2">
        <div className="h-4 w-full bg-slate-700/50 rounded" />
        <div className="h-4 w-full bg-slate-700/50 rounded" />
        <div className="h-4 w-2/3 bg-slate-700/50 rounded" />
        <div className="h-4 w-1/3 bg-slate-700/50 rounded" />
      </div>
      <div className="p-4">
        <div className="h-10 w-full bg-slate-700/50 rounded" />
      </div>
    </div>
  )
}
