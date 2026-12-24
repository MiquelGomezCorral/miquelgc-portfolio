import { authHeaders } from "./github-projects"
import { GithubUser, Youtube } from "./constants.text.d"

// Contact-card numbers and pictures: read while a page is built, cached under this tag.
export const socialProfilesTag = "social-profiles"

type GithubProfile = { repos: number; followers: number; avatarUrl: string }
type YoutubeChannel = { subscribers: number | null; videos: number; avatarUrl: string; bannerUrl: string | null }

// The full width of YouTube's 16:9 banner picture, centred, at 640x208: the card's 320x104 box at 2x.
const YOUTUBE_BANNER_CROP = "=w640-fcrop64=1,00003611ffffc9ee-k-c0xffffffff-no-nd-rj"

function httpsUrl(value: unknown): string | null {
  return typeof value === "string" && value.startsWith("https://") ? value : null
}

// YouTube sends its counts as JSON strings.
function countOf(value: unknown): number | null {
  return typeof value === "string" && /^\d+$/.test(value) ? Number(value) : null
}

// One cached read. Any failure gives null for that service alone: its card keeps the written text.
async function readProfile<T>(service: string, url: string, headers: Record<string, string>, pick: (body: any) => T | null): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, cache: "force-cache", next: { tags: [socialProfilesTag] }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) {
      console.error(`${service} card shows text only: ${service} answered ${res.status}`)
      return null
    }
    const profile = pick(await res.json())
    if (!profile) console.error(`${service} card shows text only: ${service} answer has an unexpected shape`)
    return profile
  } catch (error) {
    console.error(`${service} card shows text only: ${error instanceof Error ? error.name : "unknown error"}`)
    return null
  }
}

async function readGithub(): Promise<GithubProfile | null> {
  return readProfile("GitHub", `https://api.github.com/users/${GithubUser}`, authHeaders, user => {
    const avatarUrl = httpsUrl(user.avatar_url)
    if (!avatarUrl || !Number.isInteger(user.public_repos) || !Number.isInteger(user.followers)) return null
    const avatar = new URL(avatarUrl)
    avatar.searchParams.set("s", "160")
    return { repos: user.public_repos, followers: user.followers, avatarUrl: avatar.href }
  })
}

async function readYoutube(): Promise<YoutubeChannel | null> {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) {
    console.warn("YOUTUBE_API_KEY is not set: the YouTube card shows text only")
    return null
  }
  const query = new URLSearchParams({ part: "snippet,statistics,brandingSettings", forHandle: Youtube })
  // The key travels in a header, so no address or log line ever carries it.
  return readProfile("YouTube", `https://www.googleapis.com/youtube/v3/channels?${query}`, { "X-goog-api-key": key }, body => {
    const channel = body.items?.[0]
    const avatarUrl = httpsUrl(channel?.snippet?.thumbnails?.medium?.url)
    const videos = countOf(channel?.statistics?.videoCount)
    if (!avatarUrl || videos === null) return null
    const banner = httpsUrl(channel.brandingSettings?.image?.bannerExternalUrl)
    return {
      subscribers: channel.statistics.hiddenSubscriberCount ? null : countOf(channel.statistics.subscriberCount),
      videos,
      avatarUrl,
      bannerUrl: banner ? banner + YOUTUBE_BANNER_CROP : null,
    }
  })
}

export async function getSocialProfiles() {
  const [github, youtube] = await Promise.all([readGithub(), readYoutube()])
  return { github, youtube }
}
