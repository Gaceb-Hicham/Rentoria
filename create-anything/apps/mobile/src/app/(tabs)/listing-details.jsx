import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
} from "@expo-google-fonts/montserrat";
import {
  ChevronLeft,
  Share,
  Star,
  Users,
  MessageCircle,
  Phone,
  MapPin,
} from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/utils/useTheme";
import Carousel from "react-native-reanimated-carousel";

const { width: screenWidth } = Dimensions.get("window");

export default function ListingDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const { colors } = useTheme();
  const [activeSlide, setActiveSlide] = useState(0);

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_600SemiBold,
  });

  const { data: listingData } = useQuery({
    queryKey: ["listing", id],
    queryFn: async () => {
      const response = await fetch(`/api/listings/${id}`);
      if (!response.ok) throw new Error("Failed to fetch listing");
      return response.json();
    },
  });

  if (!fontsLoaded || !listingData) {
    return null;
  }

  const listing = listingData.listing;
  const images = listing.images || [];

  const renderCarouselItem = ({ item }) => (
    <View
      style={{
        width: screenWidth,
        height: 250,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Image
        source={{ uri: item }}
        style={{
          width: screenWidth - 48,
          height: 250,
          borderRadius: 20,
        }}
        contentFit="cover"
      />
    </View>
  );

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.emptyState }}>
      <StatusBar style={colors.statusBarStyle} />

      {/* Fixed Header */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: insets.top + 16,
          paddingHorizontal: 24,
          paddingBottom: 16,
        }}
      >
        <TouchableOpacity
          style={{
            width: 44,
            height: 44,
            backgroundColor: colors.surface,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: colors.borderLight,
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={handleBack}
        >
          <ChevronLeft color={colors.icon} size={20} />
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            width: 44,
            height: 44,
            backgroundColor: colors.surface,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: colors.borderLight,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Share color={colors.icon} size={20} />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View
        style={{
          flex: 1,
          backgroundColor: colors.surface,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          paddingHorizontal: 24,
          marginTop: insets.top + 76,
        }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 24,
              color: colors.text,
              marginBottom: 12,
            }}
          >
            {listing.title_en}
          </Text>

          {/* Rating */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <Star color={colors.rating} size={16} fill={colors.rating} />
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 16,
                color: colors.text,
                marginLeft: 6,
                marginRight: 8,
              }}
            >
              {listing.rating}
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 16,
                color: colors.textSecondary,
              }}
            >
              ({listing.total_reviews} Reviews)
            </Text>
          </View>

          {/* Image Carousel */}
          {images.length > 0 && (
            <View style={{ marginBottom: 20, marginHorizontal: -24 }}>
              <Carousel
                data={images}
                renderItem={renderCarouselItem}
                width={screenWidth}
                height={250}
                onSnapToItem={setActiveSlide}
                pagingEnabled={true}
                snapEnabled={true}
                mode="parallax"
                modeConfig={{
                  parallaxScrollingScale: 0.9,
                  parallaxScrollingOffset: 50,
                }}
                style={{ width: screenWidth }}
              />

              {/* Pagination Dots */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 16,
                }}
              >
                {images.map((_, index) => (
                  <View
                    key={index}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor:
                        index === activeSlide
                          ? colors.text
                          : colors.textTertiary,
                      marginHorizontal: 4,
                    }}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 18,
                color: colors.text,
                marginBottom: 12,
              }}
            >
              About
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.textSecondary,
                lineHeight: 20,
              }}
            >
              {listing.description_en || "No description available"}
            </Text>
          </View>

          {/* Location */}
          {listing.location && (
            <View style={{ marginBottom: 20 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <MapPin color={colors.textSecondary} size={18} />
                <Text
                  style={{
                    fontFamily: "Montserrat_600SemiBold",
                    fontSize: 16,
                    color: colors.text,
                    marginLeft: 8,
                  }}
                >
                  Location
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 14,
                  color: colors.textSecondary,
                  marginLeft: 26,
                }}
              >
                {listing.location}
              </Text>
            </View>
          )}

          {/* Owner Section */}
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 18,
                color: colors.text,
                marginBottom: 16,
              }}
            >
              Owner
            </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
              >
                {listing.owner_image && (
                  <Image
                    source={{ uri: listing.owner_image }}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      marginRight: 12,
                    }}
                    contentFit="cover"
                  />
                )}
                <View>
                  <Text
                    style={{
                      fontFamily: "Montserrat_600SemiBold",
                      fontSize: 14,
                      color: colors.text,
                    }}
                  >
                    {listing.owner_name}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Star
                      color={colors.rating}
                      size={12}
                      fill={colors.rating}
                    />
                    <Text
                      style={{
                        fontFamily: "Montserrat_400Regular",
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginLeft: 4,
                      }}
                    >
                      {listing.owner_rating}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={{ flexDirection: "row" }}>
                <TouchableOpacity
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: colors.surface,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: colors.borderLight,
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: 12,
                  }}
                >
                  <MessageCircle color={colors.icon} size={18} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: colors.surface,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: colors.borderLight,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Phone color={colors.icon} size={18} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Sticky Bottom Action Bar */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: colors.surface,
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
            borderTopWidth: 1,
            borderTopColor: colors.borderLight,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Price */}
          <View style={{ flexDirection: "row", alignItems: "baseline" }}>
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 24,
                color: colors.text,
              }}
            >
              ${listing.price_per_day}
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.textSecondary,
                marginLeft: 4,
              }}
            >
              /Day
            </Text>
          </View>

          {/* Book Now Button */}
          <TouchableOpacity
            style={{
              backgroundColor: colors.primary,
              paddingHorizontal: 32,
              paddingVertical: 16,
              borderRadius: 20,
            }}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/booking",
                params: { listingId: id },
              })
            }
          >
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 16,
                color: colors.primaryText,
              }}
            >
              Book Now
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
