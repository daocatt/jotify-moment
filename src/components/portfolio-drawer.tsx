"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PanelRightClose, X, Rocket, Plus, MessageSquare, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePresence } from "@/lib/use-presence";
import { ProductCard, resolveProductShowcaseMeta } from "@/components/product-card";
import type { PostData } from "@/components/timeline-shell";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

export interface PortfolioDrawerProps {
  isOpen: boolean;
  products: PostData[];
  ownerName: string;
  isOwnPage: boolean;
  onClose: () => void;
  onPublishProduct: () => void;
  onSelectPost: (post: PostData) => void;
  onOpenLightbox?: (urls: string[], index: number) => void;
}

export function PortfolioDrawer({
  isOpen,
  products,
  ownerName,
  isOwnPage,
  onClose,
  onPublishProduct,
  onSelectPost,
  onOpenLightbox,
}: PortfolioDrawerProps) {
  // Portalled for the same reason as the details drawer: the sliding transform
  // must not be part of the timeline column's layout.
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal needs a DOM target, unavailable during SSR
    setPortalReady(true);
  }, []);

  const { mounted, visible, onTransitionEnd } = usePresence(isOpen, 340);
  if (!portalReady || !mounted) return null;

  const renderContent = () => {
    if (products.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="size-14 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-3 shadow-xs">
            <Rocket size={24} />
          </div>
          <h3 className="text-sm font-medium text-foreground">暂无发布的作品</h3>
          <p className="text-xs text-muted-foreground max-w-xs mt-1 leading-relaxed">
            这里将展示作者发布的作品。
          </p>
          {isOwnPage && (
            <Button
              size="sm"
              onClick={() => {
                onPublishProduct();
              }}
              className="mt-4 h-8 text-xs rounded-lg gap-1.5"
            >
              <Plus size={13} />
              发布第一个作品
            </Button>
          )}
        </div>
      );
    }

    return (
      <div className="p-4 space-y-3.5 pb-20">
        {products.map((post) => {
          const meta = resolveProductShowcaseMeta(post.embedMeta, post.content);
          const defaultText = meta.name && meta.tagline ? `${meta.name} - ${meta.tagline}` : meta.name;
          const trimmedContent = post.content ? post.content.trim() : "";
          const isContentRedundant =
            !trimmedContent ||
            trimmedContent === defaultText.trim() ||
            trimmedContent === `${meta.name}: ${meta.tagline}`.trim() ||
            trimmedContent === meta.name.trim() ||
            (meta.tagline && trimmedContent === meta.tagline.trim());
          const hasExtraNote = !isContentRedundant;
          const images = (post.mediaUrls || []).filter((m) => m.type === "image");

          return (
            <div key={post.id} className="space-y-2">
              <ProductCard
                meta={meta}
                fallbackContent={post.content}
                images={images}
                onOpenLightbox={onOpenLightbox}
                onClick={() => onSelectPost(post)}
              />
              <div className="flex items-center justify-between px-1 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <Calendar size={11} className="opacity-70" />
                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: zhCN })}
                  </span>
                  {hasExtraNote && (
                    <span className="truncate text-muted-foreground/80">
                      · {post.content}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors shrink-0 cursor-pointer ml-2"
                >
                  <MessageSquare size={11} />
                  <span>详情{post.comments.length > 0 ? ` (${post.comments.length})` : ""}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return createPortal(
    <>
      {/* Desktop Side Drawer (lg and above) */}
      <aside
        aria-label="作品集抽屉"
        aria-hidden={!visible}
        onTransitionEnd={onTransitionEnd}
        style={{
          transform: visible ? "translateX(0)" : "translateX(100%)",
          transition: "transform 320ms cubic-bezier(0.32,0.72,0,1), opacity 320ms ease-out",
          willChange: "transform",
        }}
        className={`hidden lg:flex flex-col fixed top-6 left-[max(612px,calc(50vw+8px))] xl:left-[max(616px,calc(50vw-26px))] z-40 w-[480px] xl:w-[540px] max-h-[calc(100vh-1.5rem)] bg-card border border-border shadow-2xl rounded-xl overflow-hidden ${
          visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle sticky top-0 bg-background/85 backdrop-blur-md z-20 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="收回作品集"
              title="收回作品集 (Esc)"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer group shrink-0"
            >
              <PanelRightClose className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              <span>收回</span>
            </button>
            <div className="flex items-center gap-1.5 min-w-0 ml-1">
              <Rocket className="size-3.5 text-orange-500 shrink-0" />
              <span className="font-semibold text-sm text-foreground truncate">
                {ownerName} 的作品集
              </span>
              <span className="text-xs text-muted-foreground shrink-0">
                ({products.length})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isOwnPage && (
              <button
                type="button"
                onClick={onPublishProduct}
                className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-medium bg-orange-500 hover:bg-orange-600 active:scale-95 text-white shadow-xs transition-all cursor-pointer"
              >
                <Plus size={13} />
                <span>发布作品</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭"
              title="关闭 (Esc)"
              className="size-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {renderContent()}
        </div>
      </aside>

      {/* Mobile Bottom Sheet Drawer (below lg) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden flex flex-col justify-end transition-all duration-[300ms] ease-out ${
          visible ? "bg-black/50 backdrop-blur-xs opacity-100" : "bg-black/0 opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      >
        <div
          style={{ transition: "transform 300ms cubic-bezier(0.32,0.72,0,1)", transform: visible ? "translateY(0)" : "translateY(100%)" }}
          className="w-full max-h-[85vh] bg-card rounded-t-xl border-t border-border shadow-2xl flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle bg-background/90 backdrop-blur-md shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <Rocket className="size-4 text-orange-500 shrink-0" />
              <span className="font-semibold text-sm text-foreground truncate">
                {ownerName} 的作品集
              </span>
              <span className="text-xs text-muted-foreground shrink-0">
                ({products.length})
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isOwnPage && (
                <button
                  type="button"
                  onClick={onPublishProduct}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-medium bg-orange-500 hover:bg-orange-600 active:scale-95 text-white shadow-xs transition-all cursor-pointer"
                >
                  <Plus size={13} />
                  <span>发布作品</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭"
                className="size-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {renderContent()}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
