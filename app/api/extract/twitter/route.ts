import { NextRequest, NextResponse } from 'next/server'
import { validateUrl } from '@/lib/validation'
import { extractTwitterMedia } from '@/lib/extractors/twitterExtractor'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const url = validateUrl(body.url)
    
    const result = await extractTwitterMedia(url)
    
    return NextResponse.json({
      success: true,
      platform: "twitter",
      media: result.media,
      metadata: result.metadata
    })

  } catch (error) {
    console.error('Twitter extraction error:', error)
    
    const message = error instanceof Error ? error.message : 'Failed to extract Twitter media'
    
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

// Health check for Twitter extractor
export async function GET() {
  return NextResponse.json({
    service: "twitter-extractor",
    status: "operational",
    timestamp: new Date().toISOString()
  })
}