import WallpaperCard from '@/components/WallpaperCard';
import { supabase } from '@/lib/supabase';
import { Search } from 'lucide-react';
import Link from 'next/link';

// Mock data as fallback for UI development before DB is populated
const MOCK_WALLPAPERS = [
  {
    id: '1',
    created_at: new Date().toISOString(),
    title: 'Cyber City Nights',
    category: 'Cyberpunk',
    resolution: '4K',
    image_url: 'https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?q=80&w=2000&auto=format&fit=crop',
    tags: ['city', 'neon', 'dark'],
    downloads: 1240
  },
  {
    id: '2',
    created_at: new Date().toISOString(),
    title: 'Serene Landscape',
    category: 'Nature',
    resolution: 'Ultrawide',
    image_url: 'https://images.unsplash.com/photo-1542224566-6e85f2e10ce3?q=80&w=2000&auto=format&fit=crop',
    tags: ['mountain', 'sky', 'clouds'],
    downloads: 856
  },
  {
    id: '3',
    created_at: new Date().toISOString(),
    title: 'Neon Genesis Evangelion Art',
    category: 'Mecha',
    resolution: '1080p',
    image_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=2000&auto=format&fit=crop',
    tags: ['anime', 'robot', 'eva'],
    downloads: 3241
  },
  {
    id: '4',
    created_at: new Date().toISOString(),
    title: 'Samurai Champloo Vibe',
    category: 'Action',
    resolution: '4K',
    image_url: 'https://images.unsplash.com/photo-1580136608260-4ebf15facdaf?q=80&w=2000&auto=format&fit=crop',
    tags: ['sword', 'sunset', 'samurai'],
    downloads: 943
  }
];

export const revalidate = 60; // Revalidate every 60 seconds

export default async function Home() {
  const { data: wallpapers, error } = await supabase
    .from('wallpapers')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(12);

  const displayWallpapers = wallpapers?.length ? wallpapers : MOCK_WALLPAPERS;

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      
      {/* Hero Section */}
      <section style={{ padding: '80px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
        <h1 style={{ fontSize: '64px', fontWeight: 800, letterSpacing: '-2px', lineHeight: 1.1 }}>
          Premium Anime<br />
          <span className="text-secondary">Wallpapers</span>
        </h1>
        <p className="text-muted" style={{ fontSize: '20px', maxWidth: '600px' }}>
          Ultra-high quality, hand-picked anime wallpapers for your desktop and mobile devices.
        </p>
        
        <div className="glass" style={{ display: 'flex', alignItems: 'center', padding: '8px', borderRadius: '32px', width: '100%', maxWidth: '600px', marginTop: '16px' }}>
          <Search size={24} className="text-muted" style={{ margin: '0 16px' }} />
          <input 
            type="text" 
            placeholder="Search anime, characters, or tags..." 
            style={{ 
              background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', 
              fontSize: '18px', width: '100%', padding: '12px 0' 
            }} 
          />
          <button className="btn" style={{ borderRadius: '24px', padding: '12px 32px' }}>
            Search
          </button>
        </div>
      </section>

      {/* Categories */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 style={{ fontSize: '24px', fontWeight: 600 }}>Popular Categories</h2>
          <Link href="/categories" className="text-secondary hover:text-primary transition-fast">View all</Link>
        </div>
        <div className="flex gap-4" style={{ overflowX: 'auto', paddingBottom: '16px', scrollbarWidth: 'none' }}>
          {['Cyberpunk', 'Mecha', 'Slice of Life', 'Fantasy', 'Action', 'Dark', 'Nature'].map(cat => (
            <Link key={cat} href={`/categories/${cat.toLowerCase()}`} className="glass" style={{ padding: '16px 32px', whiteSpace: 'nowrap', fontWeight: 500, borderRadius: '16px', transition: 'background var(--transition-fast)' }}>
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Trending / Newest */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 style={{ fontSize: '24px', fontWeight: 600 }}>Newest Additions</h2>
        </div>
        <div className="grid grid-cols-4 grid-gap">
          {displayWallpapers.map(wp => (
            <WallpaperCard key={wp.id} wallpaper={wp as any} />
          ))}
        </div>
      </section>

    </div>
  );
}
