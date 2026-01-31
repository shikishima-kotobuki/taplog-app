import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  FlatList,
  Alert,
  ToastAndroid,
  Platform,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { addLog } from "@/lib/storage";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

const NUMPAD_BUTTONS = [
  ["7", "8", "9"],
  ["4", "5", "6"],
  ["1", "2", "3"],
  ["C", "0", "←"],
];

export default function HomeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const {
    currentAmount,
    setCurrentAmount,
    tapPatterns,
    currentPatternId,
    setCurrentPatternId,
    refreshData,
  } = useAppContext();

  const [showTapPatternDropdown, setShowTapPatternDropdown] = useState(false);

  // Handle Deep Link pattern selection
  useEffect(() => {
    const selectedPatternId = params.selectedPatternId as string | undefined;
    if (selectedPatternId) {
      setCurrentPatternId(selectedPatternId);
      setCurrentAmount(0);
    }
  }, [params.selectedPatternId, setCurrentPatternId, setCurrentAmount]);

  // Get current pattern
  const currentPattern = tapPatterns.find((p) => p.id === currentPatternId);

  const handleNumpadPress = (value: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (value === "C") {
      setCurrentAmount(0);
    } else if (value === "←") {
      if (currentAmount > 0) {
        setCurrentAmount(Math.floor(currentAmount / 10));
      }
    } else {
      const digit = parseInt(value, 10);
      setCurrentAmount(currentAmount * 10 + digit);
    }
  };

  const handleSave = async () => {
    try {
      const log = await addLog({
        createdAt: new Date().toISOString(),
        amount: currentAmount,
        paymentMethod: "不明",
        categoryId: undefined,
        memoText: undefined,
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
    } catch (error) {
      console.error("Error saving log:", error);
      Alert.alert("エラー", "保存に失敗しました");
    }
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Navigate to detail input screen with current amount
    router.push({
      pathname: "/detail-input",
      params: {
        amount: currentAmount.toString(),
        patternId: currentPatternId || "",
      },
    });
  };

  const showNextButton =
    currentPattern?.completionMode === "detailInput" || !currentPattern;

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-6 py-8">
          {/* Title */}
          <Text className="text-4xl font-bold text-foreground text-center mb-4">
            TapLog
          </Text>


          {/* Tap Pattern Selector */}
          <View className="mb-8">
            <Pressable
              onPress={() => setShowTapPatternDropdown(!showTapPatternDropdown)}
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
              <Text className="text-lg text-foreground font-medium">
                {currentPattern ? currentPattern.name : "タップパターンを選択してください"}
              </Text>
            </Pressable>

            {showTapPatternDropdown && (
              <View className="mt-2 border border-border rounded-lg bg-surface overflow-hidden">
                {tapPatterns.map((pattern, index) => (
                  <Pressable
                    key={pattern.id}
                    onPress={() => {
                      setCurrentPatternId(pattern.id);
                      setShowTapPatternDropdown(false);
                    }}
                    style={({ pressed }) => [
                      {
                        padding: 12,
                        backgroundColor: pressed ? "#334155" : "transparent",
                        borderBottomWidth:
                          index < tapPatterns.length - 1 ? 1 : 0,
                        borderBottomColor: "#334155",
                      },
                    ]}
                  >
                    <Text className="text-foreground">{pattern.name}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          {/* Amount Display */}
          <View className="mb-8 items-center">
            <Text className="text-6xl font-bold text-foreground">
              ¥ {currentAmount.toLocaleString()}
            </Text>
          </View>

          {/* Numpad */}
          <View className="mb-8 gap-3">
            {NUMPAD_BUTTONS.map((row, rowIndex) => (
              <View key={rowIndex} className="flex-row gap-3">
                {row.map((button) => (
                  <Pressable
                    key={button}
                    onPress={() => handleNumpadPress(button)}
                    style={({ pressed }) => [
                      {
                        flex: 1,
                        paddingVertical: 16,
                        paddingHorizontal: 12,
                        backgroundColor: pressed ? "#334155" : "#1e2022",
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: "#334155",
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                  >
                    <Text className="text-2xl font-semibold text-foreground">
                      {button}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-3 mt-auto">
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                {
                  flex: 1,
                  paddingVertical: 16,
                  backgroundColor: pressed ? "#3da66d" : "#4ADE80",
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                },
              ]}
            >
              <Text className="text-lg font-semibold text-background">
                保存
              </Text>
            </Pressable>

            {showNextButton && (
              <Pressable
                onPress={handleNext}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    paddingVertical: 16,
                    backgroundColor: pressed ? "#3da66d" : "#4ADE80",
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                  },
                ]}
              >
                <Text className="text-lg font-semibold text-background">
                  次へ
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
