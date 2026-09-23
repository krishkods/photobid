"use client";

import Image from "next/image";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

type TodayPost = {
  id: string;
  handle: string;
  caption: string;
  imageUrl?: string | null;
  contentRating?: string;
  bid: number;
};

type Props = {
  posts: TodayPost[];
};

function PlaceholderArtwork() {
  return (
    <div className="flex h-full min-h-[220px] w-full items-center justify-center bg-gradient-to-br from-yellow-200 via-orange-200 to-pink-300">
      <svg
        width="90"
        height="90"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="15"
          y="15"
          width="70"
          height="70"
          rx="18"
          stroke="black"
          strokeWidth="5"
        />
        <circle cx="35" cy="38" r="7" fill="black" />
        <path
          d="M24 72L45 50L58 63L68 52L78 72"
          stroke="black"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function RankingImage({ post }: { post: TodayPost }) {
  if (!post.imageUrl || post.contentRating === "nsfw") {
    return <PlaceholderArtwork />;
  }

  return (
    <Image
      src={post.imageUrl}
      alt={post.caption || `Post by ${post.handle}`}
      fill
      sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 300px"
      className="object-cover"
    />
  );
}

export default function TodayRankingsSwiper({ posts }: Props) {
  if (!posts?.length) {
    return null;
  }

  return (
    <section className="mt-10 w-full">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">
            Updated daily
          </p>

          <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
            Today&apos;s Top 10
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            Discover today&apos;s highest-ranked posts.
          </p>
        </div>

        <div className="hidden text-xs text-neutral-400 sm:block">
          Auto-scrolling
        </div>
      </div>

      <div className="relative">
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={16}
          slidesPerView={1.15}
          centeredSlides={false}
          loop={posts.length > 3}
          autoplay={{
            delay: 2800,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          pagination={{
            clickable: true,
            dynamicBullets: true,
          }}
          navigation
          breakpoints={{
            640: {
              slidesPerView: 2.2,
              spaceBetween: 16,
            },
            768: {
              slidesPerView: 3,
              spaceBetween: 18,
            },
            1024: {
              slidesPerView: 4,
              spaceBetween: 20,
            },
          }}
          className="today-rankings-swiper !pb-12"
        >
          {posts.slice(0, 10).map((post, index) => (
            <SwiperSlide key={post.id || `today-ranking-${index}`}>
              <article className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-shadow hover:shadow-lg dark:border-white/10 dark:bg-neutral-950">
                <div className="relative aspect-[4/4.7] overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                  <RankingImage post={post} />

                  <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black text-sm font-black text-white shadow-lg">
                    #{index + 1}
                  </div>

                  <div className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-black shadow-sm backdrop-blur">
                    Today
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold">
                      @{post.handle}
                    </p>

                    <span className="shrink-0 text-xs font-semibold text-orange-500">
                      ${Number(post.bid || 0).toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-neutral-500">
                    {post.caption || "Today's trending post"}
                  </p>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}