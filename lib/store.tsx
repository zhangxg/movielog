"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProgress, CollectedWord } from "@/types/user";

interface UserContextType {
  progress: UserProgress;
  collectedWords: CollectedWord[];
  addScore: (points: 1 | 2 | 5, wordInfo?: { word: string; pinyin: string; isIdiom: boolean }) => void;
  showPinyin: boolean;
  togglePinyin: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>({
    totalScore: 0,
    todayScore: 0,
    lastStudyDate: new Date().toISOString().split("T")[0],
  });

  const [collectedWords, setCollectedWords] = useState<CollectedWord[]>([]);
  const [showPinyin, setShowPinyin] = useState<boolean>(true);

  // 初始化加载本地持久化数据
  useEffect(() => {
    const savedProgress = localStorage.getItem("youlehome_progress");
    const savedWords = localStorage.getItem("youlehome_words");
    if (savedProgress) setProgress(JSON.parse(savedProgress));
    if (savedWords) setCollectedWords(JSON.parse(savedWords));
  }, []);

  // 增加积分逻辑
  const addScore = (points: 1 | 2 | 5, wordInfo?: { word: string; pinyin: string; isIdiom: boolean }) => {
    const today = new Date().toISOString().split("T")[0];
    const isNewDay = progress.lastStudyDate !== today;

    const newProgress: UserProgress = {
      totalScore: progress.totalScore + points,
      todayScore: isNewDay ? points : progress.todayScore + points,
      lastStudyDate: today,
    };

    setProgress(newProgress);
    localStorage.setItem("youlehome_progress", JSON.stringify(newProgress));

    // 如果包含词条（+2分或+5分），同步加入生词本
    if (wordInfo) {
      const newWord: CollectedWord = {
        id: `word_${Date.now()}`,
        word: wordInfo.word,
        pinyin: wordInfo.pinyin,
        scoreEarned: points,
        isIdiom: wordInfo.isIdiom,
        addedAt: new Date().toISOString(),
      };
      const updatedWords = [newWord, ...collectedWords];
      setCollectedWords(updatedWords);
      localStorage.setItem("youlehome_words", JSON.stringify(updatedWords));
    }
  };

  const togglePinyin = () => setShowPinyin((prev) => !prev);

  return (
    <UserContext.Provider value={{ progress, collectedWords, addScore, showPinyin, togglePinyin }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser 必须在 UserProvider 内使用");
  }
  return context;
}
