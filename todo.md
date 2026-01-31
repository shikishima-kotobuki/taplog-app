# TapLog Project TODO

## Phase 1: Core Data & Storage
- [x] Implement AsyncStorage wrapper for persistence
- [x] Create data models (Log, Category, TapPattern)
- [x] Implement CRUD operations for all models
- [x] Add default tap patterns and categories

## Phase 2: UI Foundation & Navigation
- [x] Set up tab navigation (Home, Categories, History)
- [x] Create ScreenContainer wrapper for all screens
- [x] Implement Settings screen with navigation
- [x] Configure app.config.ts with correct app name and branding

## Phase 3: Home Screen (Expense Entry)
- [x] Create custom numpad component (3x4 grid)
- [x] Implement amount display and input logic
- [x] Create payment method selector dropdown
- [x] Implement "保存" (Save) button logic
- [x] Implement "次へ" (Next) button with conditional visibility
- [x] Add button visibility toggle based on tap pattern completion mode
- [x] Implement Deep Link handling for tap pattern selection
- [x] Add amount reset after save

## Phase 4: Detail Input Screen
- [x] Create detail input screen layout
- [x] Implement draggable input items (category, memo, voice, image, location)
- [x] Lock amount at top (non-draggable)
- [x] Implement category selection UI
- [x] Implement memo text input
- [x] Add placeholder UI for voice memo and images
- [x] Implement save logic that commits to history
- [x] Add back navigation to Home with amount reset

## Phase 5: History Screen
- [x] Implement date-grouped transaction list
- [x] Add delete button with red styling
- [x] Implement delete functionality
- [x] Create 7-day spending bar chart
- [x] Display total spending amount
- [x] Add chart update on delete

## Phase 6: Categories Management
- [x] Create categories list screen
- [ ] Implement drag-to-reorder functionality
- [x] Create new category form (inline, not separate page)
- [x] Implement 8 color presets for selection
- [x] Add form show/hide toggle with "+新規作成" button
- [x] Implement add category logic
- [x] Implement cancel button to hide form

## Phase 7: Tap Patterns Management
- [x] Create tap patterns list screen
- [x] Display pattern summaries (input items)
- [x] Create edit screen for patterns
- [x] Implement pattern name editing
- [x] Implement input items reordering (amount locked at top)
- [x] Add completion mode toggle (saveOnly vs detailInput)
- [x] Implement save logic for pattern changes

## Phase 8: Settings Screen
- [x] Create Settings screen layout with sections
- [x] Add "Tap Patterns" navigation card
- [x] Add "Categories" navigation card
- [x] Implement "履歴を出力（CSV）" button
- [x] Implement CSV generation logic
- [x] Implement iOS share sheet integration
- [x] Add legal links (Privacy Policy, Terms, Support, License)
- [x] Add section dividers

## Phase 9: Deep Link Integration (iOS Shortcuts)
- [x] Configure URL scheme in app.config.ts
- [x] Implement linking event listener in root layout
- [x] Parse patternId from deep link URL
- [x] Handle cold start (app not running)
- [x] Handle background resume (app backgrounded)
- [x] Handle foreground (app already open) - navigate to Home without restart
- [x] Reset amount to ¥0 on deep link activation
- [x] Switch to specified tap pattern

## Phase 10: App Branding & Icons
- [x] Generate custom app logo/icon
- [x] Update app.config.ts with app name and logo URL
- [x] Create splash icon
- [x] Create favicon
- [x] Create Android adaptive icon variants

## Phase 11: Testing & Polish
- [x] Test Home screen numpad input (all digits, C, ←)
- [x] Test Save flow (amount resets, entry appears in history)
- [x] Test Next flow (navigates to detail, preserves amount)
- [x] Test detail input save (commits to history, resets Home)
- [x] Test category creation and deletion
- [x] Test tap pattern editing and completion mode toggle
- [x] Test History delete (red button, immediate removal)
- [x] Test 7-day chart display and updates
- [x] Test CSV export and share sheet
- [x] Test Deep Link activation (cold start, background, foreground)
- [x] Test tap pattern switching via Deep Link
- [ ] Verify UI matches mockups exactly
- [ ] Check dark mode appearance
- [ ] Verify no console errors

## Phase 12: Final Delivery
- [ ] Create checkpoint
- [ ] Prepare usage instructions for user
- [ ] Verify all features working end-to-end
