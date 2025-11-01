import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
} from "@expo-google-fonts/space-grotesk";
import {
  useFonts as useMontserratFonts,
  Montserrat_400Regular,
} from "@expo-google-fonts/montserrat";
import { ChevronLeft } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/utils/useTheme";

export default function BookingScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { listingId } = useLocalSearchParams();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");

  const [spaceGroteskLoaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
  });

  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
  });

  // Fetch listing details
  const { data: listingData } = useQuery({
    queryKey: ["listing", listingId],
    queryFn: async () => {
      const response = await fetch(`/api/listings/${listingId}`);
      if (!response.ok) throw new Error("Failed to fetch listing");
      return response.json();
    },
  });

  // Create booking mutation
  const createBooking = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: parseInt(listingId),
          startDate,
          endDate,
          notes,
        }),
      });
      if (!response.ok) throw new Error("Failed to create booking");
      return response.json();
    },
    onSuccess: (data) => {
      router.replace("/(tabs)");
    },
  });

  if (!spaceGroteskLoaded || !montserratLoaded || !listingData) {
    return null;
  }

  const listing = listingData.listing;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  const totalPrice = days > 0 ? days * listing.price_per_day : 0;

  const isValid = startDate && endDate && days > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colors.statusBarStyle} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 24,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft color={colors.text} size={24} />
          </TouchableOpacity>
          <Text
            style={{
              fontFamily: "SpaceGrotesk_600SemiBold",
              fontSize: 24,
              color: colors.text,
              marginLeft: 12,
              flex: 1,
            }}
          >
            Book Rental
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 24,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Listing Info */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            padding: 16,
            marginBottom: 24,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk_500Medium",
              fontSize: 16,
              color: colors.text,
              marginBottom: 4,
            }}
          >
            {listing.title_en}
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.textSecondary,
            }}
          >
            ${listing.price_per_day}/day
          </Text>
        </View>

        {/* Start Date */}
        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk_500Medium",
              fontSize: 14,
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Start Date
          </Text>
          <TextInput
            style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 12,
              color: colors.text,
              fontFamily: "Montserrat_400Regular",
            }}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textTertiary}
            value={startDate}
            onChangeText={setStartDate}
          />
        </View>

        {/* End Date */}
        <View style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk_500Medium",
              fontSize: 14,
              color: colors.text,
              marginBottom: 8,
            }}
          >
            End Date
          </Text>
          <TextInput
            style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 12,
              color: colors.text,
              fontFamily: "Montserrat_400Regular",
            }}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textTertiary}
            value={endDate}
            onChangeText={setEndDate}
          />
        </View>

        {/* Notes */}
        <View style={{ marginBottom: 24 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk_500Medium",
              fontSize: 14,
              color: colors.text,
              marginBottom: 8,
            }}
          >
            Notes (Optional)
          </Text>
          <TextInput
            style={{
              backgroundColor: colors.surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 12,
              color: colors.text,
              fontFamily: "Montserrat_400Regular",
              minHeight: 80,
              textAlignVertical: "top",
            }}
            placeholder="Add any special requests..."
            placeholderTextColor={colors.textTertiary}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        {/* Price Summary */}
        {isValid && (
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: 16,
              borderWidth: 1,
              borderColor: colors.border,
              marginBottom: 24,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 14,
                  color: colors.textSecondary,
                }}
              >
                {days} day{days !== 1 ? "s" : ""} x ${listing.price_per_day}
              </Text>
              <Text
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                  fontSize: 14,
                  color: colors.text,
                }}
              >
                ${(days * listing.price_per_day).toFixed(2)}
              </Text>
            </View>
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: colors.border,
                paddingTop: 12,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_500Medium",
                    fontSize: 16,
                    color: colors.text,
                  }}
                >
                  Total
                </Text>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_600SemiBold",
                    fontSize: 18,
                    color: colors.text,
                  }}
                >
                  ${totalPrice.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Button */}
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
          borderTopColor: colors.border,
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: isValid ? colors.primary : colors.textTertiary,
            paddingVertical: 16,
            borderRadius: 20,
            alignItems: "center",
          }}
          onPress={() => createBooking.mutate()}
          disabled={!isValid || createBooking.isPending}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk_600SemiBold",
              fontSize: 16,
              color: colors.primaryText,
            }}
          >
            {createBooking.isPending ? "Creating..." : "Confirm Booking"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
