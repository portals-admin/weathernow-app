interface SavedLocationsProps {
  locations: string[];
  onSelect: (city: string) => void;
}

export function SavedLocations({ locations, onSelect }: SavedLocationsProps) {
  if (locations.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <span className="text-white/50 text-sm self-center">Saved:</span>
      {locations.map((loc) => (
        <button
          key={loc}
          onClick={() => onSelect(loc)}
          className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm border border-white/20 transition-all"
        >
          {loc}
        </button>
      ))}
    </div>
  );
}
