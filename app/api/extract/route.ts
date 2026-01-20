import { NextRequest, NextResponse } from 'next/server'
import { validateUrl, detectPlatform } from '@/lib/validation'
import { ApiResponse } from '@/lib/types'
import { extractMedia } from '@/lib/extractors/universalExtractor'

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const body = await request.json()
    const url = validateUrl(body.url)
    
    // Detect platform
    const platform = detectPlatform(url)
    console.log(`Detected platform: ${platform}`)
    
    // Extract media
    const result = await extractMedia(url, platform)
    
    return NextResponse.json({
      success: true,
      platform: result.platform,
      media: result.media,
      metadata: result.metadata
    })

  } catch (error) {
    console.error('Extraction error:', error)
    
    // Don't leak sensitive error details
    const message = error instanceof Error ? error.message : 'Failed to extract media'
    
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