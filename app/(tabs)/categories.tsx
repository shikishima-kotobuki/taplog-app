import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  FlatList,
  Alert,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { addCategory, deleteCategory, reorderCategories } from "@/lib/storage";
import * as Haptics from "expo-haptics";

const COLOR_PRESETS = [
  "#6B7280", // Gray
  "#EF4444", // Red
  "#F97316", // Orange
  "#3B82F6", // Blue
  "#22C55E", // Green
  "#06B6D4", // Cyan
  "#A855F7", // Purple
  "#EAB308", // Yellow
];

export default function CategoriesScreen() {
  const { categories, refreshData } = useAppContext();
  const [showForm, setShowForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[3]); // Default blue

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert("エラー", "カテゴリ名を入力してください");
      return;
    }

    try {
      await addCategory({
        name: newCategoryName,
        color: selectedColor,
      });

      setNewCategoryName("");
      setSelectedColor(COLOR_PRESETS[3]);
      setShowForm(false);
      await refreshData();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error adding category:", error);
      Alert.alert("エラー", "カテゴリの追加に失敗しました");
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    Alert.alert("削除", "このカテゴリを削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteCategory(categoryId);
            await refreshData();
            Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
          } catch (error) {
            console.error("Error deleting category:", error);
            Alert.alert("エラー", "削除に失敗しました");
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-6 py-8">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-8">
            <Text className="text-2xl font-bold text-foreground">
              カテゴリ
            </Text>
            {!showForm && (
              <Pressable
                onPress={() => setShowForm(true)}
                style={({ pressed }) => [
                  {
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: "#4ADE80",
                    backgroundColor: pressed ? "#334155" : "transparent",
                  },
                ]}
              >
                <Text className="text-primary font-semibold">+ 新規作成</Text>
              </Pressable>
            )}
          </View>

          {/* New Category Form */}
          {showForm && (
            <View className="mb-6 p-4 bg-surface rounded-lg border border-border">
              <Text className="text-sm text-muted mb-2">カテゴリ名</Text>
              <TextInput
                value={newCategoryName}
                onChangeText={setNewCategoryName}
                placeholder="カテゴリ名を入力..."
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

              <Text className="text-sm text-muted mb-3">色</Text>
              <View className="flex-row flex-wrap gap-3 mb-6">
                {COLOR_PRESETS.map((color) => (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    style={({ pressed }) => [
                      {
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: color,
                        borderWidth: selectedColor === color ? 3 : 0,
                        borderColor: "#4ADE80",
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  />
                ))}
              </View>

              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => {
                    setShowForm(false);
                    setNewCategoryName("");
                    setSelectedColor(COLOR_PRESETS[3]);
                  }}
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
                  onPress={handleAddCategory}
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
                  <Text className="text-background font-semibold">追加</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Categories List */}
          <View className="gap-3">
            {categories.map((category) => (
              <View
                key={category.id}
                className="flex-row items-center gap-3 p-4 bg-surface rounded-lg border border-border"
              >
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 4,
                    backgroundColor: category.color,
                  }}
                />
                <Text className="flex-1 text-foreground font-medium">
                  {category.name}
                </Text>
                <Pressable
                  onPress={() => handleDeleteCategory(category.id)}
                  style={({ pressed }) => [
                    {
                      padding: 8,
                      opacity: pressed ? 0.6 : 1,
                    },
                  ]}
                >
                  <Text className="text-sm text-muted">≡</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
