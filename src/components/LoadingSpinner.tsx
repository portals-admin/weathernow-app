export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-4 py-12" role="status" aria-label="Loading weather data">
      <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      <p className="text-white/70 text-sm">Fetching weather data...</p>
    </div>
  );
}
