import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const { error } = await supabaseAdmin
      .from('wallpapers')
      .insert([
        {
          title: data.title,
          category: data.category,
          resolution: data.resolution,
          image_url: data.image_url,
          tags: data.tags,
          downloads: 0
        }
      ]);

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Automatically refresh the website
    revalidatePath('/');
    revalidatePath('/categories');
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
