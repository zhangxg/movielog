"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import MovieCard from "@/components/MovieCard";
import AddMovieModal from "@/components/AddMovieModal";
import { MOCK_MOVIES } from "@/data/mockMovies";
import { MovieItem } from "@/types/movie";

const STORAGE_KEY = "cinema_archive_movies_v1";

export default function MovieShowcasePage() {
  const [movies, setMovies] = useState<MovieItem[]>(MOCK_MOVIES);
  const [isLoaded, setIsLoaded] = useState(false);

  // 多选标签状态
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [matchMode, setMatchMode] = useState<"AND" | "OR">("AND");

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeMovie, setActiveMovie] = useState<MovieItem | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // 控制顶部标题与多选标签区是否展开
  const [isHeaderExpanded, setIsHeaderExpanded] = useState(true);
  const isExpandedRef = useRef(true);
  const lastScrollByTarget = useRef<WeakMap<EventTarget, number>>(new WeakMap());
  const scrollRafId = useRef<number | null>(null);

  // 仅在状态真正变化时更新 React State，避免滑动期间高频重绘
  const updateExpanded = useCallback((nextExpanded: boolean) => {
    if (isExpandedRef.current !== nextExpanded) {
      isExpandedRef.current = nextExpanded;
      setIsHeaderExpanded(nextExpanded);
    }
  }, []);

  useEffect(() => {
    const getScrollTop = (target: EventTarget): number => {
      if (target === document || target === window) {
        return (
          window.scrollY ||
          document.scrollingElement?.scrollTop ||
          document.documentElement.scrollTop ||
          document.body.scrollTop ||
          0
        );
      }
      return (target as HTMLElement).scrollTop ?? 0;
    };

    const handleScroll = (e: Event) => {
      const target = e.target;
      if (!target) return;

      if (scrollRafId.current !== null) return;

      scrollRafId.current = window.requestAnimationFrame(() => {
        scrollRafId.current = null;
        const currentScrollTop = getScrollTop(target);
        const prevScrollTop = lastScrollByTarget.current.get(target) ?? currentScrollTop;
        lastScrollByTarget.current.set(target, currentScrollTop);

        if (currentScrollTop <= 16) {
          updateExpanded(true);
          return;
        }

        const delta = currentScrollTop - prevScrollTop;
        if (delta > 12) {
          updateExpanded(false);
        } else if (delta < -12) {
          updateExpanded(true);
        }
      });
    };

    document.addEventListener("scroll", handleScroll, {
      passive: true,
      capture: true,
    });

    return () => {
      document.removeEventListener("scroll", handleScroll, { capture: true });
      if (scrollRafId.current !== null) {
        window.cancelAnimationFrame(scrollRafId.current);
      }
    };
  }, [updateExpanded]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMovies(parsed);
        }
      }
    } catch (e) {
      console.error("读取本地片单失败:", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
    } catch (e) {
      console.error("保存本地片单失败:", e);
    }
  }, [movies, isLoaded]);

  const handleAddMovie = (newMovie: MovieItem) => {
    setMovies((prev) => [newMovie, ...prev]);
    setSelectedGenres([]);
  };

  const handleDeleteMovie = (id: string) => {
    setMovies((prev) => prev.filter((m) => m.id !== id));
    setActiveMovie(null);
  };

  const toggleFilterGenre = (genre: string) => {
    setSelectedGenres((prev) => (prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]));
  };

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    movies.forEach((m) => m.genres.forEach((g) => set.add(g)));
    return Array.from(set);
  }, [movies]);

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchGenre =
        selectedGenres.length === 0
          ? true
          : matchMode === "AND"
            ? selectedGenres.every((g) => movie.genres.includes(g))
            : selectedGenres.some((g) => movie.genres.includes(g));

      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        movie.title.toLowerCase().includes(q) ||
        movie.director.toLowerCase().includes(q) ||
        (movie.originalTitle && movie.originalTitle.toLowerCase().includes(q));

      return matchGenre && matchQuery;
    });
  }, [movies, selectedGenres, matchMode, searchQuery]);

  return (
    <main className="min-h-screen overflow-x-hidden bg-stone-50 text-zinc-900">
      {/* 顶部吸顶导航 */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-stone-50/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* 1. 标题区（下滑自动收起） */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
              isHeaderExpanded
                ? "grid-rows-[1fr] opacity-100 pt-4"
                : "grid-rows-[0fr] opacity-0 pt-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-zinc-900">光影志 · 电影典藏馆</h1>
              <p className="text-xs text-zinc-500 mt-0.5">
                共收录 {movies.length} 部电影 · 当前显示 {filteredMovies.length} 部
              </p>
            </div>
          </div>

          {/* 2. 核心操作行（搜索 + 展开筛选 + 添加电影）：始终保留单行紧凑高度 */}
          <div className="relative z-10 flex items-center gap-2 sm:gap-3 py-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索片名、原名或导演..."
              className="flex-1 min-w-0 rounded-full border border-zinc-300 bg-white px-4 py-1.5 sm:py-2 text-sm outline-none transition-colors focus:border-zinc-900"
            />

            {/* 收起时显示“筛选”展开按钮 */}
            {!isHeaderExpanded && (
              <button
                type="button"
                onClick={() => updateExpanded(true)}
                className="shrink-0 touch-manipulation rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-sm hover:bg-zinc-100 active:scale-95"
              >
                筛选{selectedGenres.length > 0 ? `(${selectedGenres.length})` : ""} ▾
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="shrink-0 touch-manipulation min-h-[38px] rounded-full border-2 border-zinc-900 bg-zinc-900 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors hover:bg-zinc-700 active:scale-95"
            >
              + 添加电影
            </button>
          </div>

          {/* 3. 多选标签栏（下滑自动收起） */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
              isHeaderExpanded
                ? "grid-rows-[1fr] opacity-100 pb-3.5"
                : "grid-rows-[0fr] opacity-0 pb-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedGenres([])}
                  className={`shrink-0 touch-manipulation rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-semibold transition-colors ${
                    selectedGenres.length === 0
                      ? "bg-zinc-900 text-white"
                      : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  全部
                </button>

                {allGenres.map((genre) => {
                  const isActive = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleFilterGenre(genre)}
                      className={`shrink-0 touch-manipulation rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-zinc-900 text-white shadow-sm"
                          : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400"
                      }`}
                    >
                      {isActive ? `✓ ${genre}` : genre}
                    </button>
                  );
                })}

                {selectedGenres.length > 1 && (
                  <div className="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMatchMode((prev) => (prev === "AND" ? "OR" : "AND"))}
                      className="touch-manipulation rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      {matchMode === "AND" ? "同时满足所选" : "满足任一所选"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedGenres([])}
                      className="touch-manipulation text-xs font-medium text-zinc-500 underline hover:text-zinc-900"
                    >
                      重置
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 卡片网格主体 */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10">
        {filteredMovies.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-zinc-300 py-20 text-center text-zinc-500">
            <p>
              没有找到同时符合 <span className="font-bold text-zinc-800">{selectedGenres.join(" + ")}</span> 的电影
            </p>
            <div className="mt-4 flex justify-center gap-3">
              {selectedGenres.length > 1 && matchMode === "AND" && (
                <button
                  type="button"
                  onClick={() => setMatchMode("OR")}
                  className="touch-manipulation rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
                >
                  改为“满足任一所选”
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedGenres([]);
                  setSearchQuery("");
                }}
                className="touch-manipulation rounded-full bg-zinc-900 px-5 py-2 text-xs font-semibold text-white"
              >
                清空筛选条件
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} onSelect={(item) => setActiveMovie(item)} />
            ))}
          </div>
        )}
      </section>

      {/* 添加电影弹窗 */}
      <AddMovieModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAddMovie}
        availableGenres={allGenres}
      />

      {/* 电影详情弹窗 */}
      {activeMovie && (
        <div
          onClick={() => setActiveMovie(null)}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/50 p-4 backdrop-blur-sm overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-auto w-full max-w-2xl rounded-[2rem] border-2 border-zinc-900 bg-white p-5 sm:p-8 shadow-2xl"
          >
            <div className="overflow-hidden rounded-2xl border-2 border-zinc-800">
              <img
                src={activeMovie.posterUrl}
                alt={activeMovie.title}
                decoding="async"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl sm:text-2xl font-bold">{activeMovie.title}</h3>
                <span className="shrink-0 rounded-xl bg-amber-300 px-3 py-1 text-sm font-bold">
                  评分 {activeMovie.rating}
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-500">
                {activeMovie.originalTitle ? `${activeMovie.originalTitle} · ` : ""}
                {activeMovie.year} · 导演：{activeMovie.director}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeMovie.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-zinc-300 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700"
                  >
                    {g}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-sm leading-7 text-zinc-700">{activeMovie.synopsis}</p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
              <button
                type="button"
                onClick={() => handleDeleteMovie(activeMovie.id)}
                className="touch-manipulation rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                删除此条记录
              </button>
              <button
                type="button"
                onClick={() => setActiveMovie(null)}
                className="touch-manipulation rounded-full bg-zinc-900 px-6 py-2 text-sm font-semibold text-white hover:bg-zinc-700"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
