import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getLogs,
  addLog,
  deleteLog,
  getCategories,
  addCategory,
  deleteCategory,
  getTapPatterns,
  addTapPattern,
  updateTapPattern,
  deleteTapPattern,
  STORAGE_KEYS,
  type Log,
  type Category,
  type TapPattern,
} from "../storage";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage");

describe("Storage Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();

  describe("Logs", () => {
    it("should add a log entry", async () => {
      const mockLogs: Log[] = [];
      (AsyncStorage.getItem as any).mockResolvedValue(JSON.stringify(mockLogs));
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      const newLog = await addLog({
        createdAt: new Date().toISOString(),
        amount: 1000,
        paymentMethod: "Visa",

      expect(newLog.id).toBeDefined();
      expect(newLog.amount).toBe(1000);
      expect(newLog.paymentMethod).toBe("Visa");

    it("should delete a log entry", async () => {
      const mockLogs: Log[] = [
        {
          id: "log_1",
          createdAt: new Date().toISOString(),
          amount: 1000,
          paymentMethod: "Visa",
        },
      ];
      (AsyncStorage.getItem as any).mockResolvedValue(
        JSON.stringify(mockLogs)
      );
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await deleteLog("log_1");

      expect(AsyncStorage.setItem).toHaveBeenCalled();

  describe("Categories", () => {
    it("should add a category", async () => {
      const mockCategories: Category[] = [];
      (AsyncStorage.getItem as any).mockResolvedValue(
        JSON.stringify(mockCategories)
      );
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      const newCategory = await addCategory({
        name: "食費",
        color: "#3B82F6",

      expect(newCategory.id).toBeDefined();
      expect(newCategory.name).toBe("食費");
      expect(newCategory.color).toBe("#3B82F6");
      expect(newCategory.order).toBe(0);

    it("should delete a category", async () => {
      const mockCategories: Category[] = [
        {
          id: "cat_1",
          name: "食費",
          color: "#3B82F6",
          order: 0,
        },
      ];
      (AsyncStorage.getItem as any).mockResolvedValue(
        JSON.stringify(mockCategories)
      );
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await deleteCategory("cat_1");

      expect(AsyncStorage.setItem).toHaveBeenCalled();

  describe("Tap Patterns", () => {
    it("should add a tap pattern", async () => {
      const mockPatterns: TapPattern[] = [];
      (AsyncStorage.getItem as any).mockResolvedValue(
        JSON.stringify(mockPatterns)
      );
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      const newPattern = await addTapPattern({
        name: "Visaタッチ",
        inputItems: ["category"],
        completionMode: "detailInput",

      expect(newPattern.id).toBeDefined();
      expect(newPattern.name).toBe("Visaタッチ");
      expect(newPattern.completionMode).toBe("detailInput");

    it("should update a tap pattern", async () => {
      const mockPatterns: TapPattern[] = [
        {
          id: "pattern_1",
          name: "Visaタッチ",
          inputItems: ["category"],
          completionMode: "detailInput",
          order: 0,
        },
      ];
      (AsyncStorage.getItem as any).mockResolvedValue(
        JSON.stringify(mockPatterns)
      );
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      const updated = await updateTapPattern("pattern_1", {
        name: "Visa Touch Updated",
        completionMode: "saveOnly",

      expect(updated.name).toBe("Visa Touch Updated");
      expect(updated.completionMode).toBe("saveOnly");

    it("should delete a tap pattern", async () => {
      const mockPatterns: TapPattern[] = [
        {
          id: "pattern_1",
          name: "Visaタッチ",
          inputItems: ["category"],
          completionMode: "detailInput",
          order: 0,
        },
      ];
      (AsyncStorage.getItem as any).mockResolvedValue(
        JSON.stringify(mockPatterns)
      );
      (AsyncStorage.setItem as any).mockResolvedValue(undefined);

      await deleteTapPattern("pattern_1");

      expect(AsyncStorage.setItem).toHaveBeenCalled();

