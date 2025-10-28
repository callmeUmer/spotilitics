'use client';

import { TimeRange } from '@/types/spotify';

interface TimeRangeSelectorProps {
  selected: TimeRange;
  onChange: (range: TimeRange) => void;
}

const timeRanges: { value: TimeRange; label: string }[] = [
  { value: 'short_term', label: 'Last 4 Weeks' },
  { value: 'medium_term', label: '6 Months' },
  { value: 'long_term', label: 'All Time' },
];

export default function TimeRangeSelector({ selected, onChange }: TimeRangeSelectorProps) {
  return (
    <div className="inline-flex bg-spotify-darkgray rounded-lg p-1 border border-spotify-lightgray/20">
      {timeRanges.map((range) => (
        <button
          key={range.value}
          onClick={() => onChange(range.value)}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
            selected === range.value
              ? 'bg-spotify-green text-white shadow-lg'
              : 'text-spotify-gray hover:text-spotify-white'
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
