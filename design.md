# TapLog - Mobile App Design

## Overview

TapLog is an iOS-focused expense logging app that allows users to quickly record spending using customizable tap patterns and payment methods. The app features deep link integration with iOS Shortcuts for seamless automation.

## Screen List

1. **Home (入力画面)** - Main expense entry screen with custom numpad
2. **Detail Input (詳細入力)** - Secondary screen for adding category, memo, etc.
3. **History (履歴)** - Transaction history with date grouping and weekly spending chart
4. **Categories (カテゴリ)** - Category management with color selection
5. **Tap Patterns (タップパターン)** - Payment method pattern management
6. **Settings (設定)** - App settings, CSV export, legal links

## Primary Content and Functionality

### Home Screen
- **Title**: "TapLog" centered at top
- **Payment Method Selector**: Dropdown showing last used method (e.g., "〇〇カード")
- **Amount Display**: Large centered amount (¥0 initially)
- **Custom Numpad**: 3×4 grid (7-9, 4-6, 1-3, C-0-←)
- **Action Buttons**: "保存" (Save) and "次へ" (Next) - visibility depends on tap pattern setting
- **Behavior**:
  - Numpad input appends digits right-to-left
  - C clears to ¥0
  - ← deletes one digit
  - Save: stores Log entry, resets amount to ¥0
  - Next: navigates to Detail Input screen, preserves amount

### Detail Input Screen
- **Fixed Elements**:
  - Amount (locked at top, not draggable)
  - Back button, title, Save button
- **Draggable Items** (reorderable):
  - Category + Memo
  - Voice Memo
  - Image
  - Location (placeholder for future)
- **Behavior**:
  - User adds/edits category, memo, etc.
  - Save button commits all data to history
  - Returns to Home with amount reset

### History Screen
- **List View**:
  - Date-grouped entries (e.g., "2026/01/25")
  - Each entry shows: amount, category/memo, timestamp
  - Red "削除" (Delete) button on each entry
- **Chart**:
  - Bottom 1/3: 7-day spending bar chart
  - Total amount displayed (e.g., ¥16,264)
- **Behavior**:
  - Delete removes entry immediately
  - Chart updates dynamically

### Categories Screen
- **List View**:
  - Color square + category name
  - Drag handle on right for reordering
- **New Category Form** (appears at top when "+ 新規作成" tapped):
  - Category name input
  - 8 color presets (circular)
  - Cancel / Add buttons (wide, prominent)
  - Form hides "+ 新規作成" button while open
- **Behavior**:
  - Add creates new category
  - Cancel hides form, shows "+ 新規作成" again

### Tap Patterns Screen
- **List View**:
  - Pattern name (e.g., "Visaタッチ")
  - Summary of input items (e.g., "カテゴリ・メモ / 音声メモ / 画像")
  - Right arrow for edit
- **Edit Screen**:
  - Pattern name input
  - Input items list with reorder handles (amount locked at top)
  - Completion mode toggle:
    - A) "金額のみで完了" (Save only)
    - B) "詳細入力へ進む" (Save + Next)
- **Behavior**:
  - Edit saves changes
  - Completion mode affects Home screen button visibility

### Settings Screen
- **Sections**:
  - "Tap Patterns" card → navigates to Tap Patterns screen
  - "Categories" card → navigates to Categories screen
  - "データ出力" section:
    - "履歴を出力（CSV）" with share icon
  - "プライバシーポリシー", "利用規約", "サポート", "ライセンス" (with dividers)
- **Behavior**:
  - CSV export generates file and opens iOS share sheet

## Key User Flows

### Flow 1: Quick Expense Entry (Save Only)
1. User taps Home tab
2. Selects payment method (or uses default)
3. Enters amount via numpad
4. Taps "保存" → entry saved, amount resets to ¥0

### Flow 2: Detailed Expense Entry
1. User taps Home tab
2. Selects payment method
3. Enters amount via numpad
4. Taps "次へ" → navigates to Detail Input
5. Adds category, memo, etc.
6. Taps "保存" → entry saved, returns to Home with ¥0

### Flow 3: iOS Shortcut Integration
1. User runs iOS Shortcut with Deep Link: `taplog://input?patternId=xxx`
2. App opens/resumes:
   - If cold start: shows Home with pattern selected, amount ¥0
   - If backgrounded: resumes to Home with pattern selected, amount ¥0
   - If foreground: navigates to Home, switches pattern, resets amount
3. User enters amount and saves

### Flow 4: View History
1. User taps History tab
2. Sees date-grouped entries with delete buttons
3. Sees 7-day spending chart at bottom
4. Can delete entries (red button)

### Flow 5: Manage Categories
1. User taps Settings → Categories
2. Sees existing categories with color squares
3. Taps "+ 新規作成" → form appears
4. Enters name, selects color, taps "追加"
5. New category appears in list

### Flow 6: Manage Tap Patterns
1. User taps Settings → Tap Patterns
2. Sees list of patterns with summaries
3. Taps pattern → edit screen
4. Changes name, reorders items, sets completion mode
5. Taps "保存" → changes saved

## Color Choices

- **Primary Accent**: #4ADE80 (green, for buttons and active states)
- **Background**: #151718 (dark, matches UI mockups)
- **Surface**: #1e2022 (dark card/surface)
- **Foreground Text**: #ECEDEE (light text)
- **Muted Text**: #9BA1A6 (secondary text)
- **Error/Delete**: #EF4444 (red, for delete buttons)
- **Category Colors** (8 presets):
  - Gray: #6B7280
  - Red: #EF4444
  - Orange: #F97316
  - Blue: #3B82F6
  - Green: #22C55E
  - Cyan: #06B6D4
  - Purple: #A855F7
  - Yellow: #EAB308

## Data Models

### Log (Transaction)
```
{
  id: string (UUID)
  createdAt: Date
  amount: number (¥)
  paymentMethod: string
  categoryId?: string
  memoText?: string
  voiceMemo?: string (placeholder)
  images?: string[] (placeholder)
  location?: string (placeholder)
}
```

### Category
```
{
  id: string (UUID)
  name: string
  color: string (hex)
  order: number
}
```

### TapPattern
```
{
  id: string (UUID)
  name: string
  inputItems: string[] (ordered: "category", "voiceMemo", "image", "location")
  completionMode: "saveOnly" | "detailInput"
  order: number
}
```

## Technical Notes

- **Storage**: AsyncStorage (local only, no server)
- **Navigation**: Expo Router with tab-based layout
- **Deep Linking**: Handled via `expo-linking` with URL scheme `taplog://`
- **UI Framework**: React Native + NativeWind (Tailwind CSS)
- **Styling**: Dark theme by default, matching mockups
- **No ScrollView/FlatList mixing**: Each screen uses appropriate list component
