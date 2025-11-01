import React, { useState } from "react";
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
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
} from "@expo-google-fonts/space-grotesk";
import {
  useFonts as useMontserratFonts,
  Montserrat_400Regular,
} from "@expo-google-fonts/montserrat";
import { Edit2, LogOut, Star } from "lucide-react-native";
import { useAuth } from "@/utils/auth/useAuth";
import { useTheme } from "@/utils/useTheme";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { signOut } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");

  const [spaceGroteskLoaded] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
  });

  const [montserratLoaded] = useMontserratFonts({
    Montserrat_400Regular,
  });

  // Fetch user profile
  const { data: profileData, refetch } = useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const response = await fetch("/api/user/profile");
      if (!response.ok) throw new Error("Failed to fetch profile");
      return response.json();
    },
  });

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || profileData.user.name,
          bio,
          phone,
        }),
      });
      if (!response.ok) throw new Error("Failed to update profile");
      return response.json();
    },
    onSuccess: () => {
      refetch();
      setIsEditing(false);
    },
  });

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/", redirect: true });
  };

  if (!spaceGroteskLoaded || !montserratLoaded || !profileData) {
    return null;
  }

  const user = profileData.user;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={colors.statusBarStyle} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 80,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ marginBottom: 32, alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk_600SemiBold",
              fontSize: 28,
              color: colors.text,
              marginBottom: 24,
            }}
          >
            Profile
          </Text>

          {/* Avatar */}
          {user.image && (
            <Image
              source={{ uri: user.image }}
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                marginBottom: 16,
              }}
              contentFit="cover"
            />
          )}

          {/* User Info */}
          <Text
            style={{
              fontFamily: "SpaceGrotesk_600SemiBold",
              fontSize: 22,
              color: colors.text,
              marginBottom: 4,
            }}
          >
            {user.name}
          </Text>

          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.textSecondary,
              marginBottom: 16,
            }}
          >
            {user.email}
          </Text>

          {/* Rating */}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Star color={colors.rating} size={16} fill={colors.rating} />
            <Text
              style={{
                fontFamily: "SpaceGrotesk_500Medium",
                fontSize: 14,
                color: colors.text,
                marginLeft: 6,
              }}
            >
              {user.rating} ({user.total_reviews} reviews)
            </Text>
          </View>
        </View>

        {/* Edit Form */}
        {isEditing ? (
          <>
            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk_500Medium",
                  fontSize: 14,
                  color: colors.text,
                  marginBottom: 8,
                }}
              >
                Name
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
                placeholder="Your name"
                placeholderTextColor={colors.textTertiary}
                value={name || user.name}
                onChangeText={setName}
              />
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk_500Medium",
                  fontSize: 14,
                  color: colors.text,
                  marginBottom: 8,
                }}
              >
                Bio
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
                placeholder="Tell us about yourself"
                placeholderTextColor={colors.textTertiary}
                value={bio || user.bio || ""}
                onChangeText={setBio}
                multiline
              />
            </View>

            <View style={{ marginBottom: 20 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk_500Medium",
                  fontSize: 14,
                  color: colors.text,
                  marginBottom: 8,
                }}
              >
                Phone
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
                placeholder="Your phone number"
                placeholderTextColor={colors.textTertiary}
                value={phone || user.phone || ""}
                onChangeText={setPhone}
              />
            </View>

            {/* Action Buttons */}
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: colors.primary,
                  paddingVertical: 12,
                  borderRadius: 12,
                  alignItems: "center",
                }}
                onPress={() => updateProfile.mutate()}
                disabled={updateProfile.isPending}
              >
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_500Medium",
                    fontSize: 14,
                    color: colors.primaryText,
                  }}
                >
                  {updateProfile.isPending ? "Saving..." : "Save"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingVertical: 12,
                  alignItems: "center",
                }}
                onPress={() => setIsEditing(false)}
              >
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk_500Medium",
                    fontSize: 14,
                    color: colors.text,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* User Details */}
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 16,
                marginBottom: 20,
              }}
            >
              {user.bio && (
                <View style={{ marginBottom: 16 }}>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk_500Medium",
                      fontSize: 12,
                      color: colors.textTertiary,
                      marginBottom: 4,
                    }}
                  >
                    BIO
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Montserrat_400Regular",
                      fontSize: 14,
                      color: colors.text,
                    }}
                  >
                    {user.bio}
                  </Text>
                </View>
              )}

              {user.phone && (
                <View>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk_500Medium",
                      fontSize: 12,
                      color: colors.textTertiary,
                      marginBottom: 4,
                    }}
                  >
                    PHONE
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Montserrat_400Regular",
                      fontSize: 14,
                      color: colors.text,
                    }}
                  >
                    {user.phone}
                  </Text>
                </View>
              )}
            </View>

            {/* Edit Button */}
            <TouchableOpacity
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 16,
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 24,
              }}
              onPress={() => setIsEditing(true)}
            >
              <Edit2 color={colors.text} size={18} />
              <Text
                style={{
                  fontFamily: "SpaceGrotesk_500Medium",
                  fontSize: 16,
                  color: colors.text,
                  marginLeft: 12,
                  flex: 1,
                }}
              >
                Edit Profile
              </Text>
            </TouchableOpacity>

            {/* Logout Button */}
            <TouchableOpacity
              style={{
                backgroundColor: colors.error,
                borderRadius: 16,
                padding: 16,
                flexDirection: "row",
                alignItems: "center",
              }}
              onPress={handleLogout}
            >
              <LogOut color={colors.dangerText} size={18} />
              <Text
                style={{
                  fontFamily: "SpaceGrotesk_500Medium",
                  fontSize: 16,
                  color: colors.dangerText,
                  marginLeft: 12,
                  flex: 1,
                }}
              >
                Sign Out
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}
