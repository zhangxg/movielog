export interface MovieItem {
  id: string;
  title: string;
  originalTitle?: string;
  year: number;
  director: string;
  rating: number;
  genres: string[];
  posterUrl: string; // 顶部单张海报/主视觉图
  synopsis: string; // 剧情简介或背景笔记
  watchedDate?: string; // 观影日期
}
