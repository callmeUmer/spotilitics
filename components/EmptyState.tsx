import { Music } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

export default function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-spotify-lightgray/30 p-6 rounded-full mb-4">
        {icon || <Music className="w-12 h-12 text-spotify-gray" />}
      </div>
      <h3 className="text-xl font-semibold text-spotify-white mb-2">{title}</h3>
      <p className="text-spotify-gray text-center max-w-md">{description}</p>
    </div>
  );
}
