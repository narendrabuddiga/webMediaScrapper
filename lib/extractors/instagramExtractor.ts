import axios from 'axios'
import * as cheerio from 'cheerio'

export async function extractInstagramMedia(url: string) {
  try {
    // First try to get basic info from the page
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })

    const $ = cheerio.load(response.data)
    const scriptData = $('script[type="application/ld+json"]').html()
    
    if (!scriptData) {
      throw new Error('Could not find Instagram media data')
    }

    const data = JSON.parse(scriptData)
    const media = []
    const metadata = {
      author: data.author?.name || 'Unknown',
      caption: data.headline || '',
      uploadDate: data.uploadDate
    }

    // Extract video URL if it's a video
    if (data.videoUrl) {
      media.push({
        type: "video" as const,
        url: data.videoUrl,
        quality: "original"
      })
    }

    // Extract image URL if it's an image
    if (data.image) {
      const images = Array.isArray(data.image) ? data.image : [data.image]
      images.forEach((img: any) => {
        media.push({
          type: "image" as const,
          url: img.url,
          quality: "original"
        })
      })
    }

    // If no media found, try alternative extraction
    if (media.length === 0) {
      // Look for embedded JSON data
      const pageScripts = $('script').toArray()
      for (const script of pageScripts) {
        const scriptText = $(script).html()
        if (scriptText && scriptText.includes('window._sharedData')) {
          const match = scriptText.match(/window\._sharedData = ({.+});/)
          if (match) {
            const sharedData = JSON.parse(match[1])
            // Extract from Instagram's shared data structure
            // This is a simplified version - real implementation would need more complex parsing
            break
          }
        }
      }
      
      if (media.length === 0) {
        throw new Error('Could not extract media from Instagram')
      }
    }

    return {
      platform: "instagram" as const,
      media,
      metadata
    }

  } catch (error) {
    console.error('Instagram extraction error:', error)
    throw new Error(`Instagram extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}