import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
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
import { Star, MapPin, Heart } from "lucide-react-native";
import { router } from "expo-router";
import { useTheme } from "@/utils/useTheme";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const [spaceGroteskLoaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
  });

  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
  });

  // Fetch listings
  const {
    data: listingsData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["listings"],
    queryFn: async () => {
      const response = await fetch("/api/listings?limit=10");
      if (!response.ok) throw new Error("Failed to fetch listings");
      return response.json();
    },
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Failed to fetch categories");
      return response.json();
    },
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch().then(() => setRefreshing(false));
  }, [refetch]);

  if (!spaceGroteskLoaded || !montserratLoaded) {
    return null;
  }

  const categories = categoriesData?.categories || [];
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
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
            Explore
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: colors.textSecondary,
            }}
          >
            Find your perfect rental
          </Text>
        </View>

        {/* Categories Section */}
        <View style={{ marginBottom: 32 }}>
          <View style={{ paddingHorizontal: 24, marginBottom: 16 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk_500Medium",
                fontSize: 18,
                color: colors.text,
              }}
            >
              Categories
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, paddingRight: 24 }}
            style={{ flexGrow: 0 }}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                  padding: 16,
                  marginRight: 12,
                  minWidth: 100,
                  alignItems: "center",
                }}
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/search",
                    params: { categoryId: category.id },
                  })
                }
              >
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_500Medium",
                    fontSize: 14,
                    color: colors.text,
                    textAlign: "center",
                  }}
                >
                  {category.name_en}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Recommended Section */}
        <View>
          <View style={{ paddingHorizontal: 24, marginBottom: 16 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk_500Medium",
                fontSize: 18,
                color: colors.text,
              }}
            >
              Recommended
            </Text>
          </View>
          {listings.map((listing) => (
            <TouchableOpacity
              key={listing.id}
              style={{
                backgroundColor: colors.surface,
                borderRadius: 24,
                borderWidth: 1,
                borderColor: colors.border,
                marginHorizontal: 24,
                marginBottom: 16,
                overflow: "hidden",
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
                  style={{ width: "100%", height: 200 }}
                  contentFit="cover"
                />
              )}

              {/* Content */}
              <View style={{ padding: 16 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_500Medium",
                    fontSize: 16,
                    color: colors.text,
                    marginBottom: 8,
                  }}
                >
                  {listing.title_en}
                </Text>

                {/* Rating */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <Star color={colors.rating} size={14} fill={colors.rating} />
                  <Text
                    style={{
                      fontFamily: "Montserrat_400Regular",
                      fontSize: 12,
                      color: colors.text,
                      marginLeft: 4,
                    }}
                  >
                    {listing.rating} ({listing.total_reviews})
                  </Text>
                </View>

                {/* Location */}
                {listing.location && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <MapPin color={colors.textSecondary} size={12} />
                    <Text
                      style={{
                        fontFamily: "Montserrat_400Regular",
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginLeft: 4,
                      }}
                    >
                      {listing.location}
                    </Text>
                  </View>
                )}

                {/* Price */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View>
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk_600SemiBold",
                        fontSize: 18,
                        color: colors.text,
                      }}
                    >
                      ${listing.price_per_day}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Montserrat_400Regular",
                        fontSize: 12,
                        color: colors.textSecondary,
                      }}
                    >
                      /day
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      borderWidth: 1,
                      borderColor: colors.border,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Heart color={colors.textSecondary} size={20} />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
