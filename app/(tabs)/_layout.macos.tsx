import { Ionicons } from "@expo/vector-icons";
import { Redirect, Slot, usePathname, useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../lib/auth";

/**
 * macOS variant of the (tabs) layout — Metro resolves this file instead
 * of _layout.tsx for platform === 'macos'; iOS/Android/web are
 * untouched.
 *
 * NativeTabs (the OS tab bar / iOS 26 Liquid Glass capsule) is
 * iOS/Android-only and has no macOS renderer, so the desktop window
 * gets a plain left SIDEBAR instead: the same five tabs, same labels,
 * rendered as a vertical nav next to the matched screen (<Slot />).
 * Navigation goes through the router with the same group hrefs the
 * rest of the app already uses (see TARGET_ROUTES in app/_layout.tsx).
 *
 * The session guard is identical to _layout.tsx: the tabs exist ONLY
 * behind a real signed-in session; anything else is bounced to
 * onboarding, and the loading state renders the black backdrop.
 */

interface TabDef {
  href: string;
  match: (pathname: string) => boolean;
  label: string;
  ion: { focused: keyof typeof Ionicons.glyphMap; outline: keyof typeof Ionicons.glyphMap };
}

const TABS: TabDef[] = [
  {
    href: "/(tabs)",
    match: (p) => p === "/" || p === "/index",
    label: "Home",
    ion: { focused: "home", outline: "home-outline" },
  },
  {
    href: "/(tabs)/earn",
    match: (p) => p.startsWith("/earn"),
    label: "Earn",
    ion: { focused: "star", outline: "star-outline" },
  },
  {
    href: "/(tabs)/rewards",
    match: (p) => p.startsWith("/rewards"),
    label: "Rewards",
    ion: { focused: "gift", outline: "gift-outline" },
  },
  {
    href: "/(tabs)/refer",
    match: (p) => p.startsWith("/refer"),
    label: "Refer",
    ion: { focused: "people", outline: "people-outline" },
  },
  {
    href: "/(tabs)/profile",
    match: (p) => p.startsWith("/profile"),
    label: "Profile",
    ion: { focused: "person-circle", outline: "person-circle-outline" },
  },
];

export default function TabsLayoutMacOS() {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (status === "loading") {
    return <View style={{ flex: 1, backgroundColor: "#000000" }} />;
  }
  if (status !== "signedIn") {
    return <Redirect href="/onboarding" />;
  }

  return (
    <View style={styles.root}>
      <View style={styles.sidebar}>
        <Text style={styles.brand}>BeaTrackFam Rewards</Text>
        {TABS.map((tab) => {
          const focused = tab.match(pathname);
          return (
            <Pressable
              key={tab.href}
              onPress={() => router.navigate(tab.href as never)}
              style={[styles.item, focused && styles.itemActive]}
            >
              <Ionicons
                name={focused ? tab.ion.focused : tab.ion.outline}
                size={19}
                color={focused ? "#ffffff" : "#666666"}
              />
              <Text style={[styles.label, focused && styles.labelActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.content}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row", backgroundColor: "#000000" },
  sidebar: {
    width: 216,
    backgroundColor: "#0a0a0a",
    borderRightColor: "#222222",
    borderRightWidth: 1,
    paddingTop: 28,
    paddingHorizontal: 12,
    gap: 4,
  },
  brand: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingBottom: 18,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  itemActive: { backgroundColor: "#1c1c1e" },
  label: { color: "#666666", fontSize: 14, fontWeight: "500" },
  labelActive: { color: "#ffffff", fontWeight: "700" },
  content: { flex: 1, backgroundColor: "#000000" },
});
