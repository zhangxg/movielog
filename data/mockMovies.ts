import { MovieItem } from "@/types/movie";

export const MOCK_MOVIES: MovieItem[] = [
  {
    id: "1",
    title: "星际穿越",
    originalTitle: "Interstellar",
    year: 2014,
    director: "克里斯托弗·诺兰",
    rating: 9.4,
    genres: ["科幻", "冒险", "家庭"],
    posterUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=80",
    // stillUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=800&q=80",
    synopsis:
      "近未来地球农作物大面积枯萎，前宇航员库珀穿过土星附近的虫洞寻找人类新家园。片中关于广义相对论时间膨胀、五维超正方体与父女羁绊的叙事极具震撼力。",
    watchedDate: "2026-10-18",
  },
  {
    id: "2",
    title: "布达佩斯大饭店",
    originalTitle: "The Grand Budapest Hotel",
    year: 2014,
    director: "韦斯·安德森",
    rating: 8.9,
    genres: ["剧情", "喜剧", "悬疑"],
    posterUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
    // stillUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    synopsis:
      "以套层叙事与极致对称构图描绘了两次世界大战之间欧洲某虚构山国的传奇礼宾员古斯塔夫先生与门童零的故事，色调明快却暗含旧时代逝去的淡淡哀愁。",
    watchedDate: "2026-11-02",
  },
  {
    id: "3",
    title: "千与千寻",
    originalTitle: "千と千尋の神隠し",
    year: 2001,
    director: "宫崎骏",
    rating: 9.4,
    genres: ["动画", "奇幻", "成长"],
    posterUrl: "https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=800&q=80",
    // stillUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    synopsis:
      "十岁少女荻野千寻误入神灵异世界，在汤屋中通过劳动与勇气找回真名并救出父母。片中海原电车与无脸男的意象已成为东亚动画史上的经典符号。",
    watchedDate: "2026-11-15",
  },
];
