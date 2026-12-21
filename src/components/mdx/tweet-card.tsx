import { EmbeddedTweet } from "react-tweet";
import { getTweet, type Tweet } from "react-tweet/api";
import type {
  MediaDetails,
  QuotedTweet,
  TweetEntities,
  TweetPhoto,
  TweetUser,
  TweetVideo,
} from "react-tweet/api";
import { cn } from "@/lib/utils";

interface FxFacet {
  type: string;
  indices: [number, number];
  original?: string;
  replacement?: string;
  display?: string;
  id?: string;
}

interface FxMediaItem {
  id?: string;
  url: string;
  thumbnail_url?: string;
  duration?: number;
  width?: number;
  height?: number;
  type: "photo" | "video" | "gif" | string;
  altText?: string;
  variants?: Array<{
    url: string;
    bitrate?: number;
    content_type: string;
  }>;
}

interface FxTweet {
  id: string;
  url: string;
  text: string;
  lang?: string;
  created_at: string;
  likes?: number;
  replies?: number;
  retweets?: number;
  author: {
    id: string;
    name: string;
    screen_name: string;
    avatar_url: string;
    verification?: {
      verified?: boolean;
      type?: string;
    };
  };
  raw_text?: {
    text: string;
    display_text_range?: [number, number];
    facets?: FxFacet[];
  };
  media?: {
    all?: FxMediaItem[];
  } | null;
  quote?: FxTweet | null;
}

function mapFxUser(author: FxTweet["author"]): TweetUser {
  const verifiedType = author.verification?.type;
  return {
    id_str: author.id,
    name: author.name,
    screen_name: author.screen_name,
    profile_image_url_https: author.avatar_url,
    profile_image_shape: verifiedType === "business" ? "Square" : "Circle",
    verified: false,
    is_blue_verified: Boolean(author.verification?.verified),
    ...(verifiedType === "business"
      ? { verified_type: "Business" as const }
      : verifiedType === "government"
        ? { verified_type: "Government" as const }
        : {}),
  };
}

function mapFxEntities(facets: FxFacet[] = []): TweetEntities {
  const entities: TweetEntities = {
    hashtags: [],
    urls: [],
    user_mentions: [],
    symbols: [],
  };

  for (const facet of facets) {
    if (facet.type === "mention" && facet.original) {
      entities.user_mentions.push({
        id_str: facet.id ?? "",
        indices: facet.indices,
        name: facet.original,
        screen_name: facet.original,
      });
    } else if (facet.type === "url" && facet.original) {
      entities.urls.push({
        indices: facet.indices,
        url: facet.original,
        expanded_url: facet.replacement ?? facet.original,
        display_url: facet.display ?? facet.replacement ?? facet.original,
      });
    } else if (facet.type === "hashtag" && facet.original) {
      entities.hashtags.push({
        indices: facet.indices,
        text: facet.original.replace(/^#/, ""),
      });
    } else if (facet.type === "cashtag" && facet.original) {
      entities.symbols.push({
        indices: facet.indices,
        text: facet.original.replace(/^\$/, ""),
      });
    }
  }

  return entities;
}

function mapFxMedia(items: FxMediaItem[] = [], tweetUrl: string): {
  mediaDetails?: MediaDetails[];
  photos?: TweetPhoto[];
  video?: TweetVideo;
} {
  if (items.length === 0) {
    return {};
  }

  const mediaDetails: MediaDetails[] = [];
  const photos: TweetPhoto[] = [];
  let video: TweetVideo | undefined;

  for (const item of items) {
    const width = item.width ?? 1280;
    const height = item.height ?? 720;
    const size = { w: width, h: height, resize: "fit" };
    const base = {
      display_url: tweetUrl,
      expanded_url: tweetUrl,
      ext_media_availability: { status: "Available" },
      ext_media_color: { palette: [] },
      indices: [0, 0] as [number, number],
      media_url_https: item.thumbnail_url ?? item.url,
      original_info: { height, width, focus_rects: [] },
      sizes: { large: size, medium: size, small: size, thumb: size },
      url: item.url,
    };

    if (item.type === "video" || item.type === "gif") {
      const variants = (item.variants ?? [
        { url: item.url, content_type: "video/mp4" },
      ]).filter(
        (v): v is { url: string; bitrate?: number; content_type: "video/mp4" | "application/x-mpegURL" } =>
          v.content_type === "video/mp4"
          || v.content_type === "application/x-mpegURL",
      );

      mediaDetails.push({
        ...base,
        type: item.type === "gif" ? "animated_gif" : "video",
        video_info: {
          aspect_ratio: [width, height],
          variants,
        },
      });

      if (!video) {
        video = {
          aspectRatio: [width, height],
          contentType: "mediaEntity",
          durationMs: Math.round((item.duration ?? 0) * 1000),
          mediaAvailability: { status: "available" },
          poster: item.thumbnail_url ?? "",
          variants: variants.map((v) => ({ type: v.content_type, src: v.url })),
          videoId: { type: "tweet", id: item.id ?? "" },
          viewCount: 0,
        };
      }
    } else {
      mediaDetails.push({
        ...base,
        type: "photo",
        ...(item.altText ? { ext_alt_text: item.altText } : {}),
      });
      photos.push({
        backgroundColor: { red: 0, green: 0, blue: 0 },
        cropCandidates: [],
        expandedUrl: tweetUrl,
        url: item.url,
        width,
        height,
      });
    }
  }

  return {
    mediaDetails,
    ...(photos.length > 0 ? { photos } : {}),
    ...(video ? { video } : {}),
  };
}

function mapFxQuotedTweet(raw: FxTweet): QuotedTweet {
  const text = raw.raw_text?.text ?? raw.text;
  const displayRange =
    raw.raw_text?.display_text_range ?? ([0, text.length] as [number, number]);
  const createdAtIso = Number.isNaN(Date.parse(raw.created_at))
    ? raw.created_at
    : new Date(raw.created_at).toISOString();
  const { mediaDetails } = mapFxMedia(raw.media?.all, raw.url);

  return {
    lang: raw.lang ?? "en",
    created_at: createdAtIso,
    display_text_range: displayRange,
    entities: mapFxEntities(raw.raw_text?.facets),
    id_str: raw.id,
    text,
    user: mapFxUser(raw.author),
    edit_control: {
      edit_tweet_ids: [raw.id],
      editable_until_msecs: "0",
      is_edit_eligible: false,
      edits_remaining: "0",
    },
    isEdited: false,
    isStaleEdit: false,
    reply_count: raw.replies ?? 0,
    retweet_count: raw.retweets ?? 0,
    favorite_count: raw.likes ?? 0,
    ...(mediaDetails ? { mediaDetails } : {}),
    self_thread: { id_str: raw.id },
  };
}

function mapFxTweet(raw: FxTweet): Tweet {
  const text = raw.raw_text?.text ?? raw.text;
  const displayRange =
    raw.raw_text?.display_text_range ?? ([0, text.length] as [number, number]);
  const createdAtIso = Number.isNaN(Date.parse(raw.created_at))
    ? raw.created_at
    : new Date(raw.created_at).toISOString();
  const { mediaDetails, photos, video } = mapFxMedia(raw.media?.all, raw.url);

  return {
    __typename: "Tweet",
    lang: raw.lang ?? "en",
    created_at: createdAtIso,
    display_text_range: displayRange,
    entities: mapFxEntities(raw.raw_text?.facets),
    id_str: raw.id,
    text,
    user: mapFxUser(raw.author),
    edit_control: {
      edit_tweet_ids: [raw.id],
      editable_until_msecs: "0",
      is_edit_eligible: false,
      edits_remaining: "0",
    },
    isEdited: false,
    isStaleEdit: false,
    favorite_count: raw.likes ?? 0,
    conversation_count: raw.replies ?? 0,
    news_action_type: "conversation",
    ...(mediaDetails ? { mediaDetails } : {}),
    ...(photos ? { photos } : {}),
    ...(video ? { video } : {}),
    ...(raw.quote ? { quoted_tweet: mapFxQuotedTweet(raw.quote) } : {}),
  };
}

/**
 * Fallback fetcher via FxTwitter when X's syndication API returns 403.
 */
async function fetchTweetViaFxTwitter(id: string): Promise<Tweet | undefined> {
  const response = await fetch(`https://api.fxtwitter.com/status/${id}`, {
    headers: {
      "User-Agent": "blog.micr.dev/1.0",
    },
  });
  if (!response.ok) {
    return undefined;
  }
  const payload = (await response.json()) as { code?: number; tweet?: FxTweet };
  if (payload.code !== 200 || !payload.tweet) {
    return undefined;
  }
  return mapFxTweet(payload.tweet);
}

/**
 * Theme-matched TweetCard built on react-tweet (MagicUI-style).
 *
 * Fetches the tweet server-side so the full card renders during static
 * prerender (falling back to FxTwitter when X's syndication endpoint returns
 * 403). Re-themed with the active post's CSS variables via `.tweet-card-theme`.
 *
 * Usage: <TweetCard id="2074462417975754926" />
 */
export async function TweetCard({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  let tweet: Tweet | undefined;
  try {
    tweet = await getTweet(id);
  } catch {
    // X's syndication API intermittently returns 403; fall through to FxTwitter.
  }

  if (!tweet) {
    try {
      tweet = await fetchTweetViaFxTwitter(id);
    } catch (err) {
      console.error(`TweetCard: failed to fetch tweet ${id}:`, err);
    }
  }

  return (
    <figure
      className={cn(
        "not-prose tweet-card-theme my-8 mx-auto w-full max-w-xl",
        className,
      )}
    >
      {tweet ? (
        <EmbeddedTweet tweet={tweet} />
      ) : (
        <a
          href={`https://x.com/i/status/${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl border border-[color:var(--post-border)] bg-[color:var(--post-background)] p-4 text-[color:var(--post-muted)] transition-colors hover:border-[color:var(--post-accent)]"
        >
          View this post on X &rarr;
        </a>
      )}
    </figure>
  );
}
