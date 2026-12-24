import { authHeaders } from "./github-projects"
import { GithubUser, Youtube } from "./constants.text.d"

// Contact-card numbers and pictures: read while a page is built, cached under this tag.
export const socialProfilesTag = "social-profiles"

type GithubProfile = { repos: number; followers: number; avatarUrl: string }
type YoutubeChannel = { subscribers: number | null; videos: number; avatarUrl: string; bannerUrl: string | null }
type SocialProfiles = { github: GithubProfile | null; youtube: YoutubeChannel | null }

// The middle half of YouTube's desktop banner band at 640x212: the card's 320x104 box at 2x.
// About 16 KB, where the raw banner is 170 KB.
const YOUTUBE_BANNER_CROP = "=w640-fcrop64=1,40005a57bfffa5a8-k-c0xffffffff-no-nd-rj"

// Only https picture addresses are used; anything else counts as absent.
function httpsUrl(value: unknown): string | null {
  return typeof value === "string" && value.startsWith("https://") ? value : null
}

// YouTube sends its counts as JSON strings.
function countOf(value: unknown): number | null {
  return typeof value === "string" && /^\d+$/.test(value) ? Number(value) : null
}

async function readGithub(): Promise<GithubProfile | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${GithubUser}`, {
      headers: authHeaders,
      cache: "force-cache",
      next: { tags: [socialProfilesTag] },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) {
      console.error(`GitHub card shows text only: GitHub answered ${res.status}`)
      return null
    }
    const user = await res.json()
    const avatarUrl = httpsUrl(user.avatar_url)
    if (!avatarUrl || !Number.isInteger(user.public_repos) || !Number.isInteger(user.followers)) {
      throw new Error("GitHub answer has an unexpected shape")
    }
    const avatar = new URL(avatarUrl)
    avatar.searchParams.set("s", "160")
    return { repos: user.public_repos, followers: user.followers, avatarUrl: avatar.href }
  } catch (error) {
    console.error(`GitHub card shows text only: ${error instanceof Error ? error.name : "unknown error"}`)
    return null
  }
}

async function readYoutube(): Promise<YoutubeChannel | null> {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) {
    console.warn("YOUTUBE_API_KEY is not set: the YouTube card shows text only")
    return null
  }
  try {
    const query = new URLSearchParams({ part: "snippet,statistics,brandingSettings", forHandle: Youtube })
    const res = await fetch(`https://www.googleapis.com/youtube/v3/channels?${query}`, {
      // The key travels in a header, so no address or log line ever carries it.
      headers: { "X-goog-api-key": key },
      cache: "force-cache",
      next: { tags: [socialProfilesTag] },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) {
      console.error(`YouTube card shows text only: YouTube answered ${res.status}`)
      return null
    }
    const channel = (await res.json()).items?.[0]
    const avatarUrl = httpsUrl(channel?.snippet?.thumbnails?.medium?.url)
    const videos = countOf(channel?.statistics?.videoCount)
    if (!avatarUrl || videos === null) throw new Error("YouTube answer has an unexpected shape")
    const banner = httpsUrl(channel.brandingSettings?.image?.bannerExternalUrl)
    return {
      subscribers: channel.statistics.hiddenSubscriberCount ? null : countOf(channel.statistics.subscriberCount),
      videos,
      avatarUrl,
      bannerUrl: banner ? banner + YOUTUBE_BANNER_CROP : null,
    }
  } catch (error) {
    console.error(`YouTube card shows text only: ${error instanceof Error ? error.name : "unknown error"}`)
    return null
  }
}

export async function getSocialProfiles(): Promise<SocialProfiles> {
  const [github, youtube] = await Promise.all([readGithub(), readYoutube()])
  return { github, youtube }
}
