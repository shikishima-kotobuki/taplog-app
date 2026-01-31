import React from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  Platform,
  Share,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { getLogs } from "@/lib/storage";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system/legacy";

export default function SettingsScreen() {
  const router = useRouter();
  const { logs, categories } = useAppContext();

  const handleNavigateToTapPatterns = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("../tap-patterns");
  };

  const handleNavigateToCategories = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/settings/categories");
  };

  const generateCSV = async () => {
    try {
      // Create CSV header
      const headers = [
        "日時",
        "金額",
        "支払い方法",
        "カテゴリ",
        "メモ",
      ];

      // Create CSV rows
      const rows = logs.map((log) => {
        const date = new Date(log.createdAt).toLocaleString("ja-JP");
        const category = categories.find((c) => c.id === log.categoryId);
        return [
          date,
          log.amount,
          log.paymentMethod,
          category?.name || "",
          log.memoText || "",
        ];
      });

      // Combine headers and rows
      const csvContent = [
        headers.join(","),
        ...rows.map((row) =>
          row
            .map((cell) => {
              // Escape quotes and wrap in quotes if contains comma
              const escaped = String(cell).replace(/"/g, '""');
              return escaped.includes(",") ? `"${escaped}"` : escaped;
            })
            .join(",")
        ),
      ].join("\n");

      // Create file
      const fileName = `taplog_${new Date().toISOString().split("T")[0]}.csv`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(filePath, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Share file
      if (Platform.OS === "ios") {
        Share.share({
          url: filePath,
          title: "TapLog 履歴エクスポート",
        });
      } else {
        Share.share({
          message: csvContent,
          title: fileName,
        });
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error generating CSV:", error);
      Alert.alert("エラー", "CSVの生成に失敗しました");
    }
  };

  const handleExportCSV = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    generateCSV();
  };

  const handleOpenLink = (url: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert("リンク", `${url} を開きます`);
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-6 py-8">
          {/* Title */}
          <Text className="text-2xl font-bold text-foreground text-center mb-8">
            設定
          </Text>

          {/* Tap Patterns Card */}
          <Pressable
            onPress={handleNavigateToTapPatterns}
            style={({ pressed }) => [
              {
                borderWidth: 1,
                borderColor: "#334155",
                borderRadius: 12,
                padding: 16,
                marginBottom: 6,
                backgroundColor: pressed ? "#1e2022" : "#151718",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              },
            ]}
          >
            <View>
              <Text className="text-lg font-semibold text-foreground">
                Tap Patterns
              </Text>
              <Text className="text-sm text-muted mt-1">
                起動パターンの管理
              </Text>
            </View>
            <Text className="text-foreground">›</Text>
          </Pressable>

          {/* Categories Card */}
          <Pressable
            onPress={handleNavigateToCategories}
            style={({ pressed }) => [
              {
                borderWidth: 1,
                borderColor: "#334155",
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
                backgroundColor: pressed ? "#1e2022" : "#151718",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              },
            ]}
          >
            <View>
              <Text className="text-lg font-semibold text-foreground">
                Categories
              </Text>
              <Text className="text-sm text-muted mt-1">
                カテゴリの管理
              </Text>
            </View>
            <Text className="text-foreground">›</Text>
          </Pressable>

          {/* Data Export Section */}
          <Text className="text-sm text-muted mt-8 mb-3">データ出力</Text>
          <Pressable
            onPress={handleExportCSV}
            style={({ pressed }) => [
              {
                borderWidth: 1,
                borderColor: "#334155",
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
                backgroundColor: pressed ? "#1e2022" : "#151718",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              },
            ]}
          >
            <Text className="text-foreground font-medium">
              履歴を出力（CSV）
            </Text>
            <Text className="text-foreground">↗</Text>
          </Pressable>

          {/* Legal Section */}
          <View className="mt-8 border-t border-border pt-6">
            <Pressable
              onPress={() => handleOpenLink("プライバシーポリシー")}
              style={({ pressed }) => [
                {
                  paddingVertical: 12,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
            >
              <Text className="text-foreground">プライバシーポリシー</Text>
            </Pressable>

            <View className="border-b border-border my-3" />

            <Pressable
              onPress={() => handleOpenLink("利用規約")}
              style={({ pressed }) => [
                {
                  paddingVertical: 12,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
            >
              <Text className="text-foreground">利用規約</Text>
            </Pressable>

            <View className="border-b border-border my-3" />

            <Pressable
              onPress={() => handleOpenLink("サポート")}
              style={({ pressed }) => [
                {
                  paddingVertical: 12,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
            >
              <Text className="text-foreground">サポート</Text>
            </Pressable>

            <View className="border-b border-border my-3" />

            <Pressable
              onPress={() => handleOpenLink("ライセンス")}
              style={({ pressed }) => [
                {
                  paddingVertical: 12,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
            >
              <Text className="text-foreground">ライセンス</Text>
            </Pressable>
          </View>

          {/* Footer */}
          <View className="mt-8 pt-6 border-t border-border items-center">
            <Text className="text-sm text-muted">TapLog v1.0.0</Text>
            <Text className="text-xs text-muted mt-2">
              支払い直後に素早くログを残すアプリ
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
