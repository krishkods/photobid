// "use client";

// import Image from "next/image";
// import { useEffect, useState } from "react";
// import { Autoplay, Pagination, Navigation } from "swiper/modules";
// import { Swiper, SwiperSlide } from "swiper/react";

// import "swiper/css";
// import "swiper/css/pagination";
// import "swiper/css/navigation";

// import AgeGatedImage from "@/components/AgeGatedImage";
// import SharePostButton from "@/components/SharePostButton";
// import BoostBidButton from "@/components/BoostBidButton";
// import BiddingWarFlare from "@/components/BiddingWarFlare";
// import FlexCardModal from "@/components/FlexCardModal";
// import { trackProfileVisit } from "@/lib/track-profile-visit";

// type Theme = "violet" | "sunset" | "ocean";

// type RankedPost = {
//   id?: string;
//   rank: number;
//   handle: string;
//   socialUrl?: string;
//   profileClickCount?: number;
//   time: string;
//   caption: string;
//   imageUrl?: string;
//   contentRating?: "general" | "nsfw";
//   bid?: number;
//   boostCount?: number;
//   theme: Theme;
// };

// const rankedPosts: RankedPost[] = [];

// type ApiPost = {
//   id: string;
//   handle: string;
//   caption: string;
//   socialUrl?: string;
//   profileClickCount?: number;
//   imageUrl: string | null;
//   contentRating?: "general" | "nsfw";
//   bid?: number;
//   boostCount?: number;
// };

// /* -------------------------------------------------------------------------- */
// /*                            PLACEHOLDER ARTWORK                              */
// /* -------------------------------------------------------------------------- */

// function PlaceholderArtwork({
//   rank,
//   theme,
// }: {
//   rank: number;
//   theme: Theme;
// }) {
//   const colors = {
//     violet: ["#DDD6FE", "#E879F9", "#7C3AED"],
//     sunset: ["#FDE68A", "#F9A8D4", "#EA580C"],
//     ocean: ["#CFFAFE", "#7DD3FC", "#2563EB"],
//   }[theme];

//   const gradientId = `showcase-${theme}-${rank}`;

//   return (
//     <svg
//       viewBox="0 0 400 470"
//       className="h-full w-full"
//       role="img"
//       aria-label={`Placeholder artwork for ranked post ${rank}`}
//     >
//       <defs>
//         <linearGradient
//           id={gradientId}
//           x1="0"
//           y1="0"
//           x2="400"
//           y2="470"
//           gradientUnits="userSpaceOnUse"
//         >
//           <stop stopColor={colors[0]} />
//           <stop offset="0.55" stopColor={colors[1]} />
//           <stop offset="1" stopColor={colors[2]} />
//         </linearGradient>
//       </defs>

//       <rect
//         width="400"
//         height="470"
//         rx="28"
//         fill={`url(#${gradientId})`}
//       />

//       <circle
//         cx="200"
//         cy="190"
//         r="92"
//         fill="white"
//         fillOpacity="0.18"
//       />

//       <path
//         d="M0 350C75 275 115 330 175 245C245 145 315 250 400 115V470H0V350Z"
//         fill="white"
//         fillOpacity="0.2"
//       />

//       <text
//         x="200"
//         y="405"
//         textAnchor="middle"
//         fill="white"
//         fillOpacity="0.9"
//         fontSize="13"
//         fontWeight="700"
//         letterSpacing="5"
//       >
//         YOUR SPOTLIGHT
//       </text>

//       <text
//         x="200"
//         y="445"
//         textAnchor="middle"
//         fill="white"
//         fontSize="28"
//         fontWeight="900"
//       >
//         {String(rank).padStart(2, "0")}
//       </text>
//     </svg>
//   );
// }

// /* -------------------------------------------------------------------------- */
// /*                               POST IMAGE                                    */
// /* -------------------------------------------------------------------------- */

// function PostImage({
//   postId,
//   imageUrl,
//   contentRating,
//   rank,
//   theme,
// }: {
//   postId?: string;
//   imageUrl?: string;
//   contentRating?: "general" | "nsfw";
//   rank: number;
//   theme: Theme;
// }) {
//   function openPost() {
//     if (postId) {
//       window.open(`/post/${postId}`, "_blank", "noopener,noreferrer");
//     }
//   }

//   return (
//     <div
//       role={postId ? "link" : undefined}
//       tabIndex={postId ? 0 : undefined}
//       onClick={postId ? openPost : undefined}
//       onKeyDown={
//         postId
//           ? (event) => {
//               if (event.key === "Enter" || event.key === " ") {
//                 event.preventDefault();
//                 openPost();
//               }
//             }
//           : undefined
//       }
//       className={[
//         "group relative aspect-[4/4.7] overflow-hidden rounded-[1.35rem] bg-zinc-100",
//         "sm:rounded-[1.7rem]",
//         postId ? "cursor-pointer" : "",
//         rank === 1 ? "shadow-inner" : "",
//       ].join(" ")}
//       aria-label={postId ? `Open rank ${rank} post` : undefined}
//     >
//       {contentRating === "nsfw" && postId ? (
//         <div className="absolute inset-0">
//           <AgeGatedImage
//             postId={postId}
//             imageUrl={null}
//             contentRating="nsfw"
//             alt={`Rank ${rank} post`}
//             className="h-full w-full"
//           />
//         </div>
//       ) : imageUrl ? (
//         <Image
//           src={imageUrl}
//           alt={`Rank ${rank} post`}
//           priority={rank <= 3}
//           fill
//          sizes="(max-width: 768px) 92vw, (max-width: 1024px) 32vw, 420px"
//           className="object-cover transition duration-700 group-hover:scale-105"
//         />
//       ) : (
//         <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
//           <PlaceholderArtwork rank={rank} theme={theme} />
//         </div>
//       )}

//       <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10" />

//       {rank === 1 && (
//         <div className="absolute bottom-3 left-3 rounded-full border border-white/40 bg-white/25 px-3 py-1.5 text-[9px] font-bold text-white shadow-lg backdrop-blur-xl sm:bottom-4 sm:left-4 sm:text-[10px]">
//           ✦ Top spotlight
//         </div>
//       )}
//     </div>
//   );
// }

// /* -------------------------------------------------------------------------- */
// /*                              CROWN BADGE                                    */
// /* -------------------------------------------------------------------------- */

// function CrownBadge({ rank }: { rank: number }) {
//   const badgeStyles =
//     rank === 1
//       ? "border-yellow-200 bg-yellow-400 text-yellow-950"
//       : rank === 2
//         ? "border-slate-200 bg-slate-200 text-slate-700"
//         : "border-orange-200 bg-orange-400 text-orange-950";

//   const placeLabel =
//     rank === 1 ? "1st Place" : rank === 2 ? "2nd Place" : "3rd Place";

//   return (
//     <div
//       className={[
//         "pointer-events-none absolute -right-1 -top-3 z-40",
//         "flex items-center gap-1 rounded-full border-2 border-white",
//         "rotate-12 px-2 py-1 shadow-xl",
//         badgeStyles,
//         "sm:-right-4 sm:-top-6 sm:gap-1.5 sm:border-4 sm:px-3 sm:py-2",
//       ].join(" ")}
//     >
//       <span className="text-sm leading-none sm:text-xl">👑</span>

//       <span className="whitespace-nowrap text-[7px] font-black sm:text-[10px]">
//         {placeLabel}
//       </span>
//     </div>
//   );
// }

// /* -------------------------------------------------------------------------- */
// /*                            ALL-TIME POST CARD                               */
// /* -------------------------------------------------------------------------- */

// function RankedPostCard({
//   post,
//   position,
//   onOpenFlex,
// }: {
//   post: RankedPost;
//   position: "left" | "center" | "right";
//   onOpenFlex?: (post: RankedPost) => void;
// }) {
//   const isMain = position === "center";

//   return (
//     <article
//       className={[
//   "group relative min-w-0 w-full rounded-[1.7rem] border border-white/80",
//   "bg-white/90 p-3 shadow-2xl backdrop-blur-2xl",
//   "transition duration-500",
//   "sm:rounded-[2.25rem] sm:p-4",

//   isMain
//     ? [
//         "z-20",
//         "border-fuchsia-200/80 shadow-fuchsia-500/30",
//         "lg:scale-105",
//         "lg:hover:-translate-y-3 lg:hover:scale-[1.07]",
//       ].join(" ")
//     : position === "left"
//       ? [
//           "z-10",
//           "shadow-violet-500/10",
//           "lg:-rotate-6 lg:translate-y-12",
//           "lg:hover:-translate-y-3 lg:hover:rotate-0",
//         ].join(" ")
//       : [
//           "z-10",
//           "shadow-cyan-500/10",
//           "lg:rotate-6 lg:translate-y-12",
//           "lg:hover:-translate-y-3 lg:hover:rotate-0",
//         ].join(" "),
// ].join(" ")}
//     >
//       <CrownBadge rank={post.rank} />

//       {/* Profile Header */}
//       <div className="flex items-center justify-between gap-2 px-1 py-2 sm:gap-3 sm:px-2 sm:py-3">
//         <div className="flex min-w-0 items-center gap-2 sm:gap-3">
//           <div
//             className={[
//               "shrink-0 rounded-full p-[2px]",
//               isMain
//                 ? "h-9 w-9 bg-gradient-to-br from-fuchsia-400 via-violet-500 to-cyan-400 sm:h-12 sm:w-12"
//                 : position === "left"
//                   ? "h-8 w-8 bg-gradient-to-br from-violet-400 to-fuchsia-500 sm:h-10 sm:w-10"
//                   : "h-8 w-8 bg-gradient-to-br from-cyan-400 to-blue-500 sm:h-10 sm:w-10",
//             ].join(" ")}
//           >
//             <div className="flex h-full w-full items-center justify-center rounded-full bg-zinc-100 text-[9px] font-black text-zinc-500 sm:text-xs">
//               {post.handle.replace("@", "").slice(0, 1).toUpperCase()}
//             </div>
//           </div>

//           <div className="min-w-0">
//             <p
//               className={[
//                 "truncate font-bold text-zinc-950",
//                 isMain ? "text-xs sm:text-base" : "text-[10px] sm:text-sm",
//               ].join(" ")}
//             >
//               {post.handle}
//             </p>

//             <p className="truncate text-[8px] text-zinc-400 sm:text-xs">
//               {post.time} · Worldwide
//             </p>
//           </div>
//         </div>

//         <div className="shrink-0">
//           <BiddingWarFlare
//             isHot={post.rank <= 2}
//             boostCount={post.boostCount || 0}
//             size="sm"
//           />
//         </div>
//       </div>

//       {/* Image */}
//       <PostImage
//         postId={post.id}
//         imageUrl={post.imageUrl}
//         contentRating={post.contentRating}
//         rank={post.rank}
//         theme={post.theme}
//       />

//       {/* Footer */}
//       <div
//         className={[
//           "px-1 pb-1 sm:px-2",
//           isMain ? "pt-4 sm:pt-6" : "pt-3 sm:pt-5",
//         ].join(" ")}
//       >
//         <div className="flex items-center justify-between gap-2">
//           {/* Left actions */}
//           <div className="flex min-w-0 items-center gap-1">
//             {post.socialUrl ? (
//               <a
//                 href={post.socialUrl}
//                 target="_blank"
//                 rel="noreferrer"
//                 onClick={() => {
//                   if (post.id) {
//                     trackProfileVisit(post.id);
//                   }
//                 }}
//                 aria-label={`Visit ${post.handle}'s social profile`}
//                 title="Visit social profile"
//                 className="flex h-9 w-9 shrink-0 items-center justify-center text-lg font-black text-cyan-600 transition hover:scale-125 hover:text-cyan-500 sm:text-2xl"
//               >
//                 ↗
//                 <span className="ml-0.5 text-[10px] font-bold sm:text-xs">
//                   {post.profileClickCount ?? 0}
//                 </span>
//               </a>
//             ) : (
//               <span
//                 aria-label="No social profile link"
//                 title="No social profile link"
//                 className="flex h-9 w-9 shrink-0 items-center justify-center text-lg font-black text-zinc-300 sm:text-2xl"
//               >
//                 ↗
//               </span>
//             )}

//             {post.id && (
//               <>
//                 <SharePostButton
//                   postId={post.id}
//                   handle={post.handle}
//                   caption={post.caption}
//                   size="sm"
//                 />

//                 <button
//                   type="button"
//                   onClick={() => onOpenFlex?.(post)}
//                   title="Generate 9:16 Story Flex Card"
//                   aria-label="Generate story card"
//                   className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-black text-fuchsia-600 transition hover:scale-110 hover:bg-fuchsia-100 dark:bg-white/10 dark:text-fuchsia-400"
//                 >
//                   ⚡
//                 </button>
//               </>
//             )}
//           </div>

//           {/* Right actions */}
//           <div className="flex shrink-0 items-center gap-1.5">
//             {post.id && (
//               <BoostBidButton
//                 postId={post.id}
//                 handle={post.handle}
//                 currentBid={post.bid || 0}
//                 variant="badge"
//               />
//             )}

//             <span
//               className={[
//                 "shrink-0 rounded-full bg-zinc-950 font-bold text-white",
//                 isMain
//                   ? "px-3 py-1.5 text-[9px] sm:px-4 sm:py-2 sm:text-xs"
//                   : "px-2.5 py-1.5 text-[9px] sm:px-3 sm:text-xs",
//               ].join(" ")}
//             >
//               #{String(post.rank).padStart(2, "0")} Ranked
//             </span>
//           </div>
//         </div>

//         <p
//           className={[
//             "line-clamp-2 text-zinc-600",
//             isMain
//               ? "mt-3 text-xs leading-5 sm:mt-4 sm:text-sm sm:leading-6"
//               : "mt-3 text-[10px] leading-4 sm:text-sm sm:leading-5",
//           ].join(" ")}
//         >
//           {post.caption}
//         </p>
//       </div>
//     </article>
//   );
// }

// /* -------------------------------------------------------------------------- */
// /*                          TODAY RANKINGS SWIPER                              */
// /* -------------------------------------------------------------------------- */

// function TodayRankingsSwiper({
//   posts,
//   onOpenFlex,
// }: {
//   posts: RankedPost[];
//   onOpenFlex?: (post: RankedPost) => void;
// }) {
//   if (!posts.length) {
//     return null;
//   }

//   return (
//     <section className="relative mt-8 w-full overflow-hidden px-3 py-10 sm:mt-12 sm:px-5 sm:py-14">
//       <div className="mx-auto mb-5 flex w-full max-w-[1200px] items-end justify-between gap-4 sm:mb-6">
//         <div className="min-w-0">
//           <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-500 sm:text-xs">
//             Updated daily
//           </p>

//           <h2 className="mt-1 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl">
//             Today&apos;s Top 10
//           </h2>

//           <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
//             Discover today&apos;s highest-ranked posts.
//           </p>
//         </div>

//         <span className="hidden shrink-0 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-500 sm:block">
//           Auto-scrolling
//         </span>
//       </div>

//       <div className="mx-auto w-full max-w-[1200px]">
//         <Swiper
//           modules={[Autoplay, Pagination, Navigation]}
//           spaceBetween={12}
//           slidesPerView={1.08}
//           loop={posts.length > 3}
//           speed={700}
//           autoplay={{
//             delay: 2800,
//             disableOnInteraction: false,
//             pauseOnMouseEnter: true,
//           }}
//           pagination={{
//             clickable: true,
//             dynamicBullets: true,
//           }}
//           navigation
//           breakpoints={{
//             480: {
//               slidesPerView: 1.25,
//               spaceBetween: 14,
//             },
//             640: {
//               slidesPerView: 2.1,
//               spaceBetween: 16,
//             },
//             768: {
//               slidesPerView: 3,
//               spaceBetween: 18,
//             },
//             1024: {
//               slidesPerView: 4,
//               spaceBetween: 20,
//             },
//           }}
//           className="today-rankings-swiper !overflow-visible !pb-12"
//         >
//           {posts.slice(0, 10).map((post, index) => (
//             <SwiperSlide key={post.id || `today-ranking-${index}`}>
//               <article className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
//                 {/* Image */}
//                 <div className="relative aspect-[4/4.7] overflow-hidden bg-zinc-100">
//                   <PostImage
//                     postId={post.id}
//                     imageUrl={post.imageUrl}
//                     contentRating={post.contentRating}
//                     rank={index + 1}
//                     theme={post.theme}
//                   />

//                   {/* Ranking Number */}
//                   <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black text-sm font-black text-white shadow-lg">
//                     #{index + 1}
//                   </div>

//                   {/* Today Badge */}
//                   <div className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-black shadow-sm backdrop-blur">
//                     Today
//                   </div>
//                 </div>

//                 {/* Content */}
//                 <div className="p-3.5 sm:p-4">
//                   <div className="flex items-center justify-between gap-2">
//                     <p className="min-w-0 truncate text-sm font-bold text-zinc-950">
//                       {post.handle}
//                     </p>

//                     {typeof post.bid === "number" && post.bid > 0 && (
//                       <span className="shrink-0 text-xs font-bold text-orange-500">
//                         ${post.bid.toFixed(2)}
//                       </span>
//                     )}
//                   </div>

//                   <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-500">
//                     {post.caption || "Today's trending post"}
//                   </p>

//                   <div className="mt-3 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
//                     <span className="shrink-0">
//                       #{String(index + 1).padStart(2, "0")} Today
//                     </span>

//                     {post.id && (
//                       <div className="flex shrink-0 items-center gap-1">
//                         <SharePostButton
//                           postId={post.id}
//                           handle={post.handle}
//                           caption={post.caption}
//                           size="sm"
//                         />

//                         <button
//                           type="button"
//                           onClick={() => onOpenFlex?.(post)}
//                           title="Generate 9:16 Story Flex Card"
//                           aria-label="Generate story card"
//                           className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-black text-fuchsia-600 transition hover:scale-110 hover:bg-fuchsia-100 dark:bg-white/10 dark:text-fuchsia-400"
//                         >
//                           ⚡
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </article>
//             </SwiperSlide>
//           ))}
//         </Swiper>
//       </div>
//     </section>
//   );
// }

// /* -------------------------------------------------------------------------- */
// /*                              MAIN SHOWCASE                                  */
// /* -------------------------------------------------------------------------- */

// export default function RankingShowcase() {
//   const [livePosts, setLivePosts] =
//     useState<RankedPost[]>(rankedPosts);

//   const [todayPosts, setTodayPosts] =
//     useState<RankedPost[]>([]);

//   const [flexTargetPost, setFlexTargetPost] =
//     useState<RankedPost | null>(null);

//   useEffect(() => {
//     let active = true;

//     fetch("/api/posts/discover", {
//       cache: "no-store",
//     })
//       .then(async (response) =>
//         response.ok ? response.json() : null,
//       )
//       .then(
//         (
//           data: {
//             rankings?: ApiPost[];
//             todayRankings?: ApiPost[];
//           } | null,
//         ) => {
//           if (!active || !data) {
//             return;
//           }

//           const mapPost = (
//             post: ApiPost,
//             index: number,
//             time: string,
//           ): RankedPost => ({
//             rank: index + 1,
//             id: post.id,
//             handle: `@${post.handle.replace(/^@/, "")}`,
//             socialUrl: post.socialUrl ?? undefined,
//             profileClickCount: post.profileClickCount ?? 0,
//             time,
//             caption: post.caption,
//             imageUrl: post.imageUrl ?? undefined,
//             contentRating: post.contentRating ?? "general",
//             bid: post.bid ?? 0,
//             boostCount: post.boostCount ?? 0,
//             theme: (
//               ["sunset", "violet", "ocean"] as const
//             )[index % 3],
//           });

//           /* All-time top 3 */
//           if (data.rankings && data.rankings.length > 0) {
//             setLivePosts(
//               data.rankings
//                 .slice(0, 3)
//                 .map((post, index) =>
//                   mapPost(post, index, "All Time"),
//                 ),
//             );
//           }

//           /* Today's top 10 */
//           if (
//             data.todayRankings &&
//             data.todayRankings.length > 0
//           ) {
//             setTodayPosts(
//               data.todayRankings
//                 .slice(0, 10)
//                 .map((post, index) =>
//                   mapPost(post, index, "Today"),
//                 ),
//             );
//           }
//         },
//       )
//       .catch(() => undefined);

//     return () => {
//       active = false;
//     };
//   }, []);

//   const visiblePosts = livePosts.slice(0, 3);

//   if (
//     visiblePosts.length === 0 &&
//     todayPosts.length === 0
//   ) {
//     return null;
//   }

//   return (
//     <>
//     {/* ================================================================== */}
// {/*                        ALL-TIME TOP 3                              */}
// {/* ================================================================== */}

// {visiblePosts.length > 0 && (
//   <section
//     aria-label="All-Time Top Ranked Creators Billboard"
//     className="
//       relative w-full
//       overflow-hidden
//       py-6
//       sm:py-10
//       lg:overflow-visible
//       lg:py-14
//     "
//   >
//     <h2 className="sr-only">
//       All-Time Top Ranked Creators Billboard
//     </h2>

//     {/* Background Atmosphere */}
//     <div
//       className="
//         pointer-events-none absolute
//         left-1/2 top-1/2
//         h-[280px] w-[280px]
//         -translate-x-1/2 -translate-y-1/2
//         rounded-full
//         bg-fuchsia-200/30
//         blur-3xl
//         sm:h-[450px]
//         sm:w-[450px]
//         lg:h-[600px]
//         lg:w-[600px]
//       "
//     />

//     {/* Soft Spotlight Behind Rank 1 */}
//     <div
//       className="
//         pointer-events-none absolute
//         left-1/2
//         top-[30%]
//         h-[180px]
//         w-[180px]
//         -translate-x-1/2
//         -translate-y-1/2
//         rounded-full
//         bg-amber-200/20
//         blur-3xl
//         sm:top-[38%]
//         sm:h-[300px]
//         sm:w-[300px]
//         lg:top-[42%]
//         lg:h-[420px]
//         lg:w-[420px]
//       "
//     />

//     <div
//       className="
//         relative mx-auto
//         flex w-full max-w-[1250px]

//         /* MOBILE */
//         flex-col
//         items-center
//         gap-6
//         px-4

//         /* LAPTOP + DESKTOP */
//         lg:flex-row
//         lg:items-end
//         lg:justify-center
//         lg:gap-5
//         lg:px-4

//         xl:gap-8
//       "
//     >
//       {/* ============================================================ */}
//       {/* RANK #2                                                     */}
//       {/* ============================================================ */}

//       {visiblePosts[1] && (
//         <div
//           className="
//             order-2
//             w-full
//             max-w-[360px]

//             lg:order-none
//             lg:w-[27%]
//             lg:max-w-none
//           "
//         >
//           <RankedPostCard
//             post={visiblePosts[1]}
//             position="left"
//             onOpenFlex={(p) => setFlexTargetPost(p)}
//           />
//         </div>
//       )}

//       {/* ============================================================ */}
//       {/* RANK #1                                                     */}
//       {/* ============================================================ */}

//       {visiblePosts[0] && (
//         <div
//           className="
//             order-1
//             w-full
//             max-w-[430px]

//             lg:order-none
//             lg:w-[46%]
//             lg:max-w-none
//           "
//         >
//           <RankedPostCard
//             post={visiblePosts[0]}
//             position="center"
//             onOpenFlex={(p) => setFlexTargetPost(p)}
//           />
//         </div>
//       )}

//       {/* ============================================================ */}
//       {/* RANK #3                                                     */}
//       {/* ============================================================ */}

//       {visiblePosts[2] && (
//         <div
//           className="
//             order-3
//             w-full
//             max-w-[360px]

//             lg:order-none
//             lg:w-[27%]
//             lg:max-w-none
//           "
//         >
//           <RankedPostCard
//             post={visiblePosts[2]}
//             position="right"
//             onOpenFlex={(p) => setFlexTargetPost(p)}
//           />
//         </div>
//       )}
//     </div>
//   </section>
// )}
//     </>
//   );
// }

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

import AgeGatedImage from "@/components/AgeGatedImage";
import SharePostButton from "@/components/SharePostButton";
import BoostBidButton from "@/components/BoostBidButton";
import BiddingWarFlare from "@/components/BiddingWarFlare";
import { trackProfileVisit } from "@/lib/track-profile-visit";

type Theme = "violet" | "sunset" | "ocean";

type RankedPost = {
  id?: string;
  rank: number;
  handle: string;
  socialUrl?: string;
  profileClickCount?: number;
  time: string;
  caption: string;
  imageUrl?: string;
  contentRating?: "general" | "nsfw";
  bid?: number;
  boostCount?: number;
  theme: Theme;
};

const rankedPosts: RankedPost[] = [];

type ApiPost = {
  id: string;
  handle: string;
  caption: string;
  socialUrl?: string;
  profileClickCount?: number;
  imageUrl: string | null;
  contentRating?: "general" | "nsfw";
  bid?: number;
  boostCount?: number;
};

/* -------------------------------------------------------------------------- */
/*                            PLACEHOLDER ARTWORK                              */
/* -------------------------------------------------------------------------- */

function PlaceholderArtwork({
  rank,
  theme,
}: {
  rank: number;
  theme: Theme;
}) {
  const colors = {
    violet: ["#DDD6FE", "#E879F9", "#7C3AED"],
    sunset: ["#FDE68A", "#F9A8D4", "#EA580C"],
    ocean: ["#CFFAFE", "#7DD3FC", "#2563EB"],
  }[theme];

  const gradientId = `showcase-${theme}-${rank}`;

  return (
    <svg
      viewBox="0 0 400 470"
      className="h-full w-full"
      role="img"
      aria-label={`Placeholder artwork for ranked post ${rank}`}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="400"
          y2="470"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={colors[0]} />
          <stop offset="0.55" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </linearGradient>
      </defs>

      <rect
        width="400"
        height="470"
        rx="28"
        fill={`url(#${gradientId})`}
      />

      <circle
        cx="200"
        cy="190"
        r="92"
        fill="white"
        fillOpacity="0.18"
      />

      <path
        d="M0 350C75 275 115 330 175 245C245 145 315 250 400 115V470H0V350Z"
        fill="white"
        fillOpacity="0.2"
      />

      <text
        x="200"
        y="405"
        textAnchor="middle"
        fill="white"
        fillOpacity="0.9"
        fontSize="13"
        fontWeight="700"
        letterSpacing="5"
      >
        YOUR SPOTLIGHT
      </text>

      <text
        x="200"
        y="445"
        textAnchor="middle"
        fill="white"
        fontSize="28"
        fontWeight="900"
      >
        {String(rank).padStart(2, "0")}
      </text>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                               POST IMAGE                                    */
/* -------------------------------------------------------------------------- */

function PostImage({
  postId,
  imageUrl,
  contentRating,
  rank,
  theme,
}: {
  postId?: string;
  imageUrl?: string;
  contentRating?: "general" | "nsfw";
  rank: number;
  theme: Theme;
}) {
  function openPost() {
    if (postId) {
      window.open(`/post/${postId}`, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <div
      role={postId ? "link" : undefined}
      tabIndex={postId ? 0 : undefined}
      onClick={postId ? openPost : undefined}
      onKeyDown={
        postId
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openPost();
              }
            }
          : undefined
      }
      className={[
        "group relative aspect-[4/4.7] overflow-hidden rounded-[1.35rem] bg-zinc-100",
        "sm:rounded-[1.7rem]",
        postId ? "cursor-pointer" : "",
        rank === 1 ? "shadow-inner" : "",
      ].join(" ")}
      aria-label={postId ? `Open rank ${rank} post` : undefined}
    >
      {contentRating === "nsfw" && postId ? (
        <div className="absolute inset-0">
          <AgeGatedImage
            postId={postId}
            imageUrl={null}
            contentRating="nsfw"
            alt={`Rank ${rank} post`}
            className="h-full w-full"
          />
        </div>
      ) : imageUrl ? (
        <Image
          src={imageUrl}
          alt={`Rank ${rank} post`}
          priority={rank <= 3}
          fill
          sizes="(max-width: 768px) 92vw, (max-width: 1024px) 32vw, 420px"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
          <PlaceholderArtwork
            rank={rank}
            theme={theme}
          />
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10" />

      {rank === 1 && (
        <div className="absolute bottom-3 left-3 rounded-full border border-white/40 bg-white/25 px-3 py-1.5 text-[9px] font-bold text-white shadow-lg backdrop-blur-xl sm:bottom-4 sm:left-4 sm:text-[10px]">
          ✦ Top spotlight
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              CROWN BADGE                                    */
/* -------------------------------------------------------------------------- */

function CrownBadge({ rank }: { rank: number }) {
  const badgeStyles =
    rank === 1
      ? "border-yellow-200 bg-yellow-400 text-yellow-950"
      : rank === 2
        ? "border-slate-200 bg-slate-200 text-slate-700"
        : "border-orange-200 bg-orange-400 text-orange-950";

  const placeLabel =
    rank === 1
      ? "1st Place"
      : rank === 2
        ? "2nd Place"
        : "3rd Place";

  return (
    <div
      className={[
        "pointer-events-none absolute -right-1 -top-3 z-40",
        "flex items-center gap-1 rounded-full border-2 border-white",
        "rotate-12 px-2 py-1 shadow-xl",
        badgeStyles,
        "sm:-right-4 sm:-top-6 sm:gap-1.5 sm:border-4 sm:px-3 sm:py-2",
      ].join(" ")}
    >
      <span className="text-sm leading-none sm:text-xl">
        👑
      </span>

      <span className="whitespace-nowrap text-[7px] font-black sm:text-[10px]">
        {placeLabel}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            ALL-TIME POST CARD                               */
/* -------------------------------------------------------------------------- */

function RankedPostCard({
  post,
  position,
}: {
  post: RankedPost;
  position: "left" | "center" | "right";
}) {
  const isMain = position === "center";

  return (
    <article
      className={[
        "group relative min-w-0 w-full rounded-[1.7rem] border border-white/80",
        "bg-white/90 p-3 shadow-2xl backdrop-blur-2xl",
        "transition duration-500",
        "sm:rounded-[2.25rem] sm:p-4",

        isMain
          ? [
              "z-20",
              "border-fuchsia-200/80 shadow-fuchsia-500/30",
              "lg:scale-105",
              "lg:hover:-translate-y-3 lg:hover:scale-[1.07]",
            ].join(" ")
          : position === "left"
            ? [
                "z-10",
                "shadow-violet-500/10",
                "lg:-rotate-6 lg:translate-y-12",
                "lg:hover:-translate-y-3 lg:hover:rotate-0",
              ].join(" ")
            : [
                "z-10",
                "shadow-cyan-500/10",
                "lg:rotate-6 lg:translate-y-12",
                "lg:hover:-translate-y-3 lg:hover:rotate-0",
              ].join(" "),
      ].join(" ")}
    >
      <CrownBadge rank={post.rank} />

      {/* Profile Header */}
      <div className="flex items-center justify-between gap-2 px-1 py-2 sm:gap-3 sm:px-2 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div
            className={[
              "shrink-0 rounded-full p-[2px]",
              isMain
                ? "h-9 w-9 bg-gradient-to-br from-fuchsia-400 via-violet-500 to-cyan-400 sm:h-12 sm:w-12"
                : position === "left"
                  ? "h-8 w-8 bg-gradient-to-br from-violet-400 to-fuchsia-500 sm:h-10 sm:w-10"
                  : "h-8 w-8 bg-gradient-to-br from-cyan-400 to-blue-500 sm:h-10 sm:w-10",
            ].join(" ")}
          >
            <div className="flex h-full w-full items-center justify-center rounded-full bg-zinc-100 text-[9px] font-black text-zinc-500 sm:text-xs">
              {post.handle
                .replace("@", "")
                .slice(0, 1)
                .toUpperCase()}
            </div>
          </div>

          <div className="min-w-0">
            <p
              className={[
                "truncate font-bold text-zinc-950",
                isMain
                  ? "text-xs sm:text-base"
                  : "text-[10px] sm:text-sm",
              ].join(" ")}
            >
              {post.handle}
            </p>

            <p className="truncate text-[8px] text-zinc-400 sm:text-xs">
              {post.time} · Worldwide
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <BiddingWarFlare
            isHot={post.rank <= 2}
            boostCount={post.boostCount || 0}
            size="sm"
          />
        </div>
      </div>

      {/* Image */}
      <PostImage
        postId={post.id}
        imageUrl={post.imageUrl}
        contentRating={post.contentRating}
        rank={post.rank}
        theme={post.theme}
      />

      {/* Footer */}
      <div
        className={[
          "px-1 pb-1 sm:px-2",
          isMain ? "pt-4 sm:pt-6" : "pt-3 sm:pt-5",
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Left actions */}
          <div className="flex min-w-0 items-center gap-1">
            {post.socialUrl ? (
              <a
                href={post.socialUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  if (post.id) {
                    trackProfileVisit(post.id);
                  }
                }}
                aria-label={`Visit ${post.handle}'s social profile`}
                title="Visit social profile"
                className="flex h-9 w-9 shrink-0 items-center justify-center text-lg font-black text-cyan-600 transition hover:scale-125 hover:text-cyan-500 sm:text-2xl"
              >
                ↗

                <span className="ml-0.5 text-[10px] font-bold sm:text-xs">
                  {post.profileClickCount ?? 0}
                </span>
              </a>
            ) : (
              <span
                aria-label="No social profile link"
                title="No social profile link"
                className="flex h-9 w-9 shrink-0 items-center justify-center text-lg font-black text-zinc-300 sm:text-2xl"
              >
                ↗
              </span>
            )}

            {post.id && (
              <SharePostButton
                postId={post.id}
                handle={post.handle}
                caption={post.caption}
                size="sm"
              />
            )}
          </div>

          {/* Right actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            {post.id && (
              <BoostBidButton
                postId={post.id}
                handle={post.handle}
                currentBid={post.bid || 0}
                variant="badge"
              />
            )}

            <span
              className={[
                "shrink-0 rounded-full bg-zinc-950 font-bold text-white",
                isMain
                  ? "px-3 py-1.5 text-[9px] sm:px-4 sm:py-2 sm:text-xs"
                  : "px-2.5 py-1.5 text-[9px] sm:px-3 sm:text-xs",
              ].join(" ")}
            >
              #{String(post.rank).padStart(2, "0")} Ranked
            </span>
          </div>
        </div>

        <p
          className={[
            "line-clamp-2 text-zinc-600",
            isMain
              ? "mt-3 text-xs leading-5 sm:mt-4 sm:text-sm sm:leading-6"
              : "mt-3 text-[10px] leading-4 sm:text-sm sm:leading-5",
          ].join(" ")}
        >
          {post.caption}
        </p>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*                          TODAY RANKINGS SWIPER                              */
/* -------------------------------------------------------------------------- */

function TodayRankingsSwiper({
  posts,
}: {
  posts: RankedPost[];
}) {
  if (!posts.length) {
    return null;
  }

  return (
    <section className="relative mt-8 w-full overflow-hidden px-3 py-10 sm:mt-12 sm:px-5 sm:py-14">
      <div className="mx-auto mb-5 flex w-full max-w-[1200px] items-end justify-between gap-4 sm:mb-6">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-500 sm:text-xs">
            Updated daily
          </p>

          <h2 className="mt-1 text-2xl font-black tracking-tight text-zinc-950 sm:text-3xl">
            Today&apos;s Top 10
          </h2>

          <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
            Discover today&apos;s highest-ranked posts.
          </p>
        </div>

        <span className="hidden shrink-0 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-500 sm:block">
          Auto-scrolling
        </span>
      </div>

      <div className="mx-auto w-full max-w-[1200px]">
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={12}
          slidesPerView={1.08}
          loop={posts.length > 3}
          speed={700}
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
            480: {
              slidesPerView: 1.25,
              spaceBetween: 14,
            },
            640: {
              slidesPerView: 2.1,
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
          className="today-rankings-swiper !overflow-visible !pb-12"
        >
          {posts.slice(0, 10).map((post, index) => (
            <SwiperSlide
              key={post.id || `today-ranking-${index}`}
            >
              <article className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                {/* Image */}
                <div className="relative aspect-[4/4.7] overflow-hidden bg-zinc-100">
                  <PostImage
                    postId={post.id}
                    imageUrl={post.imageUrl}
                    contentRating={post.contentRating}
                    rank={index + 1}
                    theme={post.theme}
                  />

                  {/* Ranking Number */}
                  <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black text-sm font-black text-white shadow-lg">
                    #{index + 1}
                  </div>

                  {/* Today Badge */}
                  <div className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-black shadow-sm backdrop-blur">
                    Today
                  </div>
                </div>

                {/* Content */}
                <div className="p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-bold text-zinc-950">
                      {post.handle}
                    </p>

                    {typeof post.bid === "number" &&
                      post.bid > 0 && (
                        <span className="shrink-0 text-xs font-bold text-orange-500">
                          ${post.bid.toFixed(2)}
                        </span>
                      )}
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-500">
                    {post.caption ||
                      "Today's trending post"}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    <span className="shrink-0">
                      #{String(index + 1).padStart(2, "0")} Today
                    </span>

                    {post.id && (
                      <div className="flex shrink-0 items-center gap-1">
                        <SharePostButton
                          postId={post.id}
                          handle={post.handle}
                          caption={post.caption}
                          size="sm"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                              MAIN SHOWCASE                                  */
/* -------------------------------------------------------------------------- */

export default function RankingShowcase() {
  const [livePosts, setLivePosts] =
    useState<RankedPost[]>(rankedPosts);

  const [todayPosts, setTodayPosts] =
    useState<RankedPost[]>([]);

  useEffect(() => {
    let active = true;

    fetch("/api/posts/discover", {
      cache: "no-store",
    })
      .then(async (response) =>
        response.ok ? response.json() : null,
      )
      .then(
        (
          data: {
            rankings?: ApiPost[];
            todayRankings?: ApiPost[];
          } | null,
        ) => {
          if (!active || !data) {
            return;
          }

          const mapPost = (
            post: ApiPost,
            index: number,
            time: string,
          ): RankedPost => ({
            rank: index + 1,
            id: post.id,
            handle: `@${post.handle.replace(/^@/, "")}`,
            socialUrl: post.socialUrl ?? undefined,
            profileClickCount:
              post.profileClickCount ?? 0,
            time,
            caption: post.caption,
            imageUrl: post.imageUrl ?? undefined,
            contentRating:
              post.contentRating ?? "general",
            bid: post.bid ?? 0,
            boostCount: post.boostCount ?? 0,
            theme: (
              ["sunset", "violet", "ocean"] as const
            )[index % 3],
          });

          /* All-time top 3 */
          if (
            data.rankings &&
            data.rankings.length > 0
          ) {
            setLivePosts(
              data.rankings
                .slice(0, 3)
                .map((post, index) =>
                  mapPost(
                    post,
                    index,
                    "All Time",
                  ),
                ),
            );
          }

          /* Today's top 10 */
          if (
            data.todayRankings &&
            data.todayRankings.length > 0
          ) {
            setTodayPosts(
              data.todayRankings
                .slice(0, 10)
                .map((post, index) =>
                  mapPost(
                    post,
                    index,
                    "Today",
                  ),
                ),
            );
          }
        },
      )
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const visiblePosts = livePosts.slice(0, 3);

  if (
    visiblePosts.length === 0 &&
    todayPosts.length === 0
  ) {
    return null;
  }

  return (
    <>
      {/* ================================================================== */}
      {/*                        ALL-TIME TOP 3                              */}
      {/* ================================================================== */}

      {visiblePosts.length > 0 && (
        <section
          aria-label="All-Time Top Ranked Creators Billboard"
          className="
            relative w-full
            overflow-hidden
            py-6
            sm:py-10
            lg:overflow-visible
            lg:py-14
          "
        >
          <h2 className="sr-only">
            All-Time Top Ranked Creators Billboard
          </h2>

          {/* Background Atmosphere */}
          <div
            className="
              pointer-events-none absolute
              left-1/2 top-1/2
              h-[280px] w-[280px]
              -translate-x-1/2 -translate-y-1/2
              rounded-full
              bg-fuchsia-200/30
              blur-3xl
              sm:h-[450px]
              sm:w-[450px]
              lg:h-[600px]
              lg:w-[600px]
            "
          />

          {/* Soft Spotlight Behind Rank 1 */}
          <div
            className="
              pointer-events-none absolute
              left-1/2
              top-[30%]
              h-[180px]
              w-[180px]
              -translate-x-1/2
              -translate-y-1/2
              rounded-full
              bg-amber-200/20
              blur-3xl
              sm:top-[38%]
              sm:h-[300px]
              sm:w-[300px]
              lg:top-[42%]
              lg:h-[420px]
              lg:w-[420px]
            "
          />

          <div
            className="
              relative mx-auto
              flex w-full max-w-[1250px]

              flex-col
              items-center
              gap-6
              px-4

              lg:flex-row
              lg:items-end
              lg:justify-center
              lg:gap-5
              lg:px-4

              xl:gap-8
            "
          >
            {/* ============================================================ */}
            {/* RANK #2                                                     */}
            {/* ============================================================ */}

            {visiblePosts[1] && (
              <div
                className="
                  order-2
                  w-full
                  max-w-[360px]

                  lg:order-none
                  lg:w-[27%]
                  lg:max-w-none
                "
              >
                <RankedPostCard
                  post={visiblePosts[1]}
                  position="left"
                />
              </div>
            )}

            {/* ============================================================ */}
            {/* RANK #1                                                     */}
            {/* ============================================================ */}

            {visiblePosts[0] && (
              <div
                className="
                  order-1
                  w-full
                  max-w-[430px]

                  lg:order-none
                  lg:w-[46%]
                  lg:max-w-none
                "
              >
                <RankedPostCard
                  post={visiblePosts[0]}
                  position="center"
                />
              </div>
            )}

            {/* ============================================================ */}
            {/* RANK #3                                                     */}
            {/* ============================================================ */}

            {visiblePosts[2] && (
              <div
                className="
                  order-3
                  w-full
                  max-w-[360px]

                  lg:order-none
                  lg:w-[27%]
                  lg:max-w-none
                "
              >
                <RankedPostCard
                  post={visiblePosts[2]}
                  position="right"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================================================================== */}
      {/*                        TODAY TOP 10                                */}
      {/* ================================================================== */}

      <TodayRankingsSwiper posts={todayPosts} />
    </>
  );
}