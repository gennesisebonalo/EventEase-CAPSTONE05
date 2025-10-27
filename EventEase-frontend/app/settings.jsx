import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, ScrollView, Switch, TextInput, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "@/constants/axios";
import { useTheme } from "../assets/components/theme-provider";

export default function Settings() {
  const { darkMode, setDarkMode, colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [prefs, setPrefs] = useState({
    notifications: {
      eventReminders: true,
      announcements: true,
    },
    privacy: {
      showEmail: true,
    },
    theme: {
      darkMode: false,
    },
  });

  const [feedback, setFeedback] = useState({ rating: 0, comment: "" });
  const [user, setUser] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem("settings_prefs");
        if (stored) setPrefs(JSON.parse(stored));
        const u = await AsyncStorage.getItem("user");
        if (u) setUser(JSON.parse(u));
      } catch (e) {}
    };
    load();
  }, []);

  const savePrefs = async (next) => {
    try {
      const merged = typeof next === "function" ? next(prefs) : next;
      setPrefs(merged);
      await AsyncStorage.setItem("settings_prefs", JSON.stringify(merged));
      Alert.alert("Saved", "Your settings have been updated.");
    } catch (e) {
      Alert.alert("Error", "Failed to save settings.");
    }
  };

  const submitFeedback = async () => {
    if (!feedback.rating) {
      Alert.alert("Rate the app", "Please select a star rating.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/api/feedback", {
        user_id: user?.id ?? null,
        rating: feedback.rating,
        comment: feedback.comment,
      });
      setFeedback({ rating: 0, comment: "" });
      Alert.alert("Thank you!", "Your feedback was submitted.");
    } catch (e) {
      try {
        const offline = (await AsyncStorage.getItem("pending_feedback")) || "[]";
        const arr = JSON.parse(offline);
        arr.push({ ...feedback, user_id: user?.id ?? null, at: Date.now() });
        await AsyncStorage.setItem("pending_feedback", JSON.stringify(arr));
        setFeedback({ rating: 0, comment: "" });
        Alert.alert("Saved offline", "No server yet. We'll try again later.");
      } catch (_) {
        Alert.alert("Error", "Couldn't submit feedback.");
      }
    } finally {
      setLoading(false);
    }
  };

  const Star = ({ index }) => (
    <TouchableOpacity
      onPress={() => setFeedback((f) => ({ ...f, rating: index }))}
      style={{ padding: 4 }}
    >
      <Ionicons
        name={feedback.rating >= index ? "star" : "star-outline"}
        size={28}
        color={feedback.rating >= index ? "#F5C518" : "#999"}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.headerBg }}>
      <View
        style={{
          padding: 16,
          backgroundColor: colors.headerBg,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 24, fontWeight: "bold", color: colors.headerText }}>
          Settings
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: colors.card,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
        }}
      >
        <ScrollView style={{ padding: 16 }}>
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8, color: colors.text }}>
              Account
            </Text>
            <View style={{ backgroundColor: colors.surface, padding: 16, borderRadius: 12 }}>
              <Text style={{ fontSize: 14, color: colors.text, opacity: 0.7 }}>Name</Text>
              <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 8, color: colors.text }}>
                {user?.name || "—"}
              </Text>
              <Text style={{ fontSize: 14, color: colors.text, opacity: 0.7 }}>Email</Text>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>{user?.email || "—"}</Text>
              <View style={{ height: 12 }} />
              <TouchableOpacity
                onPress={() => Alert.alert("Edit Profile", "Use the Edit Profile screen to update your details.")}
                style={{ backgroundColor: colors.primary, padding: 12, borderRadius: 8, alignItems: "center" }}
              >
                <Text style={{ color: "white", fontWeight: "bold" }}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8, color: colors.text }}>
              Notifications
            </Text>
            <View style={{ backgroundColor: colors.surface, padding: 16, borderRadius: 12, gap: 16 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 16, color: colors.text }}>Event reminders</Text>
                <Switch
                  value={prefs.notifications.eventReminders}
                  onValueChange={(v) => savePrefs((p) => ({
                    ...p,
                    notifications: { ...p.notifications, eventReminders: v },
                  }))}
                />
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 16, color: colors.text }}>Announcements</Text>
                <Switch
                  value={prefs.notifications.announcements}
                  onValueChange={(v) => savePrefs((p) => ({
                    ...p,
                    notifications: { ...p.notifications, announcements: v },
                  }))}
                />
              </View>
            </View>
          </View>

          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8, color: colors.text }}>
              Privacy
            </Text>
            <View style={{ backgroundColor: colors.surface, padding: 16, borderRadius: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 16, color: colors.text }}>Show email on profile</Text>
                <Switch
                  value={prefs.privacy.showEmail}
                  onValueChange={(v) => savePrefs((p) => ({
                    ...p,
                    privacy: { ...p.privacy, showEmail: v },
                  }))}
                />
              </View>
            </View>
          </View>

          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8, color: colors.text }}>
              Appearance
            </Text>
            <View style={{ backgroundColor: colors.surface, padding: 16, borderRadius: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 16, color: colors.text }}>Dark mode</Text>
                <Switch value={darkMode} onValueChange={(v) => setDarkMode(v)} />
              </View>
            </View>
          </View>

          <View style={{ marginBottom: 8 }}>
            <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8, color: colors.text }}>
              Feedback
            </Text>
            <View style={{ backgroundColor: colors.surface, padding: 16, borderRadius: 12 }}>
              <Text style={{ fontSize: 16, marginBottom: 8, color: colors.text }}>Rate your experience</Text>
              <View style={{ flexDirection: "row", marginBottom: 12 }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} index={i} />
                ))}
              </View>
              <TextInput
                placeholder="Any suggestions to improve the app?"
                multiline
                numberOfLines={4}
                value={feedback.comment}
                onChangeText={(t) => setFeedback((f) => ({ ...f, comment: t }))}
                style={{
                  backgroundColor: darkMode ? colors.card : "white",
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 8,
                  padding: 12,
                  minHeight: 90,
                  textAlignVertical: "top",
                  color: colors.text,
                }}
              />
              <View style={{ height: 12 }} />
              <TouchableOpacity
                disabled={loading}
                onPress={submitFeedback}
                style={{ backgroundColor: colors.primary, padding: 12, borderRadius: 8, alignItems: "center", opacity: loading ? 0.7 : 1 }}
              >
                <Text style={{ color: "white", fontWeight: "bold" }}>{loading ? "Submitting..." : "Submit Feedback"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ height: 24 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
