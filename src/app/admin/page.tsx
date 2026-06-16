'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const CATEGORIES = ['Anime', 'Gaming', 'Nature', 'Cars', 'Movies', 'Abstract', 'Technology'];

function generateMetadata(filename: string) {
  // Remove extension
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, "");
  
  // Convert something like "ichigo_4k_wallpaper" to "Ichigo Wallpaper"
  // First replace underscores and hyphens with spaces
  let title = nameWithoutExt.replace(/[_-]/g, " ");
  // Remove "4k", "8k", "hd" etc if present
  title = title.replace(/\b(4k|8k|hd|1080p|2160p)\b/gi, "").trim();
  // Capitalize words
  title = title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  // Ensure it has "Wallpaper" at the end if not present
  if (!title.toLowerCase().includes('wallpaper')) {
    title += ' Wallpaper';
  }

  // Tags generation
  const words = nameWithoutExt.toLowerCase().split(/[_\s-]/);
  const tagsList = new Set(words.filter(w => w.length > 2));
  tagsList.add('anime'); // default tag based on platform
  if (nameWithoutExt.toLowerCase().includes('4k')) tagsList.add('4k');
  
  // Category detection
  let category = 'Anime'; // Default
  const lowerName = nameWithoutExt.toLowerCase();
  if (lowerName.includes('car') || lowerName.includes('gtr') || lowerName.includes('porsche')) category = 'Cars';
  if (lowerName.includes('game') || lowerName.includes('cyberpunk') || lowerName.includes('halo')) category = 'Gaming';
  if (lowerName.includes('nature') || lowerName.includes('landscape') || lowerName.includes('forest')) category = 'Nature';
  if (lowerName.includes('abstract') || lowerName.includes('minimal')) category = 'Abstract';

  return {
    title: title.replace(/\s+/g, ' ').trim(), // remove double spaces
    category,
    tags: Array.from(tagsList).join(',')
  };
}

export default function AdminPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] }
  });

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setStatus(null);
    let uploadedCount = 0;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setStatus({ type: 'error', message: 'Cloudinary environment variables are missing' });
      setUploading(false);
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      try {
        // 1. Upload to Cloudinary
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);

        const cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
          method: 'POST',
          body: formData,
        });

        if (!cloudinaryRes.ok) {
          throw new Error('Cloudinary upload failed');
        }

        const cloudinaryData = await cloudinaryRes.json();
        
        // 2. Extract dimensions and URL
        const { secure_url, width, height } = cloudinaryData;
        const resolution = `${width}x${height}`;

        // 3. Generate Metadata
        const { title, category, tags } = generateMetadata(file.name);

        // 4. Save to Supabase
        const dbRes = await fetch('/api/admin/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            category,
            resolution,
            image_url: secure_url,
            tags
          }),
        });

        if (!dbRes.ok) {
          throw new Error('Database save failed');
        }

        uploadedCount++;
        setProgress(Math.round((uploadedCount / files.length) * 100));
      } catch (err: any) {
        setStatus({ type: 'error', message: err.message || 'Failed to upload ' + file.name });
        break;
      }
    }

    if (uploadedCount === files.length) {
      setStatus({ type: 'success', message: `Successfully uploaded and processed ${uploadedCount} wallpapers!` });
      setFiles([]);
    }
    
    setUploading(false);
    setTimeout(() => setProgress(0), 2000);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="container" style={{ padding: '40px 24px', maxWidth: '800px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '24px' }}>Admin Dashboard</h1>
      
      <div className="glass" style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Upload Wallpapers</h2>
          <p className="text-secondary">Drag and drop premium anime wallpapers here. Metadata and resolution will be automatically generated.</p>
        </div>

        <div 
          {...getRootProps()} 
          style={{ 
            border: `2px dashed ${isDragActive ? 'var(--text-primary)' : 'var(--border-color)'}`,
            borderRadius: '16px', padding: '64px 32px', textAlign: 'center', cursor: 'pointer',
            background: isDragActive ? 'rgba(240, 245, 249, 0.05)' : 'transparent',
            transition: 'all var(--transition-fast)'
          }}
        >
          <input {...getInputProps()} />
          <UploadCloud size={48} className="text-muted" style={{ margin: '0 auto 16px' }} />
          <p style={{ fontSize: '18px', fontWeight: 500 }}>
            {isDragActive ? 'Drop files here' : 'Drag & drop image files here, or click to select'}
          </p>
          <p className="text-muted" style={{ marginTop: '8px', fontSize: '14px' }}>Supports JPG, PNG, WEBP</p>
        </div>

        {files.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Selected Files ({files.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
              {files.map((file, i) => (
                <div key={i} className="glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
                  <span style={{ fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</span>
                  <button className="text-secondary" style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => removeFile(i)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {status && (
          <div className="glass" style={{ 
            padding: '16px', display: 'flex', alignItems: 'center', gap: '12px',
            background: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            borderColor: status.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'
          }}>
            {status.type === 'success' ? <CheckCircle size={20} color="#10B981" /> : <AlertCircle size={20} color="#EF4444" />}
            <span style={{ color: status.type === 'success' ? '#10B981' : '#EF4444' }}>{status.message}</span>
          </div>
        )}

        {uploading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
              <span>Uploading & Processing...</span>
              <span>{progress}%</span>
            </div>
            <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progress}%`, background: 'var(--text-primary)', transition: 'width 0.2s ease' }} />
            </div>
          </div>
        )}

        <button 
          className="btn" 
          onClick={handleUpload} 
          disabled={!files.length || uploading}
          style={{ opacity: (!files.length || uploading) ? 0.5 : 1, width: '100%' }}
        >
          {uploading ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Processing...</> : <><UploadCloud size={18} /> Upload All</>}
        </button>

      </div>
    </div>
  );
}
