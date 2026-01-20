import { NextRequest, NextResponse } from 'next/server'
import { validateUrl } from '@/lib/validation'
import { extractInstagramMedia } from '@/lib/extractors/instagramExtractor'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const url = validateUrl(body.url)
    
    const result = await extractInstagramMedia(url)
    
    return NextResponse.json({
      success: true,
      platform: "instagram",
      media: result.media,
      metadata: result.metadata
    })

  } catch (error) {
    console.error('Instagram extraction error:', error)
    
    const message = error instanceof Error ? error.message : 'Failed to extract Instagram media'
    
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

// Health check for Instagram extractor
export async function GET() {
  return NextResponse.json({
    service: "instagram-extractor",
    status: "operational",
    timestamp: new Date().toISOString()
  })
}