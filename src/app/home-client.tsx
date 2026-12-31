"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TimelineShell, type PostData } from "@/components/timeline-shell";
import { getPostsAction, getPinnedPreviewAction } from "@/app/actions/posts";
import { getSiteFcProfileAction } from "@/app/actions/admin";
import { toast } from "sonner";
import { Pin } from "lucide-react";
import { SITE_PROFILE_PLACEHOLDER, type HomeHeaderProfile } from "@/lib/site-profile";

interface PinnedPreview {
  posts: PostData[];
}

export function HomeClient({
  initialProfile,
  initialPosts = [],
  initialHasMore = false,
  initialNextCursor = null,
  initialPinnedPosts = [],
  initialSettings = {},
}: {
  initialProfile: HomeHeaderProfile;
  initialPosts?: PostData[];
  initialHasMore?: boolean;
  initialNextCursor?: string | null;
  initialPinnedPosts?: PostData[];
  initialSettings?: Record<string, string>;
}) {
  const router = useRouter();

  const [profile, setProfile] = useState<HomeHeaderProfile>(initialProfile);

  const [posts, setPosts] = useState<PostData[]>(initialPosts);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const cursorRef = useRef<string | null>(initialNextCursor);

  const [pinned, setPinned] = useState<PinnedPreview | null>(
    initialPinnedPosts && initialPinnedPosts.length > 0 ? { posts: initialPinnedPosts } : null
  );

  const fetchProfile = useCallback(async () => {
    const res = await getSiteFcProfileAction();
    if (res.success && res.effectiveProfile) {
      setProfile(res.effectiveProfile);
    } else if (res.success && res.profile) {
      setProfile({
        name: res.profile.title || SITE_PROFILE_PLACEHOLDER,
        slug: null,
        avatar: res.profile.logo || null,
        bio: res.profile.desc || null,
        coverImage: res.profile.cover || null,
      });
    } else {
      // 请求失败时用占位资料兜底，否则 !profile 分支会一直停在“加载中”
      setProfile({
        name: SITE_PROFILE_PLACEHOLDER,
        slug: null,
        avatar: null,
        bio: null,
        coverImage: null,
      });
    }
  }, []);

  const fetchPosts = useCallback(async (append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoadingPosts(true);
    }
    const res = await getPostsAction(append ? cursorRef.current ?? undefined : undefined);
    setLoadingPosts(false);
    setLoadingMore(false);

    if ("error" in res && res.error) {
      toast.error(res.error);
    } else if ("posts" in res && res.posts) {
      const typedPosts = res.posts as PostData[];
      if (append) {
        setPosts((prev) => [...prev, ...typedPosts]);
      } else {
        setPosts(typedPosts);
      }
      cursorRef.current = res.nextCursor ?? null;
      setHasMore(res.hasMore ?? false);
    }
  }, []);

  const fetchPinned = useCallback(async () => {
    const res = await getPinnedPreviewAction();
    if (res.posts) {
      setPinned({ posts: res.posts as PostData[] });
    }
  }, []);

  // fetchPinned is now only called on handleRefresh and handlePostCreated
  // as the initial pinned posts are preloaded via SSR.

  // 从其他路由（如 /login）客户端跳转回来时没有 SSR 初始数据，
  // initialProfile 为 undefined 会让下面的 !profile 分支永远停在“加载中”。
  // 首次挂载时补齐缺失的数据。
  useEffect(() => {
    // 延迟到下一帧再触发，避免在 effect 内同步 setState 引发级联渲染
    const t = setTimeout(() => {
      if (!initialProfile) fetchProfile();
      if (!initialProfile || initialPosts.length === 0) fetchPosts();
      if (!initialProfile) fetchPinned();
    }, 0);
    return () => clearTimeout(t);
    // 仅在首次挂载时执行：initial* 是 SSR 注入的静态值
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoadMore = useCallback(() => {
    fetchPosts(true);
  }, [fetchPosts]);

  const handleRefresh = useCallback(() => {
    fetchPosts();
    fetchPinned();
  }, [fetchPosts, fetchPinned]);

  // Prepend the freshly created post instead of re-fetching the whole timeline.
  const handlePostCreated = useCallback((post: PostData) => {
    if (post.status !== "approved") return;
    if (post.user.publishToFeed === false || post.user.displayPermission === false) return;
    setPosts((prev) => [post, ...prev]);
    fetchPinned();
  }, [fetchPinned]);

  // Pinned entry: collect first 3 images across pinned posts for stacked thumbnails
  const pinnedImages: string[] = [];
  if (pinned) {
    for (const p of pinned.posts) {
      for (const m of p.mediaUrls) {
        if (m.type === "image" && pinnedImages.length < 3) {
          pinnedImages.push(m.thumbnailUrl || m.url);
        }
      }
    }
  }

  const pinnedEntry = pinned && pinned.posts.length > 0 ? (
    <div className="flex justify-center px-4 my-3">
      <button
        type="button"
        onClick={() => router.push("/pinned")}
        className="inline-flex items-center gap-4 rounded-xl border border-primary/25 bg-card hover:bg-accent/60 transition-all duration-200 p-3 text-left max-w-[420px] w-full shadow-xs hover:shadow-sm hover:border-primary/40 cursor-pointer"
      >
        {/* Images first */}
        {pinnedImages.length > 0 ? (
          <div className="relative h-[54px] w-[120px] shrink-0">
            {pinnedImages.slice(0, 3).map((img, idx) => (
              <div
                key={idx}
                className="absolute top-0 size-[54px] rounded-lg overflow-hidden border-2 border-background shadow-xs"
                style={{ left: idx * 30, zIndex: 3 - idx }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center shrink-0 text-primary/60">
            <Pin size={21} className="fill-primary/40" />
          </div>
        )}
        {/* Text after */}
        <div className="flex-1 min-w-0">
          <p className="text-[13px] text-foreground truncate font-normal leading-snug">
            {pinned.posts[0].content || `${pinned.posts[0].user.name} 的动态`}
          </p>
          <p className="text-[11px] text-muted-foreground font-normal mt-0.5">
            <Pin size={13} className="inline fill-primary/50 mr-0.5" />
            共 {pinned.posts.length} 条
          </p>
        </div>
      </button>
    </div>
  ) : null;

  if (!profile) {
    return (
      <main className="flex-1 w-full mx-auto max-w-[var(--theme-content-max-width)] app-frame min-h-screen flex items-center justify-center sm:mt-6">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <div className="size-5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
          <span className="text-xs">加载中...</span>
        </div>
      </main>
    );
  }

  return (
    <TimelineShell
      profileUser={profile}
      posts={posts}
      loadingPosts={loadingPosts}
      hasMore={hasMore}
      loadingMore={loadingMore}
      onLoadMore={handleLoadMore}
      onRefresh={handleRefresh}
      onProfileUpdated={fetchProfile}
      onPostCreated={handlePostCreated}
      onAvatarClick={() => router.push("/friends")}
      showPostEditor="always"
      pinnedEntry={pinnedEntry}
      initialSettings={initialSettings}
    />
  );
}
