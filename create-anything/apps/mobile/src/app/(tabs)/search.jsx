import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from "react-native";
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
import { Star, MapPin, Search as SearchIcon, Heart } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/utils/useTheme";

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { categoryId } = useLocalSearchParams();
  const [searchQuery, setSearchQuery] = useState("");

  const [spaceGroteskLoaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
  });

  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
  });

  // Build query params
  let queryStr = "";
  if (categoryId) queryStr += `?categoryId=${categoryId}`;
  if (searchQuery)
    queryStr += `${queryStr ? "&" : "?"}search=${encodeURIComponent(searchQuery)}`;

  const { data: listingsData } = useQuery({
    queryKey: ["listings", categoryId, searchQuery],
    queryFn: async () => {
      const response = await fetch(`/api/listings${queryStr}`);
      if (!response.ok) throw new Error("Failed to fetch listings");
      return response.json();
    },
  });

  if (!spaceGroteskLoaded || !montserratLoaded) {
    return null;
  }

  const listings = listingsData?.listings || [];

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
        <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk_600SemiBold",
              fontSize: 28,
              color: colors.text,
              marginBottom: 16,
            }}
          >
            Search
          </Text>

          {/* Search Input */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 12,
              height: 48,
            }}
          >
            <SearchIcon color={colors.textSecondary} size={20} />
            <TextInput
              style={{
                flex: 1,
                marginLeft: 8,
                color: colors.text,
                fontFamily: "Montserrat_400Regular",
              }}
              placeholder="Search rentals..."
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Results */}
        {listings.length === 0 ? (
          <View style={{ paddingHorizontal: 24, marginTop: 40 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk_500Medium",
                fontSize: 16,
                color: colors.text,
                textAlign: "center",
              }}
            >
              No listings found
            </Text>
          </View>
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

              <TouchableOpacity
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Heart color={colors.textSecondary} size={16} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}
