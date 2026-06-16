'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Download, Heart, Share2, Maximize2 } from 'lucide-react';
import type { Wallpaper } from '@/types/database.types';

interface Props {
  wallpaper: Wallpaper;
}

export default function WallpaperCard({ wallpaper }: Props) {
  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    // In production, this would call an API route to increment download count
    // then trigger the actual download
    const response = await fetch(`/api/download/${wallpaper.id}`, { method: 'POST' });
    if (response.ok) {
      const { url } = await response.json();
      window.open(url, '_blank');
    }
  };

  return (
    <Link href={`/wallpaper/${wallpaper.id}`} className="card-hover">
      <div className="glass" style={{ position: 'relative', padding: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', borderRadius: '16px', overflow: 'hidden' }}>
          <Image
            src={wallpaper.image_url}
            alt={wallpaper.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            style={{ objectFit: 'cover' }}
            className="img-hover"
            priority={false}
          />
          <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px' }}>
            <span className="glass" style={{ padding: '4px 8px', fontSize: '12px', fontWeight: 600, background: 'rgba(30, 32, 34, 0.4)' }}>
              {wallpaper.resolution}
            </span>
          </div>
          
          {/* Hover overlay for quick actions */}
          <div className="overlay" style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)', opacity: 0,
            transition: 'opacity var(--transition-fast)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px'
          }}>
            <button className="btn btn-glass" style={{ padding: '12px', borderRadius: '50%' }} onClick={(e) => { e.preventDefault(); /* Preview */ }}>
              <Maximize2 size={20} />
            </button>
            <button className="btn btn-glass" style={{ padding: '12px', borderRadius: '50%' }} onClick={(e) => { e.preventDefault(); /* Favorite */ }}>
              <Heart size={20} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2" style={{ padding: '0 4px' }}>
          <div className="flex justify-between items-center">
            <h3 style={{ fontSize: '16px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {wallpaper.title}
            </h3>
            <span className="text-secondary" style={{ fontSize: '12px' }}>
              <Download size={14} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }}/>
              {wallpaper.downloads}
            </span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-muted" style={{ fontSize: '13px' }}>{wallpaper.category}</span>
            <div className="flex gap-2">
              <button className="btn btn-glass" style={{ padding: '6px', borderRadius: '8px' }} onClick={handleDownload}>
                <Download size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .glass:hover .overlay {
          opacity: 1;
        }
      `}</style>
    </Link>
  );
}
