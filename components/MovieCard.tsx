"use client";

import React from "react";
import { MovieItem } from "@/types/movie";

interface MovieCardProps {
  movie: MovieItem;
  onSelect?: (movie: MovieItem) => void;
}

export default function MovieCard({ movie, onSelect }: MovieCardProps) {
  return (
    <article
      onClick={() => onSelect?.(movie)}
      className="group relative flex flex-col justify-between rounded-[2rem] border-2 border-zinc-800 bg-white p-5 sm:p-6 shadow-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-xl cursor-pointer select-none touch-manipulation"
    >
      {/* 顶部单张宽幅圆角海报视窗 */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.35rem] border-2 border-zinc-800 bg-zinc-100">
        <img
          src={movie.posterUrl}
          alt={`${movie.title} 海报`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {/* 左下角：海报标识 */}
        <span className="absolute bottom-3 left-3 rounded-lg bg-black/75 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
          海报
        </span>
        {/* 右下角：评分徽章 */}
        <span className="absolute bottom-3 right-3 rounded-lg bg-amber-400/95 px-2.5 py-0.5 text-xs font-bold text-zinc-900 shadow-sm">
          ★ {movie.rating.toFixed(1)}
        </span>
      </div>

      {/* 下方信息展示区 */}
      <div className="mt-6 flex flex-1 flex-col justify-between">
        <div>
          {/* 标题与年份 */}
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 line-clamp-1">{movie.title}</h2>
            <span className="shrink-0 font-mono text-sm font-semibold text-zinc-500">{movie.year}</span>
          </div>

          {/* 原片名 & 导演 */}
          <p className="mt-1 text-xs sm:text-sm text-zinc-500">
            {movie.originalTitle ? `${movie.originalTitle} · ` : ""}
            导演：{movie.director}
          </p>

          {/* 类型标签 */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {movie.genres.map((genre) => (
              <span
                key={genre}
                className="rounded-full border border-zinc-300 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700"
              >
                {genre}
              </span>
            ))}
          </div>

          {/* 简介 / 观影笔记正文 */}
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 line-clamp-4">{movie.synopsis}</p>
        </div>

        {/* 底部元信息与操作提示 */}
        <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-400">
          <span>{movie.watchedDate ? `观影于 ${movie.watchedDate}` : "收录片单"}</span>
          <span className="font-medium text-zinc-800 group-hover:translate-x-1 transition-transform">查看详情 →</span>
        </div>
      </div>
    </article>
  );
}
