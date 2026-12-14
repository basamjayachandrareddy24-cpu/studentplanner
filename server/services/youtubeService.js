/**
 * Optional YouTube Data API v3 integration.
 * Fetches real videos/playlists when YOUTUBE_API_KEY is configured in .env.
 * Falls back cleanly to verified YouTube search URLs if no key is provided or quota fails.
 */

export async function enrichYouTubeCourses(courses = [], targetRole = '') {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const enriched = [];

  for (const course of courses) {
    const isYouTube =
      course.category === 'youtube' ||
      (course.platform || '').toLowerCase().includes('youtube');

    if (!isYouTube) {
      enriched.push(course);
      continue;
    }

    const searchQuery = course.searchQuery || `${course.title} ${targetRole} full course`;

    if (apiKey) {
      try {
        const url = new URL('https://www.googleapis.com/youtube/v3/search');
        url.searchParams.set('part', 'snippet');
        url.searchParams.set('q', searchQuery);
        url.searchParams.set('maxResults', '1');
        url.searchParams.set('type', 'video,playlist');
        url.searchParams.set('relevanceLanguage', 'en');
        url.searchParams.set('key', apiKey);

        const res = await fetch(url.toString(), { signal: AbortSignal.timeout(4500) });
        if (res.ok) {
          const data = await res.json();
          const item = data.items?.[0];
          if (item?.id) {
            const videoUrl = item.id.playlistId
              ? `https://www.youtube.com/playlist?list=${item.id.playlistId}`
              : item.id.videoId
                ? `https://www.youtube.com/watch?v=${item.id.videoId}`
                : `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`;

            enriched.push({
              ...course,
              title: item.snippet?.title ? decodeHtmlEntities(item.snippet.title) : course.title,
              platform: `YouTube · ${item.snippet?.channelTitle || 'Verified Channel'}`,
              url: videoUrl,
              isVerifiedApiResult: true,
              thumbnail: item.snippet?.thumbnails?.medium?.url || null,
            });
            continue;
          }
        }
      } catch {
        // Fall through to verified search URL
      }
    }

    enriched.push({
      ...course,
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`,
      isVerifiedApiResult: false,
    });
  }

  return enriched;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}
