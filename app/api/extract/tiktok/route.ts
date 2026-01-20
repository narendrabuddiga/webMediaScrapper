import { NextRequest, NextResponse } from 'next/server'
import { validateUrl } from '@/lib/validation'
import { extractTiktokMedia } from '@/lib/extractors/tiktokExtractor'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const url = validateUrl(body.url)
    
    const result = await extractTiktokMedia(url)
    
    return NextResponse.json({
      success: true,
      platform: "tiktok",
      media: result.media,
      metadata: result.metadata
    })

  } catch (error) {
    console.error('TikTok extraction error:', error)
    
    const message = error instanceof Error ? error.message : 'Failed to extract TikTok media'
    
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

// Health check for TikTok extractor
export async function GET() {
  return NextResponse.json({
    service: "tiktok-extractor",
    status: "operational",
    timestamp: new Date().toISOString()
  })
}