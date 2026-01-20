import { NextRequest, NextResponse } from 'next/server'
import { validateUrl } from '@/lib/validation'
import { extractYoutubeMedia } from '@/lib/extractors/youtubeExtractor'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const url = validateUrl(body.url)
    
    const result = await extractYoutubeMedia(url)
    
    return NextResponse.json({
      success: true,
      platform: "youtube",
      media: result.media,
      metadata: result.metadata
    })

  } catch (error) {
    console.error('YouTube extraction error:', error)
    
    const message = error instanceof Error ? error.message : 'Failed to extract YouTube media'
    
    return NextResponse.json(
      { 
        success: false, 
        error: message 
      },
      { 
        status: error instanceof Error && message.includes('Invalid') ? 400 : 500 
      }
    )
  }
}

// Health check for YouTube extractor
export async function GET() {
  return NextResponse.json({
    service: "youtube-extractor",
    status: "operational",
    timestamp: new Date().toISOString()
  })
}