import * as Linking from "expo-linking";

/**
 * Parse deep link URL and extract parameters
 */
export function parseDeepLink(url: string) {
  const parsed = Linking.parse(url);
  const patternId = parsed.queryParams?.patternId as string | undefined;
  const patternName = parsed.queryParams?.patternName as string | undefined;

  return {
    patternId,
    patternName,
  };
}

/**
 * Generate deep link URL for a given pattern
 */
export function generateDeepLink(
  scheme: string,
  patternId: string
): string {
  return `${scheme}://input?patternId=${patternId}`;
}

/**
 * Handle deep link activation
 */
export async function handleDeepLink(
  url: string,
  onPatternSelected: (patternId: string) => void
) {
  const { patternId } = parseDeepLink(url);

  if (patternId) {
    onPatternSelected(patternId);
  }
}
