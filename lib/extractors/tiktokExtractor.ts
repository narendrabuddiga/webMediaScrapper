import axios from 'axios'
import * as cheerio from 'cheerio'

export async function extractTiktokMedia(url: string) {
  try {
    // Normalize URL
    const normalizedUrl = url.replace('vm.tiktok.com', 'www.tiktok.com')
    
    const response = await axios.get(normalizedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.tiktok.com/'
      },
      maxRedirects: 5
    })

    const $ = cheerio.load(response.data)
    const media = []
    let metadata = {}

    // Look for video data in script tags
    const scripts = $('script').toArray()
    let videoData = null

    for (const script of scripts) {
      const scriptText = $(script).html()
      if (scriptText && scriptText.includes('__NEXT_DATA__')) {
        const match = scriptText.match(/__NEXT_DATA__ = ({.+});/)
        if (match) {
          const nextData = JSON.parse(match[1])
          // Extract video data from Next.js data
          const videoInfo = nextData.props?.pageProps?.videoData
          if (videoInfo) {
            videoData = videoInfo
            break
          }
        }
      }
    }

    // Alternative method: look for video meta tags
    if (!videoData) {
      const videoUrl = $('meta[property="og:video"]').attr('content')
      const title = $('meta[property="og:title"]').attr('content')
      const description = $('meta[property="og:description"]').attr('content')
      const image = $('meta[property="og:image"]').attr('content')

      if (videoUrl) {
        media.push({
          type: "video" as const,
          url: videoUrl,
          quality: "original"
        })
      }

      if (image) {
        media.push({
          type: "image" as const,
          url: image,
          quality: "thumbnail"
        })
      }

      metadata = {
        author: 'Unknown',
        username: 'Unknown',
        description: description || '',
        title: title || 'TikTok Video'
      }
    }

    // Extract from structured data if available
    if (videoData) {
      if (videoData.downloadAddr) {
        media.push({
          type: "video" as const,
          url: videoData.downloadAddr,
          quality: "original"
        })
      }

      if (videoData.author) {
        metadata = {
          author: videoData.author.nickname || videoData.author.uniqueId,
          username: videoData.author.uniqueId,
          description: videoData.desc || '',
          likes: videoData.stats?.likeCount || 0,
          shares: videoData.stats?.shareCount || 0,
          comments: videoData.stats?.commentCount || 0
        }
      }
    }

    if (media.length === 0) {
      throw new Error('Could not extract TikTok media')
    }

    return {
      platform: "tiktok" as const,
      media,
      metadata
    }

  } catch (error) {
    console.error('TikTok extraction error:', error)
    throw new Error(`TikTok extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}