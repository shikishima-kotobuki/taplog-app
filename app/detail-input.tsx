import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
  ToastAndroid,
  Platform,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { addLog } from "@/lib/storage";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

export default function DetailInputScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { categories, setCurrentAmount, refreshData } = useAppContext();

  const amount = parseInt(params.amount as string, 10) || 0;
  const patternId = params.patternId as string;

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [memoText, setMemoText] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  const handleSave = async () => {
    try {
      const log = await addLog({
        createdAt: new Date().toISOString(),
        amount,
        paymentMethod: "不明",
        categoryId: selectedCategoryId || undefined,
        memoText: memoText || undefined,
      });

      setCurrentAmount(0);
      await refreshData();

      // Show toast
      if (Platform.OS === "android") {
        ToastAndroid.show("保存しました", ToastAndroid.SHORT);
      } else {
        Alert.alert("保存しました");
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Navigate back to Home
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Error saving log:", error);
      Alert.alert("エラー", "保存に失敗しました");
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentAmount(0);
    router.back();
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-6 py-8">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-8">
            <Pressable onPress={handleBack}>
              <Text className="text-lg text-primary">戻る</Text>
            </Pressable>
            <Text className="text-2xl font-bold text-foreground">
              タップパターン編集
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Amount Display (Fixed) */}
          <View className="mb-8 p-4 bg-surface rounded-lg border border-border">
            <Text className="text-sm text-muted mb-2">金額</Text>
            <Text className="text-3xl font-bold text-foreground">
              ¥ {amount.toLocaleString()}
            </Text>
          </View>

          {/* Category Selection */}
          <View className="mb-6">
            <Text className="text-sm text-muted mb-2">カテゴリ</Text>
            <Pressable
              onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}
              style={({ pressed }) => [
                {
                  borderWidth: 1,
                  borderColor: "#334155",
                  borderRadius: 8,
                  padding: 12,
                  backgroundColor: pressed ? "#1e2022" : "#151718",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                },
              ]}
            >
              {selectedCategory && (
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    backgroundColor: selectedCategory.color,
                  }}
                />
              )}
              <Text className="text-foreground flex-1">
                {selectedCategory?.name || "選択してください"}
              </Text>
            </Pressable>

            {showCategoryDropdown && (
              <View className="mt-2 border border-border rounded-lg bg-surface overflow-hidden">
                {categories.map((category, index) => (
                  <Pressable
                    key={category.id}
                    onPress={() => {
                      setSelectedCategoryId(category.id);
                      setShowCategoryDropdown(false);
                    }}
                    style={({ pressed }) => [
                      {
                        padding: 12,
                        backgroundColor: pressed ? "#334155" : "transparent",
                        borderBottomWidth:
                          index < categories.length - 1 ? 1 : 0,
                        borderBottomColor: "#334155",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 4,
                        backgroundColor: category.color,
                      }}
                    />
                    <Text className="text-foreground">{category.name}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Memo Input */}
          <View className="mb-6">
            <Text className="text-sm text-muted mb-2">メモ</Text>
            <TextInput
              value={memoText}
              onChangeText={setMemoText}
              placeholder="メモを入力..."
              placeholderTextColor="#9BA1A6"
              multiline
              numberOfLines={4}
              style={{
                borderWidth: 1,
                borderColor: "#334155",
                borderRadius: 8,
                padding: 12,
                color: "#ECEDEE",
                backgroundColor: "#151718",
                textAlignVertical: "top",
              }}
            />
          </View>

          {/* Placeholder sections for future features */}
          <View className="mb-6 p-4 bg-surface rounded-lg border border-border opacity-50">
            <Text className="text-sm text-muted">音声メモ（将来実装）</Text>
          </View>

          <View className="mb-6 p-4 bg-surface rounded-lg border border-border opacity-50">
            <Text className="text-sm text-muted">画像（将来実装）</Text>
          </View>

          {/* Save Button */}
          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              {
                paddingVertical: 16,
                backgroundColor: pressed ? "#3da66d" : "#4ADE80",
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                marginTop: "auto",
              },
            ]}
          >
            <Text className="text-lg font-semibold text-background">
              保存
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
