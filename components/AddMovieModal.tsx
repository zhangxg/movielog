"use client";

import React, { useState, useEffect } from "react";
import { MovieItem } from "@/types/movie";

interface AddMovieModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (newMovie: MovieItem) => void;
  availableGenres?: string[];
}

const DEFAULT_POSTER = "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80";

const PRESET_GENRES = [
  "剧情",
  "科幻",
  "冒险",
  "家庭",
  "动画",
  "奇幻",
  "悬疑",
  "喜剧",
  "动作",
  "爱情",
  "传记",
  "历史",
  "纪录片",
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AddMovieModal({ isOpen, onClose, onAdd, availableGenres = [] }: AddMovieModalProps) {
  const [title, setTitle] = useState("");
  const [originalTitle, setOriginalTitle] = useState("");
  const [year, setYear] = useState<string>("2026");
  const [director, setDirector] = useState("");
  const [rating, setRating] = useState<string>("8.5");
  const [selectedGenres, setSelectedGenres] = useState<string[]>(["剧情"]);
  const [customGenreInput, setCustomGenreInput] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [watchedDate, setWatchedDate] = useState("");

  // 弹窗打开时在客户端填入当前年份与日期，避免渲染期直接调用 new Date()
  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      setYear(String(now.getFullYear()));
      setWatchedDate(getTodayDateString());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // 合并预设标签与当前片单中已有的标签
  const allTagOptions = Array.from(new Set([...PRESET_GENRES, ...availableGenres, ...selectedGenres])).filter(
    (g) => g !== "全部",
  );

  // 切换选中/取消某个标签
  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) => (prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]));
  };

  // 添加自定义新标签
  const handleAddCustomGenre = () => {
    const trimmed = customGenreInput.trim();
    if (!trimmed) return;
    if (!selectedGenres.includes(trimmed)) {
      setSelectedGenres((prev) => [...prev, trimmed]);
    }
    setCustomGenreInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !director.trim()) return;

    const currentYear = new Date().getFullYear();
    const newMovie: MovieItem = {
      id: `${currentYear}-${Math.random().toString(36).slice(2, 9)}`,
      title: title.trim(),
      originalTitle: originalTitle.trim() || undefined,
      year: Number(year) || currentYear,
      director: director.trim(),
      rating: Math.min(10, Math.max(0, Number(rating) || 0)),
      genres: selectedGenres.length > 0 ? selectedGenres : ["未分类"],
      posterUrl: posterUrl.trim() || DEFAULT_POSTER,
      synopsis: synopsis.trim() || "暂无简介或观影笔记。",
      watchedDate: watchedDate || undefined,
    };

    onAdd(newMovie);

    // 重置表单并关闭
    setTitle("");
    setOriginalTitle("");
    setDirector("");
    setSelectedGenres(["剧情"]);
    setCustomGenreInput("");
    setPosterUrl("");
    setSynopsis("");
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/50 p-4 backdrop-blur-sm overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-xl rounded-[2rem] border-2 border-zinc-900 bg-white p-5 sm:p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-zinc-900">收录新电影</h2>
            <p className="text-xs text-zinc-500 mt-0.5">支持同时点选多个类型标签，自动保存至本地片单</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-semibold text-zinc-600 hover:bg-zinc-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* 片名 & 原名 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                电影名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：飞屋环游记"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">外文原名（选填）</label>
              <input
                type="text"
                value={originalTitle}
                onChange={(e) => setOriginalTitle(e.target.value)}
                placeholder="例如：Up"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          {/* 导演 & 年份 & 评分 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">
                导演 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                placeholder="彼特·道格特"
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">上映年份</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min={1888}
                max={2035}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">个人评分 (0-10)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-zinc-900"
              />
            </div>
          </div>

          {/* 类型标签多选区 */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-zinc-700">
                电影类型（可多选，已选 {selectedGenres.length} 项）
              </label>
              {selectedGenres.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedGenres([])}
                  className="text-xs text-zinc-400 hover:text-zinc-700"
                >
                  清空已选
                </button>
              )}
            </div>

            {/* 可点选标签网格 */}
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50/60 p-3">
              {allTagOptions.map((genre) => {
                const checked = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      checked
                        ? "bg-zinc-900 text-white shadow-sm"
                        : "bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400"
                    }`}
                  >
                    {checked ? `✓ ${genre}` : genre}
                  </button>
                );
              })}
            </div>

            {/* 追加自定义标签 */}
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={customGenreInput}
                onChange={(e) => setCustomGenreInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomGenre();
                  }
                }}
                placeholder="输入自定义标签后点添加（如：公路片）"
                className="flex-1 rounded-xl border border-zinc-300 px-3 py-1.5 text-xs outline-none focus:border-zinc-900"
              />
              <button
                type="button"
                onClick={handleAddCustomGenre}
                className="rounded-xl border border-zinc-300 bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-200"
              >
                + 添加标签
              </button>
            </div>
          </div>

          {/* 观影日期 & 海报链接 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-zinc-700 mb-1">观影日期</label>
              <input
                type="date"
                value={watchedDate}
                onChange={(e) => setWatchedDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-zinc-700 mb-1">海报图片 URL（留空使用默认封面）</label>
              <div className="flex items-center gap-2.5">
                <input
                  type="url"
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900"
                />
                <img
                  src={posterUrl.trim() || DEFAULT_POSTER}
                  alt="海报预览"
                  className="h-9 w-14 shrink-0 rounded-lg border border-zinc-300 object-cover"
                />
              </div>
            </div>
          </div>

          {/* 剧情简介 / 观影笔记 */}
          <div>
            <label className="block text-xs font-bold text-zinc-700 mb-1">剧情简介 / 观影笔记</label>
            <textarea
              rows={3}
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              placeholder="记录这部电影的核心故事、历史背景或你的观后感..."
              className="w-full rounded-xl border border-zinc-300 px-3.5 py-2 text-sm outline-none focus:border-zinc-900 resize-none"
            />
          </div>

          {/* 底部提交按钮 */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
            >
              取消
            </button>
            <button
              type="submit"
              className="rounded-full bg-zinc-900 px-6 py-2 text-sm font-semibold text-white hover:bg-zinc-700 transition"
            >
              确认收录
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
