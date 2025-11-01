import { useColorScheme } from "react-native";

export const useTheme = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const colors = {
    // Background colors
    background: isDark ? "#121212" : "#FCFCFD",
    surface: isDark ? "#1E1E1E" : "#FFFFFF",
    surfaceElevated: isDark ? "#262626" : "#FFFFFF",

    // Text colors
    text: isDark ? "#FFFFFF" : "#0E0F16",
    textSecondary: isDark ? "#B3B3B3" : "#8F9095",
    textTertiary: isDark ? "#8A8A8A" : "#B1B3B8",
    textMuted: isDark ? "#666666" : "#C0C2C9",

    // Border colors
    border: isDark ? "#333333" : "#E8E9EC",
    borderLight: isDark ? "#2A2A2A" : "#E4E6EC",

    // Brand colors
    primary: isDark ? "#2D2A26" : "#1B1714",
    primaryText: "#FFFFFF",

    // Accent colors
    accent: isDark ? "#5A52E5" : "#4F46E5",
    success: isDark ? "#4ADE80" : "#22C55E",
    warning: isDark ? "#FBBF24" : "#F59E0B",
    error: isDark ? "#F87171" : "#EF4444",
    danger: isDark ? "#F87171" : "#EF4444",
    dangerText: "#FFFFFF",

    // Icon colors
    icon: isDark ? "#CCCCCC" : "#0E0F16",
    iconSecondary: isDark ? "#999999" : "#8F9095",
    iconMuted: isDark ? "#666666" : "#B1B3B8",

    // Special colors
    rating: "#FFD233",
    heart: isDark ? "#FF6B6B" : "#FF6B6B",

    // Empty state
    emptyState: isDark ? "#2A2A2A" : "#F8F9FA",
    emptyStateIcon: isDark ? "#555555" : "#C0C2C9",

    // Tab bar
    tabBarBackground: isDark ? "#1E1E1E" : "#FFFFFF",
    tabBarBorder: isDark ? "#333333" : "#E8E9EC",
    tabBarActive: isDark ? "#FFFFFF" : "#0E0F16",
    tabBarInactive: isDark ? "#8A8A8A" : "#B1B3B8",

    // Status bar
    statusBarStyle: isDark ? "light" : "dark",
  };

  return {
    isDark,
    colors,
  };
};
