'use client';

import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Music,
  Mic2,
  BarChart3,
  Clock,
  Headphones,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';

const navigation = [
  { name: 'Overview', href: '/dashboard', icon: Home },
  { name: 'Top Tracks', href: '/dashboard/tracks', icon: Music },
  { name: 'Top Artists', href: '/dashboard/artists', icon: Mic2 },
  { name: 'Audio Analysis', href: '/dashboard/analysis', icon: BarChart3 },
  { name: 'Listening History', href: '/dashboard/history', icon: Clock },
  { name: 'Currently Playing', href: '/dashboard/playing', icon: Headphones },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarContent = (
    <>
      {/* User Profile */}
      <div className="p-6 border-b border-spotify-lightgray/20">
        <div className="flex items-center gap-3">
          {session?.user?.image ? (
            <Image
              src={session.user.image}
              alt={session.user.name || 'User'}
              width={48}
              height={48}
              className="rounded-full"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-spotify-lightgray flex items-center justify-center">
              <span className="text-xl font-semibold">
                {session?.user?.name?.[0] || 'U'}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">
              {session?.user?.name || 'User'}
            </p>
            <p className="text-xs text-spotify-gray truncate">
              {session?.user?.email || ''}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-spotify-lightgray text-spotify-white'
                  : 'text-spotify-gray hover:text-spotify-white hover:bg-spotify-lightgray/50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.name}</span>
              {isActive && (
                <div className="ml-auto w-1 h-6 bg-spotify-green rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-spotify-lightgray/20">
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-spotify-gray hover:text-spotify-white hover:bg-spotify-lightgray/50 w-full transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-spotify-darkgray border-r border-spotify-lightgray/20 h-screen sticky top-0">
        {/* Logo */}
        <div className="p-6 border-b border-spotify-lightgray/20">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-spotify-green to-green-400 bg-clip-text text-transparent">
            Spolitics
          </h1>
        </div>
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-spotify-darkgray border-b border-spotify-lightgray/20">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-spotify-green to-green-400 bg-clip-text text-transparent">
            Spolitics
          </h1>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-spotify-lightgray/50 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <>
          {/* Overlay */}
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Sidebar */}
          <aside className="lg:hidden fixed top-0 left-0 bottom-0 w-64 bg-spotify-darkgray z-50 flex flex-col animate-slide-in">
            <div className="p-6 border-b border-spotify-lightgray/20">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-spotify-green to-green-400 bg-clip-text text-transparent">
                Spolitics
              </h1>
            </div>
            {sidebarContent}
          </aside>
        </>
      )}
    </>
  );
}
