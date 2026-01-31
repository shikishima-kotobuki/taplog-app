import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
  Switch,
  FlatList,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

const INPUT_ITEMS = [
  { id: "category", label: "カテゴリ・メモ" },
  { id: "voiceMemo", label: "音声メモ" },
  { id: "image", label: "画像" },
  { id: "location", label: "場所" },
];

export default function TapPatternsScreen() {
  const router = useRouter();
  const ctx = useAppContext();
  const { tapPatterns, refreshData } = ctx;
  const ctxAny = ctx as unknown as any;
  const [isCreating, setIsCreating] = useState(false);
  const [editingPatternId, setEditingPatternId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editItems, setEditItems] = useState<string[]>([]);
  const [editCompletionMode, setEditCompletionMode] = useState<
    "saveOnly" | "detailInput"
  >("detailInput");

  const handleEditPattern = (patternId: string) => {
    const pattern = tapPatterns.find((p) => p.id === patternId);
    if (pattern) {
      setEditingPatternId(patternId);
      setEditName(pattern.name);
      setEditItems(pattern.inputItems);
      setEditCompletionMode(pattern.completionMode);
    }
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      Alert.alert("エラー", "パターン名を入力してください");
      return;
    }

    try {
      if (editingPatternId) {
        await ctxAny.updateTapPattern({
          id: editingPatternId,
          name: editName,
          inputItems: editItems,
          completionMode: editCompletionMode,
        });
      } else {
        // create new
        const newPattern = {
          id: `${Date.now()}`,
          name: editName,
          inputItems: editItems,
          completionMode: editCompletionMode,
        };
        await ctxAny.addTapPattern(newPattern);
      }

      setEditingPatternId(null);
      setIsCreating(false);
      setEditName("");
      setEditItems([]);
      await refreshData();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error saving pattern:", error);
      Alert.alert("エラー", "保存に失敗しました");
    }
  };

  const handleCancel = () => {
    setEditingPatternId(null);
    setIsCreating(false);
    setEditName("");
    setEditItems([]);
  };

  const handleDeletePattern = (patternId: string) => {
    Alert.alert("削除", "このパターンを削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
            onPress: async () => {
          try {
            await ctxAny.removeTapPattern(patternId);
            await refreshData();
            Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
          } catch (error) {
            console.error("Error deleting pattern:", error);
            Alert.alert("エラー", "削除に失敗しました");
          }
        },
      },
    ]);
  };

  const getItemsSummary = (items: string[]) => {
    return items.map((item) => INPUT_ITEMS.find((i) => i.id === item)?.label).join(" / ");
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-6 py-8">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-8">
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <Text className="text-lg text-primary">戻る</Text>
            </Pressable>
            <Text className="text-2xl font-bold text-foreground">
              タップパターン
            </Text>
            <Pressable
              onPress={() => {
                // enter create mode
                setIsCreating(true);
                setEditingPatternId(null);
                setEditName("");
                setEditItems([]);
                setEditCompletionMode("detailInput");
              }}
              style={({ pressed }) => [
                {
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                  backgroundColor: pressed ? "#334155" : "transparent",
                  borderWidth: 1,
                  borderColor: "#334155",
                },
              ]}
            >
              <Text className="text-sm text-primary">＋新規作成</Text>
            </Pressable>
          </View>

          {/* Edit Form */}
          {(editingPatternId || isCreating) && (
            <View className="mb-8 p-4 bg-surface rounded-lg border border-border">
              <Text className="text-sm text-muted mb-2">パターン名</Text>
              <TextInput
                value={editName}
                onChangeText={setEditName}
                placeholder="パターン名を入力..."
                placeholderTextColor="#9BA1A6"
                style={{
                  borderWidth: 1,
                  borderColor: "#334155",
                  borderRadius: 8,
                  padding: 12,
                  color: "#ECEDEE",
                  backgroundColor: "#151718",
                  marginBottom: 12,
                }}
              />

              <Text className="text-sm text-muted mb-3">入力項目</Text>
              <View className="gap-2 mb-6">
                {INPUT_ITEMS.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      if (editItems.includes(item.id)) {
                        setEditItems(editItems.filter((i) => i !== item.id));
                      } else {
                        setEditItems([...editItems, item.id]);
                      }
                    }}
                    style={({ pressed }) => [
                      {
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                        padding: 10,
                        borderRadius: 6,
                        backgroundColor: pressed ? "#334155" : "transparent",
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 4,
                        borderWidth: 2,
                        borderColor: editItems.includes(item.id)
                          ? "#4ADE80"
                          : "#334155",
                        backgroundColor: editItems.includes(item.id)
                          ? "#4ADE80"
                          : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {editItems.includes(item.id) && (
                        <Text className="text-background font-bold">✓</Text>
                      )}
                    </View>
                    <Text className="text-foreground">{item.label}</Text>
                  </Pressable>
                ))}
              </View>

              <View className="flex-row items-center justify-between mb-6 p-3 bg-background rounded-lg">
                <Text className="text-foreground">
                  {editCompletionMode === "saveOnly"
                    ? "金額のみで完了"
                    : "詳細入力へ進む"}
                </Text>
                <Switch
                  value={editCompletionMode === "detailInput"}
                  onValueChange={(value) =>
                    setEditCompletionMode(value ? "detailInput" : "saveOnly")
                  }
                  trackColor={{ false: "#334155", true: "#4ADE80" }}
                  thumbColor="#ECEDEE"
                />
              </View>

              <View className="flex-row gap-3">
                <Pressable
                  onPress={handleCancel}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      paddingVertical: 12,
                      backgroundColor: pressed ? "#334155" : "#1e2022",
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: "#334155",
                      alignItems: "center",
                    },
                  ]}
                >
                  <Text className="text-foreground font-semibold">
                    キャンセル
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleSaveEdit}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      paddingVertical: 12,
                      backgroundColor: pressed ? "#3da66d" : "#4ADE80",
                      borderRadius: 8,
                      alignItems: "center",
                    },
                  ]}
                >
                  <Text className="text-background font-semibold">{isCreating ? "追加" : "保存"}</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Patterns List */}
          <View className="gap-3">
            {tapPatterns.map((pattern) => (
              <Pressable
                key={pattern.id}
                onPress={() => handleEditPattern(pattern.id)}
                style={({ pressed }) => [
                  {
                    borderWidth: 1,
                    borderColor: "#334155",
                    borderRadius: 12,
                    padding: 16,
                    backgroundColor: pressed ? "#1e2022" : "#151718",
                  },
                ]}
              >
                <Text className="text-lg font-semibold text-foreground">
                  {pattern.name}
                </Text>
                <Text className="text-sm text-muted mt-2">
                  {getItemsSummary(pattern.inputItems)}
                </Text>
                <View className="flex-row items-center justify-between mt-3">
                  <Text className="text-xs text-muted">
                    {pattern.completionMode === "saveOnly"
                      ? "金額のみで完了"
                      : "詳細入力へ進む"}
                  </Text>
                  <Text className="text-foreground">›</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
