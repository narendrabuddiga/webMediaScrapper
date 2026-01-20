import axios from 'axios'

export async function extractYoutubeMedia(url: string) {
  try {
    let videoId = null
    
    // Extract video ID from different YouTube URL formats
    const patterns = [
      /youtube\.com\/watch\?v=([\w-]+)/,
      /youtu\.be\/([\w-]+)/,
      /youtube\.com\/shorts\/([\w-]+)/,
      /youtube\.com\/embed\/([\w-]+)/
    ]

    for (const pattern of patterns) {
      const match = url.match(pattern)
      if (match) {
        videoId = match[1]
        break
      }
    }

    if (!videoId) {
      throw new Error('Invalid YouTube URL format')
    }

    // Get video metadata using noembed API (most reliable)
    const metadataUrl = `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`
    const metadataResponse = await axios.get(metadataUrl)
    
    const metadata = {
      title: metadataResponse.data.title || 'YouTube Video',
      author: metadataResponse.data.author_name || 'Unknown',
      author_url: metadataResponse.data.author_url || '',
      thumbnail: metadataResponse.data.thumbnail_url || '',
      duration: metadataResponse.data.duration || 0,
      videoId: videoId
    }

    const media = []

    // Add thumbnail as image
    if (metadata.thumbnail) {
      media.push({
        type: "image" as const,
        url: metadata.thumbnail,
        quality: "thumbnail"
      })
    }

    // For YouTube, we can't provide direct download URLs due to ToS
    // Instead, we provide the video information
    media.push({
      type: "video" as const,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      quality: "original",
      info: "Direct download not available due to YouTube's terms of service",
      videoId: videoId
    })

    return {
      platform: "youtube" as const,
      media,
      metadata
    }

  } catch (error) {
    console.error('YouTube extraction error:', error)
    throw new Error(`YouTube extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}