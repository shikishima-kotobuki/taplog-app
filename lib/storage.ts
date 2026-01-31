import AsyncStorage from "@react-native-async-storage/async-storage";

export const STORAGE_KEYS = {
  LOGS: "taplog_logs",
  CATEGORIES: "taplog_categories",
  TAP_PATTERNS: "taplog_tap_patterns",
} as const;

export interface Log {
  id: string;
  createdAt: string; // ISO 8601 format
  amount: number; // in ¥
  paymentMethod: string;
  categoryId?: string;
  memoText?: string;
  voiceMemo?: string;
  images?: string[];
  location?: string;
}

export interface Category {
  id: string;
  name: string;
  color: string; // hex color
  order: number;
}

export interface TapPattern {
  id: string;
  name: string;
  inputItems: string[]; // ordered list of items: "category", "voiceMemo", "image", "location"
  completionMode: "saveOnly" | "detailInput";
  order: number;
}

export async function getLogs(): Promise<Log[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.LOGS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading logs:", error);
    return [];
  }
}

export async function addLog(log: Omit<Log, "id">): Promise<Log> {
  try {
    const logs = await getLogs();
    const newLog: Log = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    logs.push(newLog);
    await AsyncStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    return newLog;
  } catch (error) {
    console.error("Error adding log:", error);
    throw error;
  }
}

export async function deleteLog(logId: string): Promise<void> {
  try {
    const logs = await getLogs();
    const filtered = logs.filter((log) => log.id !== logId);
    await AsyncStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting log:", error);
    throw error;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading categories:", error);
    return [];
  }
}

export async function addCategory(
  category: Omit<Category, "id" | "order">
): Promise<Category> {
  try {
    const categories = await getCategories();
    const newCategory: Category = {
      ...category,
      id: `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      order: categories.length,
    };
    categories.push(newCategory);
    await AsyncStorage.setItem(
      STORAGE_KEYS.CATEGORIES,
      JSON.stringify(categories)
    );
    return newCategory;
  } catch (error) {
    console.error("Error adding category:", error);
    throw error;
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  try {
    const categories = await getCategories();
    const filtered = categories.filter((cat) => cat.id !== categoryId);
    await AsyncStorage.setItem(
      STORAGE_KEYS.CATEGORIES,
      JSON.stringify(filtered)
    );
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
}

export async function reorderCategories(
  categories: Category[]
): Promise<void> {
  try {
    const reordered = categories.map((cat, index) => ({
      ...cat,
      order: index,
    }));
    await AsyncStorage.setItem(
      STORAGE_KEYS.CATEGORIES,
      JSON.stringify(reordered)
    );
  } catch (error) {
    console.error("Error reordering categories:", error);
    throw error;
  }
}

export async function getTapPatterns(): Promise<TapPattern[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TAP_PATTERNS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error loading tap patterns:", error);
    return [];
  }
}

export async function addTapPattern(
  pattern: Omit<TapPattern, "id" | "order">
): Promise<TapPattern> {
  try {
    const patterns = await getTapPatterns();
    const newPattern: TapPattern = {
      ...pattern,
      id: `pattern_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      order: patterns.length,
    };
    patterns.push(newPattern);
    await AsyncStorage.setItem(
      STORAGE_KEYS.TAP_PATTERNS,
      JSON.stringify(patterns)
    );
    return newPattern;
  } catch (error) {
    console.error("Error adding tap pattern:", error);
    throw error;
  }
}

export async function updateTapPattern(
  patternId: string,
  updates: Partial<Omit<TapPattern, "id" | "order">>
): Promise<TapPattern> {
  try {
    const patterns = await getTapPatterns();
    const index = patterns.findIndex((p) => p.id === patternId);
    if (index === -1) throw new Error("Pattern not found");

    patterns[index] = { ...patterns[index], ...updates };
    await AsyncStorage.setItem(
      STORAGE_KEYS.TAP_PATTERNS,
      JSON.stringify(patterns)
    );
    return patterns[index];
  } catch (error) {
    console.error("Error updating tap pattern:", error);
    throw error;
  }
}

export async function deleteTapPattern(patternId: string): Promise<void> {
  try {
    const patterns = await getTapPatterns();
    const filtered = patterns.filter((p) => p.id !== patternId);
    await AsyncStorage.setItem(
      STORAGE_KEYS.TAP_PATTERNS,
      JSON.stringify(filtered)
    );
  } catch (error) {
    console.error("Error deleting tap pattern:", error);
    throw error;
  }
}

export async function reorderTapPatterns(
  patterns: TapPattern[]
): Promise<void> {
  try {
    const reordered = patterns.map((p, index) => ({
      ...p,
      order: index,
    }));
    await AsyncStorage.setItem(
      STORAGE_KEYS.TAP_PATTERNS,
      JSON.stringify(reordered)
    );
  } catch (error) {
    console.error("Error reordering tap patterns:", error);
    throw error;
  }
}

export async function initializeDefaultData(): Promise<void> {
  try {
    const categories = await getCategories();
    const patterns = await getTapPatterns();

    // Initialize default categories if empty
    if (categories.length === 0) {
      const defaultCategories = [
        { name: "食費", color: "#3B82F6" },
        { name: "コンビニ", color: "#F97316" },
        { name: "自販機", color: "#22C55E" },
        { name: "交通", color: "#EF4444" },
        { name: "飲酒", color: "#06B6D4" },
        { name: "サブスク", color: "#A855F7" },
      ];

      for (const cat of defaultCategories) {
        await addCategory(cat);
      }
    }

    // Initialize default tap patterns if empty
    if (patterns.length === 0) {
      const defaultPatterns = [
        {
          name: "Visaタッチ",
          inputItems: ["category"],
          completionMode: "detailInput" as const,
        },
        {
          name: "交通系ICカード",
          inputItems: ["category"],
          completionMode: "saveOnly" as const,
        },
        {
          name: "現金",
          inputItems: ["category"],
          completionMode: "detailInput" as const,
        },
      ];

      for (const pattern of defaultPatterns) {
        await addTapPattern(pattern);
      }
    }
  } catch (error) {
    console.error("Error initializing default data:", error);
  }
}
