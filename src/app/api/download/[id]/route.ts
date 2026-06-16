import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id;

    // 1. Fetch current wallpaper to get URL and current download count
    const { data: wallpaper, error: fetchError } = await supabaseAdmin
      .from('wallpapers')
      .select('image_url, downloads')
      .eq('id', id)
      .single();

    if (fetchError || !wallpaper) {
      return NextResponse.json({ error: 'Wallpaper not found' }, { status: 404 });
    }

    // 2. Increment download count
    const { error: updateError } = await supabaseAdmin
      .from('wallpapers')
      .update({ downloads: wallpaper.downloads + 1 })
      .eq('id', id);

    if (updateError) {
      console.error('Failed to increment downloads:', updateError);
      // We don't fail the download if counter fails, just log it
    }

    // 3. Format Cloudinary URL for attachment download
    // Cloudinary supports adding 'fl_attachment' to force download
    // E.g., replace /upload/ with /upload/fl_attachment/
    const downloadUrl = wallpaper.image_url.replace('/upload/', '/upload/fl_attachment/');

    return NextResponse.json({ url: downloadUrl });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
