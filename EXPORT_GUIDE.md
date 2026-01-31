# TapLog v1.0.0 - Expo Go 対応 完全書き出しガイド

## 📋 ファイルツリー構成

```
taplog-app/
├── app/                              # Expo Router メインアプリ
│   ├── _layout.tsx                   # ルートレイアウト（Deep Link処理）
│   ├── (tabs)/
│   │   ├── _layout.tsx               # タブナビゲーション設定
│   │   ├── index.tsx                 # Home画面（ナンパッド・支払い方法）
│   │   ├── categories.tsx            # カテゴリ管理画面
│   │   ├── history.tsx               # 履歴表示・7日間チャート
│   │   └── settings.tsx              # 設定画面
│   ├── detail-input.tsx              # 詳細入力画面（カテゴリ・メモ）
│   ├── tap-patterns.tsx              # タップパターン管理画面
│   └── oauth/callback.tsx            # OAuth認証コールバック
├── lib/
│   ├── storage.ts                    # AsyncStorage CRUD実装
│   ├── app-context.tsx               # グローバル状態管理
│   ├── deep-link-handler.ts          # Deep Link解析ユーティリティ
│   ├── theme-provider.tsx            # テーマプロバイダー
│   ├── utils.ts                      # ユーティリティ関数
│   ├── trpc.ts                       # tRPC クライアント設定
│   └── _core/                        # コア機能
│       ├── manus-runtime.ts          # Manus ランタイム
│       ├── nativewind-pressable.ts   # NativeWind Pressable修正
│       └── theme.ts                  # テーマ色定義
├── components/
│   ├── screen-container.tsx          # SafeArea ラッパー
│   ├── haptic-tab.tsx                # ハプティックフィードバック
│   └── ui/icon-symbol.tsx            # アイコン マッピング
├── hooks/
│   ├── use-colors.ts                 # テーマ色フック
│   └── use-color-scheme.ts           # ダークモード検出
├── assets/images/
│   ├── icon.png                      # アプリアイコン
│   ├── splash-icon.png               # スプラッシュ画面
│   ├── favicon.png                   # Web favicon
│   ├── android-icon-*.png            # Android適応型アイコン
│   └── (その他React Logoなど)
├── app.config.ts                     # Expo設定（URL scheme定義）
├── package.json                      # 依存関係
├── tsconfig.json                     # TypeScript設定
├── tailwind.config.js                # Tailwind CSS設定
├── theme.config.js                   # カラーパレット定義
├── babel.config.js                   # Babel設定
├── metro.config.js                   # Metro バンドラー設定
└── design.md                         # UI/UX設計ドキュメント
```

---

## 🔗 Deep Link（iOS Shortcuts）実装仕様

### 1. URL Scheme 定義（app.config.ts）

```typescript
// app.config.ts の env オブジェクト内
const env = {
  scheme: schemeFromBundleId,  // 例: "manus20240115103045"
  // ...
};

// iOS設定
ios: {
  bundleIdentifier: env.iosBundleId,
  // ...
},

// Android設定
android: {
  intentFilters: [
    {
      action: "VIEW",
      autoVerify: true,
      data: [
        {
          scheme: env.scheme,
          host: "*",
        },
      ],
      category: ["BROWSABLE", "DEFAULT"],
    },
  ],
  // ...
},
```

### 2. Deep Link 受信処理（app/_layout.tsx）

```typescript
// useEffect で Linking イベントをリッスン
useEffect(() => {
  const handleDeepLink = ({ url }: { url: string }) => {
    const parsed = Linking.parse(url);
    const patternId = parsed.queryParams?.patternId as string | undefined;

    if (patternId) {
      // アプリ起動中でも再起動しない
      // Home画面へ遷移 + patternId をパラメータで渡す
      router.replace({
        pathname: "/(tabs)",
        params: { selectedPatternId: patternId },
      });
    }
  };

  const subscription = Linking.addEventListener("url", handleDeepLink);

  // 冷起動時の初期URL確認
  const checkInitialURL = async () => {
    const url = await Linking.getInitialURL();
    if (url != null) {
      handleDeepLink({ url });
    }
  };

  checkInitialURL();

  return () => {
    subscription.remove();
  };
}, [router]);
```

### 3. Home画面での パターン適用（app/(tabs)/index.tsx）

```typescript
// Deep Linkから受け取ったpatternIdを処理
useEffect(() => {
  const selectedPatternId = params.selectedPatternId as string | undefined;
  if (selectedPatternId) {
    setCurrentPatternId(selectedPatternId);  // パターン切り替え
    setCurrentAmount(0);                      // 金額リセット
  }
}, [params.selectedPatternId, setCurrentPatternId, setCurrentAmount]);
```

### 4. iOS Shortcutsでの使用例

**URL形式：**
```
manus20240115103045://input?patternId=pattern_1
```

**Shortcutアプリ設定：**
1. 「URLを開く」アクション
2. URL: `manus20240115103045://input?patternId=pattern_1`
3. 実行時にTapLogが起動 → Home画面へ遷移 → pattern_1が選択される → 金額は¥0

**二重発火防止：**
- `router.replace()` を使用（スタックに追加しない）
- 同じpatternIdでも毎回 `setCurrentAmount(0)` で金額リセット

---

## 💾 データ保存実装（AsyncStorage）

### ストレージキー定義（lib/storage.ts）

```typescript
export const STORAGE_KEYS = {
  LOGS: "taplog_logs",
  CATEGORIES: "taplog_categories",
  TAP_PATTERNS: "taplog_tap_patterns",
  LAST_PAYMENT_METHOD: "taplog_last_payment_method",
} as const;
```

### CRUD操作例

```typescript
// ログ追加
export async function addLog(data: Omit<Log, "id" | "createdAt">) {
  const logs = await getLogs();
  const newLog: Log = {
    id: `log_${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...data,
  };
  logs.push(newLog);
  await AsyncStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  return newLog;
}

// ログ削除
export async function deleteLog(logId: string) {
  const logs = await getLogs();
  const filtered = logs.filter((log) => log.id !== logId);
  await AsyncStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(filtered));
}

// カテゴリ一覧取得
export async function getCategories(): Promise<Category[]> {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
  return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
}
```

### デフォルトデータ（初期化時）

```typescript
const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat_1", name: "食費", color: "#3B82F6", order: 0 },
  { id: "cat_2", name: "コンビニ", color: "#F97316", order: 1 },
  { id: "cat_3", name: "自販機", color: "#22C55E", order: 2 },
  { id: "cat_4", name: "交通", color: "#EF4444", order: 3 },
  { id: "cat_5", name: "飲酒", color: "#06B6D4", order: 4 },
  { id: "cat_6", name: "サブスク", color: "#A855F7", order: 5 },
];

const DEFAULT_TAP_PATTERNS: TapPattern[] = [
  {
    id: "pattern_1",
    name: "Visaタッチ",
    inputItems: ["category", "voiceMemo"],
    completionMode: "detailInput",
    order: 0,
  },
  {
    id: "pattern_2",
    name: "交通系ICカード",
    inputItems: ["category", "location"],
    completionMode: "saveOnly",
    order: 1,
  },
  {
    id: "pattern_3",
    name: "現金",
    inputItems: ["voiceMemo", "category", "image"],
    completionMode: "detailInput",
    order: 2,
  },
];
```

---

## 📊 CSV出力実装（app/(tabs)/settings.tsx）

### CSV生成ロジック

```typescript
const generateCSV = async () => {
  try {
    // ヘッダー行
    const headers = ["日時", "金額", "支払い方法", "カテゴリ", "メモ"];

    // データ行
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

    // CSV文字列生成（クォート処理）
    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((cell) => {
            const escaped = String(cell).replace(/"/g, '""');
            return escaped.includes(",") ? `"${escaped}"` : escaped;
          })
          .join(",")
      ),
    ].join("\n");

    // ファイル保存
    const fileName = `taplog_${new Date().toISOString().split("T")[0]}.csv`;
    const filePath = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(filePath, csvContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    // iOS: Share Sheet表示
    if (Platform.OS === "ios") {
      Share.share({
        url: filePath,
        title: "TapLog 履歴エクスポート",
      });
    } else {
      // Android: テキスト共有
      Share.share({
        message: csvContent,
        title: fileName,
      });
    }
  } catch (error) {
    console.error("Error generating CSV:", error);
    Alert.alert("エラー", "CSVの生成に失敗しました");
  }
};
```

### 出力例

```csv
日時,金額,支払い方法,カテゴリ,メモ
2026/01/28 16:53,85,Visaタッチ,食費,
2026/01/28 16:54,620,Visaタッチ,飲酒,はははは
2026/01/28 16:57,70,Visaタッチ,食費,
2026/01/28 13:18,520,交通系ICカード,交通,
2026/01/28 13:35,2206,Visaタッチ,食費,スーパー
```

---

## 🚀 起動手順

### 1. 環境構築

```bash
# プロジェクトディレクトリへ移動
cd taplog-app

# 依存関係インストール
npm install
# または
pnpm install

# Expo CLIインストール（グローバル）
npm install -g expo-cli
```

### 2. 開発サーバー起動

```bash
# Metro バンドラー起動
npm run dev

# または個別に
npm run dev:metro
```

### 3. Expo Goで実行

**iOS:**
```bash
# QRコード表示
npm run qr

# または直接起動
npm run ios
```

**Android:**
```bash
npm run android
```

**Web（ブラウザ）:**
```bash
# 開発サーバー起動時に自動的にブラウザで http://localhost:8081 が開く
```

### 4. Expo Goアプリで確認

1. **iOS:**
   - App Store から「Expo Go」をインストール
   - TapLog開発サーバーのQRコードをカメラで読み込む
   - 自動的にExpo Goで起動

2. **Android:**
   - Google Play から「Expo Go」をインストール
   - TapLog開発サーバーのQRコードをカメラで読み込む
   - 自動的にExpo Goで起動

---

## ✅ チェック項目

### Expo Goでの動作確認

- [ ] **Home画面**
  - [ ] ナンパッド（7-9, 4-6, 1-3, C, 0, ←）が正常に動作
  - [ ] 支払い方法ドロップダウンが開閉
  - [ ] 「保存」ボタンで金額リセット＆History登録
  - [ ] 「次へ」ボタンで詳細入力画面へ遷移

- [ ] **詳細入力画面**
  - [ ] カテゴリ選択が動作
  - [ ] メモテキスト入力が動作
  - [ ] 「保存」で履歴に登録＆Homeへ戻る
  - [ ] 「戻る」で金額リセット

- [ ] **History画面**
  - [ ] 日付でグループ化表示
  - [ ] 削除ボタンで赤色表示
  - [ ] 削除実行で即座に反映
  - [ ] 7日間チャート表示＆更新

- [ ] **Categories画面**
  - [ ] カテゴリ一覧表示
  - [ ] 「+新規作成」フォーム表示
  - [ ] カラーピッカー動作
  - [ ] 追加＆削除機能

- [ ] **Tap Patterns画面**
  - [ ] パターン一覧表示
  - [ ] 編集フォーム表示
  - [ ] 完了モード切り替え
  - [ ] 保存＆削除機能

- [ ] **Settings画面**
  - [ ] 各リンク表示
  - [ ] CSV出力＆Share Sheet表示

### Deep Link（iOS Shortcuts）確認

- [ ] **URL Scheme確認**
  - [ ] `expo://8081-...` で起動確認
  - [ ] または `manus20240115103045://input?patternId=pattern_1` で起動確認

- [ ] **パターン指定起動**
  - [ ] Shortcutから Deep Link実行
  - [ ] Home画面へ遷移
  - [ ] 指定パターンが選択される
  - [ ] 金額が¥0にリセット

- [ ] **再起動防止**
  - [ ] アプリ起動中に Deep Link実行
  - [ ] アプリが再起動されない（プロセス継続）
  - [ ] Home画面へ遷移のみ

- [ ] **二重発火防止**
  - [ ] 同じ Deep Link連続実行
  - [ ] 金額が毎回¥0にリセット
  - [ ] スタックが溜まらない

### データ保存確認

- [ ] **AsyncStorage動作**
  - [ ] ログ追加後、アプリ再起動で履歴が残る
  - [ ] カテゴリ追加後、アプリ再起動で残る
  - [ ] パターン編集後、アプリ再起動で反映

- [ ] **CSV出力**
  - [ ] 「履歴を出力（CSV）」で Share Sheet表示
  - [ ] iOS: ファイル保存＆メール送信可能
  - [ ] Android: テキスト共有可能
  - [ ] CSV形式が正しい（ヘッダー＋データ行）

### 想定される落とし穴

| 項目 | 問題 | 対策 |
|------|------|------|
| **Deep Link** | URL Scheme が app.config.ts と一致しない | `expo://8081-...` で確認、または `manus{timestamp}://...` 形式を使用 |
| **Deep Link** | Expo Go で Deep Link が受信されない | Expo Go は一部の Deep Link 機能に非対応。本ビルドで確認が必要 |
| **Linking** | `Linking.getInitialURL()` が null | 冷起動時に遅延する場合あり。setTimeout でリトライ |
| **ルーティング** | `router.replace()` が動作しない | Expo Router v6 以上で動作確認。`router.push()` に変更して試す |
| **CSV共有** | iOS で Share Sheet が表示されない | `FileSystem.documentDirectory` のパーミッション確認 |
| **CSV共有** | Android で Share Sheet が表示されない | `expo-file-system` のバージョン確認 |
| **AsyncStorage** | データが保存されない | Expo Go の権限確認（設定 → TapLog → ストレージ） |
| **ダークモード** | テーマが反映されない | `theme-provider.tsx` の `useColorScheme()` が正常に動作しているか確認 |
| **タブナビゲーション** | Settings タブが表示されない | `icon-symbol.tsx` に `gear` マッピングが存在するか確認 |

---

## 📝 重要な設定値

### app.config.ts（URL Scheme）

```typescript
// Bundle ID から自動生成される Scheme
const bundleId = "space.manus.taplog.app.t20240128132245";
const timestamp = bundleId.split(".").pop()?.replace(/^t/, "") ?? "";
const schemeFromBundleId = `manus${timestamp}`;  // "manus20240128132245"

// iOS Shortcutsで使用するURL
// manus20240128132245://input?patternId=pattern_1
```

### theme.config.js（カラーパレット）

```javascript
const themeColors = {
  primary: { light: '#0a7ea4', dark: '#0a7ea4' },
  background: { light: '#ffffff', dark: '#151718' },
  surface: { light: '#f5f5f5', dark: '#1e2022' },
  foreground: { light: '#11181C', dark: '#ECEDEE' },
  muted: { light: '#687076', dark: '#9BA1A6' },
  border: { light: '#E5E7EB', dark: '#334155' },
  success: { light: '#22C55E', dark: '#4ADE80' },
  warning: { light: '#F59E0B', dark: '#FBBF24' },
  error: { light: '#EF4444', dark: '#F87171' },
};
```

---

## 🔧 トラブルシューティング

### Expo Go で起動しない

```bash
# キャッシュクリア
npm run dev -- --clear

# Metro バンドラー再起動
npm run dev:metro

# Expo Go を再インストール
```

### Deep Link が受信されない（Expo Go）

```bash
# Expo Go は一部の Deep Link 機能に非対応
# 本ビルド（EAS Build）で確認推奨
eas build --platform ios
eas build --platform android
```

### AsyncStorage にデータが保存されない

```bash
# Expo Go の権限確認
# iOS: 設定 → Expo Go → ストレージ → 許可
# Android: 設定 → アプリ → Expo Go → 権限 → ストレージ → 許可
```

### CSV 出力が失敗する

```bash
# FileSystem のパーミッション確認
# iOS: Info.plist に NSDocumentUsageDescription が必要
# Android: android/app/src/main/AndroidManifest.xml に権限記述が必要
# Expo Go では一部機能が制限される可能性あり
```

---

## 📚 参考リンク

- [Expo Router Deep Linking](https://docs.expo.dev/routing/linking/)
- [Expo Linking API](https://docs.expo.dev/versions/latest/sdk/linking/)
- [AsyncStorage Documentation](https://react-native-async-storage.github.io/)
- [NativeWind (Tailwind CSS for React Native)](https://www.nativewind.dev/)
- [Expo Go](https://expo.dev/go)

---

## 🎯 次のステップ

1. **本ビルド（EAS Build）**
   - Expo Go では Deep Link が完全に機能しない
   - iOS/Android 本ビルドで Deep Link 動作確認推奨

2. **プッシュ通知**
   - `expo-notifications` で支出アラート機能追加

3. **音声メモ・画像撮影**
   - `expo-audio`、`expo-image-picker` で実装

4. **クラウド同期**
   - Firebase Realtime Database または Supabase で複数デバイス同期

5. **App Store / Google Play 公開**
   - EAS Submit で自動公開

---

**TapLog v1.0.0 - 支払い直後に素早くログを残すアプリ**
