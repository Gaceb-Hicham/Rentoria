import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
} from "@expo-google-fonts/space-grotesk";
import {
  useFonts as useMontserratFonts,
  Montserrat_400Regular,
} from "@expo-google-fonts/montserrat";
import { BookmarkX, Star, ArrowRight } from "lucide-react-native";
import { router } from "expo-router";
import { useTheme } from "@/utils/useTheme";
import EmptyState from "@/components/EmptyState";

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [spaceGroteskLoaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
  });

  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
  });

  // Fetch saved listings
  const { data: savedData } = useQuery({
    queryKey: ["saved-listings"],
    queryFn: async () => {
      const response = await fetch("/api/saved-listings");
      if (!response.ok) throw new Error("Failed to fetch saved listings");
      return response.json();
    },
  });

  if (!spaceGroteskLoaded || !montserratLoaded) {
    return null;
  }

  const listings = savedData?.listings || [];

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
            Saved
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: colors.textSecondary,
            }}
          >
            Your favourite rentals
          </Text>
        </View>

        {listings.length === 0 ? (
          <EmptyState
            icon={BookmarkX}
            title="No Saved Rentals Yet"
            description="Start exploring and save your favourite rentals here"
            onButtonPress={() => router.push("/(tabs)/")}
            buttonText="Explore"
          />
        ) : (
          listings.map((listing) => (
            <TouchableOpacity
              key={listing.id}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: colors.border,
                marginHorizontal: 24,
                marginBottom: 12,
                padding: 12,
                flexDirection: "row",
              }}
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/listing-details",
                  params: { id: listing.id },
                })
              }
            >
              {/* Image */}
              {listing.images && listing.images[0] && (
                <Image
                  source={{ uri: listing.images[0] }}
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: 12,
                    marginRight: 12,
                  }}
                  contentFit="cover"
                />
              )}

              {/* Content */}
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_500Medium",
                    fontSize: 14,
                    color: colors.text,
                    marginBottom: 4,
                  }}
                >
                  {listing.title_en}
                </Text>

                {/* Rating */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <Star color={colors.rating} size={12} fill={colors.rating} />
                  <Text
                    style={{
                      fontFamily: "Montserrat_400Regular",
                      fontSize: 11,
                      color: colors.text,
                      marginLeft: 4,
                    }}
                  >
                    {listing.rating}
                  </Text>
                </View>

                {/* Price */}
                <View style={{ flexDirection: "row", alignItems: "baseline" }}>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk_500Medium",
                      fontSize: 14,
                      color: colors.text,
                    }}
                  >
                    ${listing.price_per_day}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Montserrat_400Regular",
                      fontSize: 11,
                      color: colors.textSecondary,
                      marginLeft: 2,
                    }}
                  >
                    /day
                  </Text>
                </View>
              </View>

              <ArrowRight color={colors.textTertiary} size={16} />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}
