import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import {
  useFonts,
  SpaceGrotesk_500Medium,
} from "@expo-google-fonts/space-grotesk";
import {
  useFonts as useMontserratFonts,
  Montserrat_400Regular,
} from "@expo-google-fonts/montserrat";
import { useTheme } from "@/utils/useTheme";

export default function EmptyState({
  icon: IconComponent,
  title,
  description,
  onButtonPress,
  buttonText = "Explore",
}) {
  const { colors } = useTheme();

  const [spaceGroteskLoaded] = useFonts({
    SpaceGrotesk_500Medium,
  });

  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
  });

  if (!spaceGroteskLoaded || !montserratLoaded) {
    return null;
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
      }}
    >
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: colors.emptyState,
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <IconComponent color={colors.emptyStateIcon} size={40} />
      </View>

      <Text
        style={{
          fontFamily: "SpaceGrotesk_500Medium",
          fontSize: 20,
          color: colors.text,
          marginBottom: 12,
          textAlign: "center",
        }}
      >
        {title}
      </Text>

      <Text
        style={{
          fontFamily: "Montserrat_400Regular",
          fontSize: 14,
          color: colors.textSecondary,
          textAlign: "center",
          lineHeight: 20,
          marginBottom: 32,
        }}
      >
        {description}
      </Text>

      <TouchableOpacity
        style={{
          backgroundColor: colors.primary,
          paddingHorizontal: 32,
          paddingVertical: 16,
          borderRadius: 20,
        }}
        onPress={onButtonPress}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk_500Medium",
            fontSize: 16,
            color: colors.primaryText,
          }}
        >
          {buttonText}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
