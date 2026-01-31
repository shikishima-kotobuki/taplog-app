import React, { useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  FlatList,
  Alert,
  Dimensions,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { deleteLog } from "@/lib/storage";
import * as Haptics from "expo-haptics";

interface GroupedLogs {
  date: string;
  logs: any[];
}

export default function HistoryScreen() {
  const { logs, categories, refreshData } = useAppContext();

  // Group logs by date
  const groupedLogs = useMemo(() => {
    const groups: { [key: string]: any[] } = {};

    logs.forEach((log) => {
      const date = new Date(log.createdAt);
      const dateStr = date.toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });

      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(log);
    });

    // Sort by date descending
    return Object.entries(groups)
      .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
      .map(([date, groupLogs]) => ({
        date,
        logs: groupLogs.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
      }));
  }, [logs]);

  // Calculate 7-day stats
  const sevenDayStats = useMemo(() => {
    const today = new Date();
    const stats: { [key: string]: number } = {};
    const dayLabels = ["月", "火", "水", "木", "金", "土", "日"];

    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      stats[dateStr] = 0;
    }

    // Sum amounts for each day
    logs.forEach((log) => {
      const date = new Date(log.createdAt);
      const dateStr = date.toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      if (stats.hasOwnProperty(dateStr)) {
        stats[dateStr] += log.amount;
      }
    });

    const maxAmount = Math.max(...Object.values(stats), 1);
    const entries = Object.entries(stats).map(([date, amount], index) => ({
      date,
      amount,
      label: dayLabels[index],
      height: (amount / maxAmount) * 150,
    }));

    const totalAmount = Object.values(stats).reduce((a, b) => a + b, 0);

    return { entries, totalAmount, maxAmount };
  }, [logs]);

  const handleDeleteLog = (logId: string) => {
    Alert.alert("削除", "このエントリを削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteLog(logId);
            await refreshData();
            Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
          } catch (error) {
            console.error("Error deleting log:", error);
            Alert.alert("エラー", "削除に失敗しました");
          }
        },
      },
    ]);
  };

  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return "未分類";
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || "未分類";
  };

  const getCategoryColor = (categoryId?: string) => {
    if (!categoryId) return "#6B7280";
    const category = categories.find((c) => c.id === categoryId);
    return category?.color || "#6B7280";
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-6 py-8">
          {/* Title */}
          <Text className="text-2xl font-bold text-foreground mb-6">
            履歴
          </Text>

          {/* Logs List */}
          {groupedLogs.length === 0 ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-muted">エントリがありません</Text>
            </View>
          ) : (
            <View className="gap-6 mb-8">
              {groupedLogs.map((group) => (
                <View key={group.date}>
                  <Text className="text-sm text-muted mb-3">
                    ─ {group.date} ─
                  </Text>
                  <View className="gap-3">
                    {group.logs.map((log) => (
                      <View
                        key={log.id}
                        className="flex-row items-center justify-between p-4 bg-surface rounded-lg border border-border"
                      >
                        <View className="flex-1">
                          <Text className="text-lg font-bold text-foreground">
                            ¥ {log.amount.toLocaleString()}
                          </Text>
                          <View className="flex-row items-center gap-2 mt-1">
                            <View
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 2,
                                backgroundColor: getCategoryColor(
                                  log.categoryId
                                ),
                              }}
                            />
                            <Text className="text-sm text-muted">
                              {getCategoryName(log.categoryId)}
                            </Text>
                            {log.memoText && (
                              <Text className="text-sm text-muted ml-2">
                                {log.memoText}
                              </Text>
                            )}
                          </View>
                          <Text className="text-xs text-muted mt-2">
                            {new Date(log.createdAt).toLocaleTimeString(
                              "ja-JP",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => handleDeleteLog(log.id)}
                          style={({ pressed }) => [
                            {
                              opacity: pressed ? 0.6 : 1,
                            },
                          ]}
                        >
                          <Text className="text-sm font-semibold text-error">
                            削除
                          </Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 7-Day Chart */}
          <View className="mt-8 pt-8 border-t border-border">
            <View className="mb-4">
              <Text className="text-sm text-muted mb-1">
                過去1週間の支出
              </Text>
              <Text className="text-2xl font-bold text-foreground">
                ¥{sevenDayStats.totalAmount.toLocaleString()}
              </Text>
            </View>

            <View className="h-40 flex-row items-flex-end justify-around gap-2 px-2">
              {sevenDayStats.entries.map((entry, index) => (
                <View
                  key={index}
                  className="flex-1 items-center justify-flex-end gap-2"
                >
                  <View
                    style={{
                      width: "100%",
                      height: entry.height,
                      backgroundColor: "#4ADE80",
                      borderRadius: 4,
                    }}
                  />
                  <Text className="text-xs text-muted">{entry.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
