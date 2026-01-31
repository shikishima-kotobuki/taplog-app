import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Log,
  Category,
  TapPattern,
  getLogs,
  getCategories,
  getTapPatterns,
  initializeDefaultData,
} from "./storage";

interface AppContextType {
  logs: Log[];
  categories: Category[];
  tapPatterns: TapPattern[];
  currentAmount: number;
  currentPatternId: string | null;
  setCurrentAmount: (amount: number) => void;
  setCurrentPatternId: (patternId: string | null) => void;
  addTapPattern: (pattern: TapPattern) => Promise<void>;
  updateTapPattern: (pattern: TapPattern) => Promise<void>;
  removeTapPattern: (patternId: string) => Promise<void>;
  refreshData: () => Promise<void>;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [logs, setLogs] = useState<Log[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tapPatterns, setTapPatterns] = useState<TapPattern[]>([]);
  const [currentAmount, setCurrentAmount] = useState(0);
  const [currentPatternId, setCurrentPatternId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Use the same key as storage.ts: "taplog_tap_patterns"
  // (Importing STORAGE_KEYS from storage.ts may fail if it's not exported; use literal to be safe)
  const TAP_PATTERNS_KEY = "taplog_tap_patterns";
  const CURRENT_PATTERN_KEY = "taplog_current_pattern_id";

  // Initialize data on app start
  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initializeDefaultData();
        const patternsData = await getTapPatterns();
        const [logsData, categoriesData] = await Promise.all([
          getLogs(),
          getCategories(),
          
        ]);

        setLogs(logsData);
        setCategories(categoriesData);
        setTapPatterns(patternsData);

        // restore saved current pattern id if any
        try {
          const saved = await AsyncStorage.getItem(CURRENT_PATTERN_KEY);
          if (saved && patternsData.find((p) => p.id === saved)) {
            setCurrentPatternId(saved);
          } else if (patternsData.length > 0) {
            setCurrentPatternId(patternsData[0].id);
          }
        } catch (err) {
          console.error("Error restoring current pattern id:", err);
        }
      } catch (error) {
        console.error("Error initializing app:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  const refreshData = async () => {
    try {
      const [logsData, categoriesData, patternsData] =
        await Promise.all([
          getLogs(),
          getCategories(),
          getTapPatterns(),
          
        ]);

      setLogs(logsData);
      setCategories(categoriesData);
      setTapPatterns(patternsData);

      // Set default pattern if not set
      if (!currentPatternId && patternsData.length > 0) {
        setCurrentPatternId(patternsData[0].id);
      }
    } catch (error) {
      console.error("Error refreshing data:", error);
    }
  };

  const persistTapPatterns = async (patterns: TapPattern[]) => {
    try {
      await AsyncStorage.setItem(TAP_PATTERNS_KEY, JSON.stringify(patterns));
    } catch (error) {
      console.error("Error persisting tap patterns:", error);
      throw error;
    }
  };

  const handleSetCurrentPatternId = (patternId: string | null) => {
    setCurrentPatternId(patternId);
    (async () => {
      try {
        if (patternId) {
          await AsyncStorage.setItem(CURRENT_PATTERN_KEY, patternId);
        } else {
          await AsyncStorage.removeItem(CURRENT_PATTERN_KEY);
        }
      } catch (error) {
        console.error("Error persisting current pattern id:", error);
      }
    })();
  };

  const addTapPattern = async (pattern: TapPattern) => {
    setTapPatterns((prev) => {
      const next = [...prev, pattern];
      (async () => {
        try {
          await persistTapPatterns(next);
        } catch (e) {
          console.error(e);
          await refreshData();
        }
      })();
      return next;
    });
  };

  const updateTapPattern = async (pattern: TapPattern) => {
    setTapPatterns((prev) => {
      const next = prev.map((p) => (p.id === pattern.id ? pattern : p));
      (async () => {
        try {
          await persistTapPatterns(next);
        } catch (e) {
          console.error(e);
          await refreshData();
        }
        // adjust currentPatternId if it no longer exists
        if (currentPatternId && !next.find((p) => p.id === currentPatternId)) {
          handleSetCurrentPatternId(next.length > 0 ? next[0].id : null);
        }
      })();
      return next;
    });
  };

  const removeTapPattern = async (patternId: string) => {
    setTapPatterns((prev) => {
      const next = prev.filter((p) => p.id !== patternId);
      (async () => {
        try {
          await persistTapPatterns(next);
        } catch (e) {
          console.error(e);
          await refreshData();
        }
        // adjust currentPatternId if it no longer exists
        if (currentPatternId && !next.find((p) => p.id === currentPatternId)) {
          handleSetCurrentPatternId(next.length > 0 ? next[0].id : null);
        }
      })();
      return next;
    });
  };


  const valueObj = {
    logs,
    categories,
    tapPatterns,
    currentAmount,
    currentPatternId,
    setCurrentAmount,
    setCurrentPatternId: handleSetCurrentPatternId,
    // expose CRUD helpers alongside existing API; cast below to keep AppContextType unchanged
    addTapPattern,
    updateTapPattern,
    removeTapPattern,
    refreshData,
    isLoading,
  };

  const value = valueObj;

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
}
