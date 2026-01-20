import axios from 'axios'

const AUTH_HEADER = {
  "Authorization": "Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAA..."
}

const GUEST_ACTIVATE = "https://api.twitter.com/1.1/guest/activate.json"
const TWEET_DETAILS = "https://api.twitter.com/2/timeline/conversation/"

async function getGuestToken() {
  try {
    const res = await axios.post(GUEST_ACTIVATE, {}, { headers: AUTH_HEADER })
    return res.data.guest_token
  } catch (error) {
    console.error('Failed to get guest token:', error)
    throw new Error('Twitter API authentication failed')
  }
}

function extractTweetId(url: string): string {
  const match = url.match(/status\/(\d+)/)
  if (!match) throw new Error("Invalid Twitter URL format")
  return match[1]
}

export async function extractTwitterMedia(url: string) {
  try {
    const tweetId = extractTweetId(url)
    const guestToken = await getGuestToken()

    const headers = {
      ...AUTH_HEADER,
      "x-guest-token": guestToken,
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    }

    const res = await axios.get(`${TWEET_DETAILS}${tweetId}.json`, { headers })

    const tweet = res.data.globalObjects?.tweets?.[tweetId]
    if (!tweet) throw new Error("Tweet not found or private")

    const media = []
    const metadata = {
      author: res.data.globalObjects?.users?.[tweet.user_id_str]?.name || 'Unknown',
      username: res.data.globalObjects?.users?.[tweet.user_id_str]?.screen_name || 'unknown',
      text: tweet.full_text || '',
      created_at: tweet.created_at,
      likes: tweet.favorite_count || 0,
      retweets: tweet.retweet_count || 0
    }

    if (tweet.extended_entities?.media) {
      for (const m of tweet.extended_entities.media) {
        // IMAGES
        if (m.type === "photo") {
          media.push({
            type: "image" as const,
            url: m.media_url_https + "?name=orig",
            quality: "original",
            width: m.original_info?.width,
            height: m.original_info?.height
          })
        }

        // VIDEOS / GIFS
        if (m.type === "video" || m.type === "animated_gif") {
          const mp4s = m.video_info.variants
            .filter(v => v.content_type === "video/mp4")
            .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))

          if (mp4s.length > 0) {
            media.push({
              type: m.type === "animated_gif" ? "gif" as const : "video" as const,
              url: mp4s[0].url,
              quality: `${Math.round(mp4s[0].bitrate / 1000)}k`,
              bitrate: mp4s[0].bitrate,
              contentType: mp4s[0].content_type
            })
          }
        }
      }
    }

    return {
      platform: "twitter" as const,
      media,
      metadata
    }

  } catch (error) {
    console.error('Twitter extraction error:', error)
    throw new Error(`Twitter extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}