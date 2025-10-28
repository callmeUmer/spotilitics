'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: number;
  icon?: React.ReactNode;
  gradient?: string;
}

export default function StatCard({
  label,
  value,
  trend,
  icon,
  gradient = 'from-spotify-green/20 to-transparent',
}: StatCardProps) {
  const getTrendIcon = () => {
    if (!trend) return <Minus className="w-3 h-3" />;
    if (trend > 0) return <TrendingUp className="w-3 h-3" />;
    return <TrendingDown className="w-3 h-3" />;
  };

  const getTrendColor = () => {
    if (!trend) return 'text-spotify-gray';
    if (trend > 0) return 'text-green-500';
    return 'text-red-500';
  };

  return (
    <div className="relative overflow-hidden bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6 hover:scale-105 transition-transform duration-200">
      {/* Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10`} />

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-2">
          <p className="text-sm text-spotify-gray font-medium">{label}</p>
          {icon && <div className="text-spotify-green opacity-70">{icon}</div>}
        </div>

        <div className="flex items-end justify-between">
          <p className="text-3xl font-bold text-spotify-white">{value}</p>

          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-semibold ${getTrendColor()}`}>
              {getTrendIcon()}
              <span>{Math.abs(trend)}%</span>
            </div>
          )}
        </div>

        {trend !== undefined && (
          <p className="text-xs text-spotify-gray mt-1">from last week</p>
        )}
      </div>
    </div>
  );
}
