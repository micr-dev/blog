"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, Grid2x2, Pause, Play, X } from "lucide-react";

const ARCHIVE_ORIGIN = "https://research-films.micr.dev";

export type ResearchFilmTrackId = "y2k" | "vectorheart";

interface ResearchFilmDraft {
  id: string;
  title: string;
  file: string;
  poster: string;
  dateLabel: string;
  duration: string;
}

interface ResearchFilmTrack {
  id: ResearchFilmTrackId;
  label: string;
  drafts: readonly ResearchFilmDraft[];
}

const RESEARCH_FILM_TRACKS: readonly ResearchFilmTrack[] = [
  {
    id: "y2k",
    label: "Y2K",
    drafts: [
      {
        id: "launch-v5",
        title: "Launch film v5",
        file: "micr-research-launch-1080p60-v5.mp4",
        poster: "posters/micr-research-launch-1080p60-v5.webp",
        dateLabel: "Dec 7 · 11:00",
        duration: "1:23",
      },
      {
        id: "launch-v4",
        title: "Launch film v4",
        file: "micr-research-launch-1080p60-v4.mp4",
        poster: "posters/micr-research-launch-1080p60-v4.webp",
        dateLabel: "Dec 7 · 02:31",
        duration: "1:23",
      },
      {
        id: "launch-v3",
        title: "Launch film v3",
        file: "micr-research-launch-1080p60-v3.mp4",
        poster: "posters/micr-research-launch-1080p60-v3.webp",
        dateLabel: "Dec 7 · 00:29",
        duration: "1:23",
      },
      {
        id: "launch-v2",
        title: "Launch film v2",
        file: "micr-research-launch-1080p60-v2.mp4",
        poster: "posters/micr-research-launch-1080p60-v2.webp",
        dateLabel: "Dec 7 · 00:04",
        duration: "1:23",
      },
      {
        id: "y2k-draft-9",
        title: "Draft 9",
        file: "y2k-draft-9.mp4",
        poster: "posters/y2k-draft-9.webp",
        dateLabel: "Dec 6 · 18:02",
        duration: "1:23",
      },
      {
        id: "y2k-draft-8",
        title: "Draft 8",
        file: "y2k-draft-8.mp4",
        poster: "posters/y2k-draft-8.webp",
        dateLabel: "Dec 6 · 17:51",
        duration: "1:23",
      },
      {
        id: "y2k-draft-7",
        title: "Draft 7",
        file: "y2k-draft-7.mp4",
        poster: "posters/y2k-draft-7.webp",
        dateLabel: "Dec 6 · 16:01",
        duration: "1:23",
      },
      {
        id: "y2k-draft-6",
        title: "Draft 6",
        file: "y2k-draft-6.mp4",
        poster: "posters/y2k-draft-6.webp",
        dateLabel: "Dec 6 · 15:34",
        duration: "1:23",
      },
      {
        id: "y2k-draft-5",
        title: "Draft 5",
        file: "y2k-draft-5.mp4",
        poster: "posters/y2k-draft-5.webp",
        dateLabel: "Dec 6 · 14:46",
        duration: "1:23",
      },
      {
        id: "y2k-draft-4",
        title: "Draft 4",
        file: "y2k-draft-4.mp4",
        poster: "posters/y2k-draft-4.webp",
        dateLabel: "Dec 6 · 14:03",
        duration: "1:23",
      },
      {
        id: "y2k-sfx-draft",
        title: "Sound effects draft",
        file: "y2k-sfx-draft.mp4",
        poster: "posters/y2k-sfx-draft.webp",
        dateLabel: "Dec 6 · 13:59",
        duration: "1:23",
      },
      {
        id: "y2k-draft-3b-music",
        title: "Draft 3b · music",
        file: "y2k-draft-3b-music.mp4",
        poster: "posters/y2k-draft-3b-music.webp",
        dateLabel: "Dec 6 · 02:55",
        duration: "1:19",
      },
      {
        id: "y2k-draft-3b-review",
        title: "Draft 3b · review",
        file: "y2k-draft-3b-review.mp4",
        poster: "posters/y2k-draft-3b-review.webp",
        dateLabel: "Dec 6 · 02:30",
        duration: "1:19",
      },
      {
        id: "y2k-draft-3",
        title: "Draft 3",
        file: "y2k-draft-3-review.mp4",
        poster: "posters/y2k-draft-3-review.webp",
        dateLabel: "Dec 6 · 02:21",
        duration: "1:19",
      },
      {
        id: "y2k-draft-2",
        title: "Draft 2",
        file: "y2k-draft-2.mp4",
        poster: "posters/y2k-draft-2.webp",
        dateLabel: "Dec 6 · 01:41",
        duration: "1:19",
      },
      {
        id: "y2k-draft-1",
        title: "Draft 1",
        file: "y2k-draft-1.mp4",
        poster: "posters/y2k-draft-1.webp",
        dateLabel: "Dec 6 · 00:41",
        duration: "1:19",
      },
    ],
  },
  {
    id: "vectorheart",
    label: "Vectorheart",
    drafts: [
      {
        id: "vh-r13",
        title: "Draft r13",
        file: "vectorheart-draft-r13.mp4",
        poster: "posters/vectorheart-draft-r13.webp",
        dateLabel: "Dec 3 · 19:10",
        duration: "0:45",
      },
      {
        id: "vh-r12",
        title: "Draft r12",
        file: "vectorheart-draft-r12.mp4",
        poster: "posters/vectorheart-draft-r12.webp",
        dateLabel: "Dec 3 · 17:35",
        duration: "0:45",
      },
      {
        id: "vh-r11",
        title: "Draft r11",
        file: "vectorheart-draft-r11.mp4",
        poster: "posters/vectorheart-draft-r11.webp",
        dateLabel: "Dec 3 · 10:33",
        duration: "0:45",
      },
      {
        id: "vh-r10",
        title: "Draft r10",
        file: "vectorheart-draft-r10.mp4",
        poster: "posters/vectorheart-draft-r10.webp",
        dateLabel: "Dec 3 · 09:23",
        duration: "0:45",
      },
      {
        id: "vh-r9",
        title: "Draft r9",
        file: "vectorheart-draft-r9.mp4",
        poster: "posters/vectorheart-draft-r9.webp",
        dateLabel: "Dec 3 · 01:11",
        duration: "0:45",
      },
      {
        id: "vh-match-cut",
        title: "Match-cut draft",
        file: "vectorheart-draft.mp4",
        poster: "posters/vectorheart-draft.webp",
        dateLabel: "Dec 2 · 22:00",
        duration: "0:45",
      },
      {
        id: "vh-r7",
        title: "Draft r7",
        file: "vectorheart-draft-r7.mp4",
        poster: "posters/vectorheart-draft-r7.webp",
        dateLabel: "Dec 2 · 21:55",
        duration: "0:45",
      },
      {
        id: "vh-r6",
        title: "Draft r6",
        file: "vectorheart-draft-r6.mp4",
        poster: "posters/vectorheart-draft-r6.webp",
        dateLabel: "Dec 2 · 21:42",
        duration: "0:45",
      },
      {
        id: "vh-r5",
        title: "Draft r5",
        file: "vectorheart-draft-r5.mp4",
        poster: "posters/vectorheart-draft-r5.webp",
        dateLabel: "Dec 2 · 21:31",
        duration: "0:45",
      },
      {
        id: "vh-r4",
        title: "Draft r4",
        file: "vectorheart-draft-r4.mp4",
        poster: "posters/vectorheart-draft-r4.webp",
        dateLabel: "Dec 2 · 17:11",
        duration: "0:45",
      },
      {
        id: "vh-r3",
        title: "Draft r3",
        file: "vectorheart-draft-r3.mp4",
        poster: "posters/vectorheart-draft-r3.webp",
        dateLabel: "Dec 2 · 16:46",
        duration: "0:45",
      },
      {
        id: "vh-r2",
        title: "Draft r2",
        file: "vectorheart-draft-r2.mp4",
        poster: "posters/vectorheart-draft-r2.webp",
        dateLabel: "Dec 2 · 14:52",
        duration: "0:45",
      },
      {
        id: "vh-v2",
        title: "Early draft v2",
        file: "vectorheart-draft-v2.mp4",
        poster: "posters/vectorheart-draft-v2.webp",
        dateLabel: "Dec 2 · 12:10",
        duration: "0:45",
      },
      {
        id: "vh-silent",
        title: "Silent draft",
        file: "vectorheart-draft-silent.mp4",
        poster: "posters/vectorheart-draft-silent.webp",
        dateLabel: "Dec 2 · 11:28",
        duration: "0:45",
      },
    ],
  },
];

function formatClock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function mediaUrl(path: string) {
  return `${ARCHIVE_ORIGIN}/${path}`;
}

/**
 * Interactive browser for the micr-research film draft archive hosted at
 * research-films.micr.dev. Keeps videos unmounted until the reader clicks to
 * play or opens the synced "Play together" comparison modal so zero MP4 bytes
 * are fetched during initial page load.
 */
export function ResearchFilmsWidget({
  initialTrack = "y2k",
}: {
  initialTrack?: ResearchFilmTrackId;
}) {
  const defaultTrack =
    RESEARCH_FILM_TRACKS.find((track) => track.id === initialTrack)
    ?? RESEARCH_FILM_TRACKS[0];

  const [activeTrackId, setActiveTrackId] = useState<ResearchFilmTrackId>(
    defaultTrack.id,
  );
  const [selectedDraftId, setSelectedDraftId] = useState<string>(
    defaultTrack.drafts[0].id,
  );
  const [playerActive, setPlayerActive] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [comparePlaying, setComparePlaying] = useState(false);
  const [compareTime, setCompareTime] = useState(0);
  const [compareDuration, setCompareDuration] = useState(0);
  const [audioDraftId, setAudioDraftId] = useState<string>(
    defaultTrack.drafts[0].id,
  );

  const soloVideoRef = useRef<HTMLVideoElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const compareVideosRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const syncFrameRef = useRef<number | null>(null);

  const activeTrack =
    RESEARCH_FILM_TRACKS.find((track) => track.id === activeTrackId)
    ?? RESEARCH_FILM_TRACKS[0];
  const selectedDraft =
    activeTrack.drafts.find((draft) => draft.id === selectedDraftId)
    ?? activeTrack.drafts[0];
  const effectiveAudioDraftId =
    activeTrack.drafts.some((draft) => draft.id === audioDraftId)
      ? audioDraftId
      : activeTrack.drafts[0].id;

  const stopComparePlayback = useCallback(() => {
    if (syncFrameRef.current !== null) {
      cancelAnimationFrame(syncFrameRef.current);
      syncFrameRef.current = null;
    }

    for (const video of compareVideosRef.current.values()) {
      video.pause();
      video.playbackRate = 1;
    }

    setComparePlaying(false);
  }, []);

  const closeCompare = useCallback(() => {
    stopComparePlayback();
    setCompareOpen(false);
    setCompareTime(0);
    setCompareDuration(0);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }, [stopComparePlayback]);

  // Synchronize the native <dialog> element with React open state.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (compareOpen && !dialog.open) {
      dialog.showModal();
    } else if (!compareOpen && dialog.open) {
      dialog.close();
    }
  }, [compareOpen]);

  // Keep compare videos aligned to the longest-duration leader while playing.
  useEffect(() => {
    if (!compareOpen || !comparePlaying) {
      return;
    }

    const tick = () => {
      const videos = [...compareVideosRef.current.values()];
      const leader = videos.reduce<HTMLVideoElement | null>((longest, video) => {
        if (!Number.isFinite(video.duration)) {
          return longest;
        }
        if (!longest || video.duration > longest.duration) {
          return video;
        }
        return longest;
      }, videos[0] ?? null);

      if (!leader) {
        return;
      }

      const position = leader.currentTime;
      setCompareTime(position);

      if (leader.ended) {
        stopComparePlayback();
        return;
      }

      for (const video of videos) {
        if (video === leader || !Number.isFinite(video.duration)) {
          continue;
        }
        if (position >= video.duration - 0.05) {
          if (!video.paused) {
            video.pause();
          }
          continue;
        }

        const drift = position - video.currentTime;
        if (Math.abs(drift) > 0.35) {
          video.currentTime = Math.min(position, video.duration);
          video.playbackRate = 1;
        } else if (Math.abs(drift) > 0.05) {
          video.playbackRate =
            1 + Math.max(-0.12, Math.min(0.12, drift * 1.5));
        } else if (video.playbackRate !== 1) {
          video.playbackRate = 1;
        }
      }

      syncFrameRef.current = requestAnimationFrame(tick);
    };

    syncFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (syncFrameRef.current !== null) {
        cancelAnimationFrame(syncFrameRef.current);
        syncFrameRef.current = null;
      }
    };
  }, [compareOpen, comparePlaying, stopComparePlayback]);

  // Update mute state across mounted compare videos when the audio source changes.
  useEffect(() => {
    if (!compareOpen) {
      return;
    }

    for (const [draftId, video] of compareVideosRef.current.entries()) {
      video.muted = draftId !== effectiveAudioDraftId;
    }
  }, [compareOpen, effectiveAudioDraftId]);

  function handleTrackSelect(track: ResearchFilmTrack) {
    soloVideoRef.current?.pause();
    setPlayerActive(false);
    setActiveTrackId(track.id);
    setSelectedDraftId(track.drafts[0].id);
    setAudioDraftId(track.drafts[0].id);
  }

  function handleDraftSelect(draftId: string) {
    soloVideoRef.current?.pause();
    setPlayerActive(false);
    setSelectedDraftId(draftId);
  }

  function handleOpenCompare() {
    soloVideoRef.current?.pause();
    compareVideosRef.current.clear();
    setAudioDraftId(activeTrack.drafts[0].id);
    setCompareTime(0);
    setCompareDuration(0);
    setComparePlaying(false);
    setCompareOpen(true);
  }

  function handleToggleComparePlay() {
    if (comparePlaying) {
      stopComparePlayback();
      return;
    }

    const videos = [...compareVideosRef.current.values()];
    if (videos.length === 0) {
      return;
    }

    const maxDuration = videos.reduce(
      (max, video) =>
        Number.isFinite(video.duration) && video.duration > max
          ? video.duration
          : max,
      0,
    );
    const startAt =
      maxDuration > 0 && compareTime >= maxDuration - 0.1 ? 0 : compareTime;

    if (startAt === 0) {
      setCompareTime(0);
    }

    for (const [draftId, video] of compareVideosRef.current.entries()) {
      video.muted = draftId !== effectiveAudioDraftId;
      video.playbackRate = 1;
      if (Number.isFinite(video.duration)) {
        const target = Math.min(startAt, video.duration);
        if (Math.abs(video.currentTime - target) > 0.05) {
          video.currentTime = target;
        }
        if (startAt < video.duration - 0.05) {
          void video.play().catch(() => {});
        }
      } else {
        void video.play().catch(() => {});
      }
    }

    setComparePlaying(true);
  }

  function handleCompareSeek(nextTime: number) {
    setCompareTime(nextTime);
    for (const video of compareVideosRef.current.values()) {
      if (Number.isFinite(video.duration)) {
        video.currentTime = Math.min(nextTime, video.duration);
      }
    }
  }

  function handleCompareLoadedMetadata(video: HTMLVideoElement) {
    if (Number.isFinite(video.duration)) {
      setCompareDuration((prev) =>
        video.duration > prev ? video.duration : prev,
      );
    }
  }

  return (
    <section
      aria-label="micr-research film draft archive"
      className="not-prose my-8 overflow-hidden rounded-xl border border-[color:var(--post-border)] bg-[color:var(--post-code-bg)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--post-border)] px-3.5 py-2.5 sm:px-4">
        <div
          aria-label="Draft tracks"
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
        >
          {RESEARCH_FILM_TRACKS.map((track) => {
            const isActive = track.id === activeTrack.id;

            return (
              <button
                key={track.id}
                aria-selected={isActive}
                className={
                  isActive
                    ? "cursor-pointer rounded-md border border-[color:var(--post-heading)]/25 bg-[color:var(--post-heading)] px-2.5 py-1 text-xs font-medium text-[color:var(--post-background)]"
                    : "cursor-pointer rounded-md border border-transparent px-2.5 py-1 text-xs font-medium text-[color:var(--post-muted)] hover:border-[color:var(--post-border)] hover:text-[color:var(--post-heading)]"
                }
                role="tab"
                type="button"
                onClick={() => handleTrackSelect(track)}
              >
                {track.label}{" "}
                <span className="tabular-nums opacity-70">
                  ({track.drafts.length})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[color:var(--post-border)] bg-[color:var(--post-background)] px-2.5 py-1 text-xs font-medium text-[color:var(--post-heading)] hover:border-[color:var(--post-muted)]"
            type="button"
            onClick={handleOpenCompare}
          >
            <Grid2x2 aria-hidden="true" className="h-3.5 w-3.5" />
            Play together
          </button>
          <a
            className="inline-flex items-center gap-1 text-xs text-[color:var(--post-muted)] underline decoration-current underline-offset-4 hover:text-[color:var(--post-heading)]"
            href={ARCHIVE_ORIGIN}
            rel="noopener noreferrer"
            target="_blank"
          >
            Full archive
            <ExternalLink aria-hidden="true" className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1fr)_235px]">
        <div className="min-w-0 p-3.5 sm:p-4">
          <div className="relative aspect-video overflow-hidden rounded-lg border border-[color:var(--post-border)] bg-black">
            {playerActive ? (
              <video
                key={selectedDraft.file}
                ref={soloVideoRef}
                aria-label={`${selectedDraft.title} (${activeTrack.label})`}
                autoPlay
                className="block h-full w-full"
                controls
                playsInline
                poster={mediaUrl(selectedDraft.poster)}
                preload="auto"
                src={mediaUrl(selectedDraft.file)}
              />
            ) : (
              <button
                aria-label={`Play ${selectedDraft.title} (${activeTrack.label})`}
                className="group relative block h-full w-full cursor-pointer border-0 bg-black p-0 text-left"
                type="button"
                onClick={() => setPlayerActive(true)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt={`${selectedDraft.title} preview frame`}
                  className="block h-full w-full object-cover"
                  decoding="async"
                  loading="lazy"
                  src={mediaUrl(selectedDraft.poster)}
                />
                <span className="absolute inset-0 grid place-items-center bg-black/20 transition-colors duration-150 group-hover:bg-black/30">
                  <span className="grid h-14 w-14 place-items-center rounded-full border border-white/25 bg-[#0a0b0b]/85 text-white shadow-lg transition-transform duration-150 group-hover:scale-105">
                    <Play
                      aria-hidden="true"
                      className="ml-0.5 h-5 w-5 fill-current"
                    />
                  </span>
                </span>
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-sm font-medium text-[color:var(--post-heading)]">
                {selectedDraft.title}
              </div>
              <div className="font-mono text-xs tabular-nums text-[color:var(--post-muted)]">
                {activeTrack.label} · {selectedDraft.dateLabel} ·{" "}
                {selectedDraft.duration}
              </div>
            </div>

            <a
              className="text-xs text-[color:var(--post-muted)] underline decoration-current underline-offset-4 hover:text-[color:var(--post-heading)]"
              href={mediaUrl(selectedDraft.file)}
              rel="noopener noreferrer"
              target="_blank"
            >
              Open MP4
            </a>
          </div>
        </div>

        {/* Pin the scrollable list to the left column's height on desktop so
            it never truncates early above dead space. */}
        <div className="relative border-t border-[color:var(--post-border)] md:border-l md:border-t-0">
          <div className="post-scroll flex gap-2 overflow-x-auto p-2.5 md:absolute md:inset-0 md:flex-col md:gap-1 md:overflow-x-hidden md:overflow-y-auto">
            {activeTrack.drafts.map((draft) => {
              const isSelected = draft.id === selectedDraft.id;

              return (
                <button
                  key={draft.id}
                  aria-current={isSelected ? "true" : undefined}
                  className={
                    isSelected
                      ? "flex w-44 shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border border-[color:var(--post-heading)]/20 bg-[color:var(--post-background)] p-1.5 text-left md:w-full"
                      : "flex w-44 shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border border-transparent p-1.5 text-left hover:bg-[color:var(--post-background)]/65 md:w-full"
                  }
                  type="button"
                  onClick={() => handleDraftSelect(draft.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt=""
                    className="h-9 w-16 shrink-0 rounded border border-[color:var(--post-border)] bg-black object-cover"
                    decoding="async"
                    height={36}
                    loading="lazy"
                    src={mediaUrl(draft.poster)}
                    width={64}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-[color:var(--post-heading)]">
                      {draft.title}
                    </span>
                    <span className="block font-mono text-[11px] tabular-nums text-[color:var(--post-muted)]">
                      {draft.duration}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="research-films-compare-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(calc(100%-1.5rem),1320px)] max-w-none overflow-hidden rounded-xl border border-[color:var(--post-border)] bg-[color:var(--post-background)] p-0 text-[color:var(--post-body)] backdrop:bg-black/80"
        onCancel={(event) => {
          event.preventDefault();
          closeCompare();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeCompare();
          }
        }}
      >
        {compareOpen ? (
          <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
            <div className="border-b border-[color:var(--post-border)] px-4 py-3 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <h3
                  className="m-0 text-base font-medium text-[color:var(--post-heading)]"
                  id="research-films-compare-title"
                >
                  {activeTrack.label} - all {activeTrack.drafts.length} drafts
                </h3>
                <button
                  aria-label="Close comparison"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[color:var(--post-border)] text-[color:var(--post-muted)] hover:text-[color:var(--post-heading)]"
                  type="button"
                  onClick={closeCompare}
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[color:var(--post-heading)] px-3 py-1.5 text-xs font-medium text-[color:var(--post-background)]"
                  type="button"
                  onClick={handleToggleComparePlay}
                >
                  {comparePlaying ? (
                    <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : (
                    <Play aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  {comparePlaying ? "Pause all" : "Play all"}
                </button>

                <input
                  aria-label="Seek all drafts"
                  className="min-w-32 flex-1 accent-[color:var(--post-accent)]"
                  disabled={compareDuration <= 0}
                  max={compareDuration || 0}
                  min={0}
                  step={0.1}
                  type="range"
                  value={compareTime}
                  onChange={(event) =>
                    handleCompareSeek(Number(event.target.value))
                  }
                />

                <span className="font-mono text-xs tabular-nums text-[color:var(--post-muted)]">
                  {formatClock(compareTime)} /{" "}
                  {compareDuration > 0 ? formatClock(compareDuration) : "--:--"}
                </span>

                <label className="flex items-center gap-2 text-xs text-[color:var(--post-muted)]">
                  Audio
                  <select
                    className="rounded-md border border-[color:var(--post-border)] bg-[color:var(--post-code-bg)] px-2 py-1 text-xs text-[color:var(--post-heading)]"
                    value={effectiveAudioDraftId}
                    onChange={(event) => setAudioDraftId(event.target.value)}
                  >
                    {activeTrack.drafts.map((draft) => (
                      <option key={draft.id} value={draft.id}>
                        {draft.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="post-scroll grid grid-cols-1 gap-3.5 overflow-y-auto p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 xl:grid-cols-4">
              {activeTrack.drafts.map((draft) => (
                <figure key={draft.id} className="m-0 min-w-0">
                  <div className="aspect-video overflow-hidden rounded-lg border border-[color:var(--post-border)] bg-black">
                    <video
                      ref={(node) => {
                        if (node) {
                          compareVideosRef.current.set(draft.id, node);
                        } else {
                          compareVideosRef.current.delete(draft.id);
                        }
                      }}
                      className="block h-full w-full"
                      muted={draft.id !== effectiveAudioDraftId}
                      playsInline
                      poster={mediaUrl(draft.poster)}
                      preload="metadata"
                      src={mediaUrl(draft.file)}
                      onLoadedMetadata={(event) =>
                        handleCompareLoadedMetadata(event.currentTarget)
                      }
                    />
                  </div>
                  <figcaption className="mt-1.5 flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-[color:var(--post-heading)]">
                      {draft.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[color:var(--post-muted)]">
                      {draft.duration}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
