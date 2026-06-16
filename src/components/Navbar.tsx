'use client';

import Link from 'next/link';
import { Search, Upload, Heart, Moon } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="glass-nav">
      <div className="container flex items-center justify-between" style={{ height: '72px' }}>
        <Link href="/" className="flex items-center gap-2">
          <span style={{ fontSize: '24px', fontWeight: 'bold', letterSpacing: '-0.5px' }}>
            AnitiKrish
          </span>
        </Link>
        
        <div className="flex items-center gap-6" style={{ fontWeight: 500 }}>
          <Link href="/" className="text-secondary hover:text-primary transition-fast">Home</Link>
          <Link href="/categories" className="text-secondary hover:text-primary transition-fast">Categories</Link>
          <Link href="/trending" className="text-secondary hover:text-primary transition-fast">Trending</Link>
        </div>
        
        <div className="flex items-center gap-4">
          <Link href="/search" className="btn btn-glass" style={{ padding: '8px', borderRadius: '50%' }}>
            <Search size={20} />
          </Link>
          <Link href="/favorites" className="btn btn-glass" style={{ padding: '8px', borderRadius: '50%' }}>
            <Heart size={20} />
          </Link>
          <Link href="/admin" className="btn btn-glass" style={{ padding: '8px 16px', borderRadius: '20px' }}>
            <Upload size={18} />
            <span>Upload</span>
          </Link>
          <button className="btn btn-glass" style={{ padding: '8px', borderRadius: '50%' }}>
            <Moon size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
}
