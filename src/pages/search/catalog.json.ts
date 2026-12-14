import type { APIRoute } from 'astro';
import { searchIndex } from '../../data/search-index';

export const prerender = true;

export const GET: APIRoute = async () => {
  const [zh, en] = await Promise.all([searchIndex('zh'), searchIndex('en')]);
  return new Response(JSON.stringify({ zh, en }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
