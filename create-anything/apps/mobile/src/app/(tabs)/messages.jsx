import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
} from "@expo-google-fonts/space-grotesk";
import {
  useFonts as useMontserratFonts,
  Montserrat_400Regular,
} from "@expo-google-fonts/montserrat";
import { MessageCircleOff } from "lucide-react-native";
import { useTheme } from "@/utils/useTheme";
import EmptyState from "@/components/EmptyState";

export default function MessagesScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [spaceGroteskLoaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
  });

  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
  });

  if (!spaceGroteskLoaded || !montserratLoaded) {
    return null;
  }

  // Empty state - no messages yet
  const messages = [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colors.statusBarStyle} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 80,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 24, marginBottom: 32 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk_600SemiBold",
              fontSize: 28,
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Messages
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: colors.textSecondary,
            }}
          >
            Your conversations
          </Text>
        </View>

        {messages.length === 0 ? (
          <EmptyState
            icon={MessageCircleOff}
            title="No Messages Yet"
            description="Start a conversation by messaging a rental owner"
            onButtonPress={() => {}}
            buttonText="Find Rentals"
          />
        ) : (
          messages.map((message) => (
            <TouchableOpacity
              key={message.id}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: colors.border,
                marginHorizontal: 24,
                marginBottom: 12,
                padding: 16,
                flexDirection: "row",
              }}
            >
              {message.image && (
                <Image
                  source={{ uri: message.image }}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    marginRight: 12,
                  }}
                  contentFit="cover"
                />
              )}
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_500Medium",
                    fontSize: 14,
                    color: colors.text,
                    marginBottom: 4,
                  }}
                >
                  {message.name}
                </Text>
                <Text
                  style={{
                    fontFamily: "Montserrat_400Regular",
                    fontSize: 12,
                    color: colors.textSecondary,
                  }}
                  numberOfLines={1}
                >
                  {message.lastMessage}
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 11,
                  color: colors.textTertiary,
                }}
              >
                {message.time}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}
