export default function LoadingState() {
  return (
    <div className="space-y-6 p-6">
      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <div className="skeleton h-4 w-24 rounded mb-4" />
            <div className="skeleton h-8 w-32 rounded" />
          </div>
        ))}
      </div>

      {/* Content Skeleton */}
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-spotify-darkgray rounded-lg border border-spotify-lightgray/20 p-4">
            <div className="flex items-center gap-4">
              <div className="skeleton w-16 h-16 rounded" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-48 rounded" />
                <div className="skeleton h-3 w-32 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
