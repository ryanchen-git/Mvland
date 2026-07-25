import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export type SongListItem = {
  id: string;
  slug: string;
  title: string;
  singer: string;
  owner: string;
  views: number;
  comments: number;
  publishedAt: string;
  youtubeId: string;
};

export type SongDetail = SongListItem & {
  lyrics: string | null;
  description: string | null;
};

export type LatestSongsPage = {
  songs: SongListItem[];
  total: number;
  totalPages: number;
};

export const SONGS_PER_PAGE = 10;

const demoSongs: SongListItem[] = [
  { id: 'demo-1', slug: 'jay-chou-dao-xiang', title: '周杰倫 Jay Chou【稻香】Official MV', singer: '周杰倫', owner: 'jackyhow', views: 12458, comments: 23, publishedAt: '2008-05-22', youtubeId: 'sHD_z90ZKV0' },
  { id: 'demo-2', slug: 'jolin-tsai-tuo-xie', title: '蔡依林 Jolin Tsai【妥協】Official MV', singer: '蔡依林', owner: 'lovejolin', views: 8765, comments: 18, publishedAt: '2008-05-22', youtubeId: 'w_1Cy9A4h8I' },
  { id: 'demo-3', slug: 'mayday-tu-ran-hao-xiang-ni', title: '五月天 Mayday【突然好想你】官方完整版MV', singer: '五月天', owner: 'starrysky', views: 15632, comments: 31, publishedAt: '2008-05-21', youtubeId: 'o0D4a3VjhdY' },
  { id: 'demo-4', slug: 'she-zhong-guo-hua', title: 'S.H.E【中國話】Official MV', singer: 'S.H.E', owner: 'musiclife', views: 6542, comments: 14, publishedAt: '2008-05-21', youtubeId: 'Q2hlz5ZMg1U' },
  { id: 'demo-5', slug: 'leehom-wang-wei-yi', title: '王力宏 Leehom Wang【唯一】Official MV', singer: '王力宏', owner: 'encorewu', views: 7321, comments: 9, publishedAt: '2008-05-20', youtubeId: 'v1ux0p1Hkeg' },
  { id: 'demo-6', slug: 'angela-zhang-yin-xing-de-chi-bang', title: '張韶涵 Angela Zhang【隱形的翅膀】Official MV', singer: '張韶涵', owner: 'jackyhow', views: 9876, comments: 20, publishedAt: '2008-05-20', youtubeId: 'M31m-b2A7Mc' },
  { id: 'demo-7', slug: 'jj-lin-cao-cao', title: '林俊傑 JJ Lin【曹操】Official MV', singer: '林俊傑', owner: 'lovejolin', views: 6210, comments: 11, publishedAt: '2008-05-20', youtubeId: 'Wb3aTg9K6oQ' },
  { id: 'demo-8', slug: 'rainie-yang-ai-mei', title: '楊丞琳 Rainie Yang【曖昧】Official MV', singer: '楊丞琳', owner: 'starrysky', views: 5489, comments: 9, publishedAt: '2008-05-19', youtubeId: 'aUE5RcQyOQA' },
];

function getOwnerName(owner: { username: string } | { username: string }[] | null) {
  return (Array.isArray(owner) ? owner[0] : owner)?.username ?? 'mvland';
}

export const getLatestSongs = cache(async (requestedPage = 1): Promise<LatestSongsPage> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return { songs: demoSongs, total: demoSongs.length, totalPages: 1 };
  }

  try {
    const supabase = await createClient();
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? Math.floor(requestedPage) : 1;
    const { data, error, count } = await supabase
      .from('songs')
      .select('id, slug, title, singer, views, comments_count, published_at, youtube_id, owner:profiles!songs_owner_id_fkey(username)', { count: 'exact' })
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .range((page - 1) * SONGS_PER_PAGE, page * SONGS_PER_PAGE - 1);

    if (error || !data) return { songs: demoSongs, total: demoSongs.length, totalPages: 1 };

    const total = count ?? data.length;
    return {
      total,
      totalPages: Math.max(1, Math.ceil(total / SONGS_PER_PAGE)),
      songs: data.map((song) => ({
      id: song.id,
      slug: song.slug,
      title: song.title,
      singer: song.singer,
      owner: getOwnerName(song.owner),
      views: song.views,
      comments: song.comments_count,
      publishedAt: song.published_at?.slice(0, 10) ?? '',
      youtubeId: song.youtube_id,
      })),
    };
  } catch {
    return { songs: demoSongs, total: demoSongs.length, totalPages: 1 };
  }
});

export const getSongBySlug = cache(async (slug: string): Promise<SongDetail | null> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('songs')
    .select('id, slug, title, singer, views, comments_count, published_at, youtube_id, lyrics, description, owner:profiles!songs_owner_id_fkey(username)')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    singer: data.singer,
    owner: getOwnerName(data.owner),
    views: data.views,
    comments: data.comments_count,
    publishedAt: data.published_at?.slice(0, 10) ?? '',
    youtubeId: data.youtube_id,
    lyrics: data.lyrics,
    description: data.description,
  };
});

export const getSongsByOwner = cache(async (owner: string): Promise<SongListItem[]> => {
  if (owner !== 'mvland' || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('songs')
    .select('id, slug, title, singer, views, comments_count, published_at, youtube_id')
    .is('owner_id', null)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((song) => ({
    id: song.id,
    slug: song.slug,
    title: song.title,
    singer: song.singer,
    owner: 'mvland',
    views: song.views,
    comments: song.comments_count,
    publishedAt: song.published_at?.slice(0, 10) ?? '',
    youtubeId: song.youtube_id,
  }));
});

const legacyCategoryMap: Record<string, 'male' | 'female' | 'group'> = {
  '華語男歌手': 'male', '西洋男歌手': 'male',
  '華語女歌手': 'female', '西洋女歌手': 'female',
  '華語團體': 'group', '西洋團體': 'group',
};

export const getSongsByCategory = cache(async (categoryLabel: string): Promise<SongListItem[]> => {
  const category = legacyCategoryMap[categoryLabel];
  if (!category || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('songs')
    .select('id, slug, title, singer, views, comments_count, published_at, youtube_id')
    .eq('category', category)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((song) => ({
    id: song.id,
    slug: song.slug,
    title: song.title,
    singer: song.singer,
    owner: 'mvland',
    views: song.views,
    comments: song.comments_count,
    publishedAt: song.published_at?.slice(0, 10) ?? '',
    youtubeId: song.youtube_id,
  }));
});

export const searchSongs = cache(async (query: string): Promise<SongListItem[]> => {
  const keyword = query.trim();
  if (!keyword || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];

  const supabase = await createClient();
  const escapedKeyword = keyword.replace(/[%_,]/g, '\\$&');
  const { data, error } = await supabase
    .from('songs')
    .select('id, slug, title, singer, views, comments_count, published_at, youtube_id')
    .eq('is_published', true)
    .or(`title.ilike.%${escapedKeyword}%,singer.ilike.%${escapedKeyword}%`)
    .order('published_at', { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((song) => ({
    id: song.id,
    slug: song.slug,
    title: song.title,
    singer: song.singer,
    owner: 'mvland',
    views: song.views,
    comments: song.comments_count,
    publishedAt: song.published_at?.slice(0, 10) ?? '',
    youtubeId: song.youtube_id,
  }));
});

export const getBrowseSongs = cache(async (): Promise<SongListItem[]> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return demoSongs;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('songs')
    .select('id, slug, title, singer, views, comments_count, published_at, youtube_id')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(50);

  if (error || !data) return demoSongs;

  return data.map((song) => ({
    id: song.id,
    slug: song.slug,
    title: song.title,
    singer: song.singer,
    owner: 'mvland',
    views: song.views,
    comments: song.comments_count,
    publishedAt: song.published_at?.slice(0, 10) ?? '',
    youtubeId: song.youtube_id,
  }));
});
