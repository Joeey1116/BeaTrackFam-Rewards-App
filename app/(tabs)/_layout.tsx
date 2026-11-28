import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { Redirect, Tabs } from "expo-router";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { useAuth } from "../../lib/auth";

/**
 * Bottom navigation is the OS's OWN tab bar (UITabBar on iOS, the
 * Material navigation bar on Android) instead of a hand-drawn pill.
 * On iOS 26 the system draws it as the floating Liquid Glass capsule —
 * the genuine article, rendered by Apple, not an imitation.
 * (Ported Oct 15, 2026 from the main BeaTrackFam app's proven setup,
 * same expo-router/react-native-screens versions.)
 *
 * Session guard (build 20): the tabs exist ONLY behind a real signed-in
 * session — guest/offline mode was removed entirely. Any route that
 * lands here without one (a stale deep link, a direct navigation, the
 * moment after sign-out or account deletion) is bounced to onboarding,
 * whose only exits are sign-up and sign-in. While the provider is still
 * restoring the session, render the black backdrop instead of flashing
 * either the tabs or a redirect.
 */
interface TabDef {
  name: string;
  label: string;
  title: string;
  ion: { focused: keyof typeof Ionicons.glyphMap; outline: keyof typeof Ionicons.glyphMap };
}

const TABS: TabDef[] = [
  { name: "index", label: "Home", title: "Home", ion: { focused: "home", outline: "home-outline" } },
  { name: "earn", label: "Earn", title: "Earn", ion: { focused: "star", outline: "star-outline" } },
  { name: "rewards", label: "Rewards", title: "Rewards", ion: { focused: "gift", outline: "gift-outline" } },
  { name: "refer", label: "Refer", title: "Refer", ion: { focused: "people", outline: "people-outline" } },
  { name: "profile", label: "Profile", title: "Profile", ion: { focused: "person-circle", outline: "person-circle-outline" } },
];

/* ------------------------------------------------------------------ */
/* tvOS JS tab bar (mirrors the Flight Journal tvOS pilot)             */
/* ------------------------------------------------------------------ */

interface TvBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: {
    emit: (e: { type: string; target: string; canPreventDefault: boolean }) => {
      defaultPrevented: boolean;
    };
    navigate: (name: string) => void;
  };
  insets: { top: number; right: number; bottom: number; left: number };
}

function TvTabBar({ state, navigation, insets }: TvBarProps) {
  const barStyle: ViewStyle = {
    paddingBottom: Math.max(insets.bottom, 8),
  };
  return (
    <View style={[styles.tvBar, barStyle]}>
      {state.routes.map((route, i) => {
        const def = TABS.find((t) => t.name === route.name) ?? TABS[0];
        const focused = state.index === i;
        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={styles.tvTab}>
            <Ionicons
              name={focused ? def.ion.focused : def.ion.outline}
              size={22}
              color={focused ? "#ffffff" : "#666666"}
            />
            <Text style={[styles.tvLabel, focused && styles.tvLabelActive]}>{def.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TvTabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TvTabBar {...(props as unknown as TvBarProps)} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: "#000000" },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title }} />
      ))}
    </Tabs>
  );
}

export default function TabsLayout() {
  const { status } = useAuth();

  if (status === "loading") {
    return <View style={{ flex: 1, backgroundColor: "#000000" }} />;
  }
  if (status !== "signedIn") {
    return <Redirect href="/onboarding" />;
  }

  // tvOS rollout (Nov 27, 2026): NativeTabs (Liquid Glass UITabBar) is not
  // the tvOS navigation model — Apple TV needs a focus-driven bar the
  // Siri Remote can move through. The JS Tabs bar above is built from
  // Pressables, which the react-native-tvos fork makes focusable with
  // native focus events, so the same five tabs render and are reachable
  // by remote. iOS/Android never take this branch (Platform.isTV is
  // false there); the NativeTabs return below is untouched.
  if ((Platform as unknown as { isTV?: boolean }).isTV) {
    return <TvTabsLayout />;
  }

  return (
    <NativeTabs
      tintColor="#ffffff"
      iconColor={{ default: "#666666", selected: "#ffffff" }}
      labelStyle={{
        default: { color: "#666666", fontWeight: "500" },
        selected: { color: "#ffffff", fontWeight: "700" },
      }}
    >
      <NativeTabs.Trigger
        name="index"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="earn"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Earn</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "star", selected: "star.fill" }}
          md="star"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="rewards"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Rewards</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "gift", selected: "gift.fill" }}
          md="redeem"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="refer"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Refer</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "person.2", selected: "person.2.fill" }}
          md="group"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="profile"
        contentStyle={{ backgroundColor: "#000000" }}
        disableTransparentOnScrollEdge
      >
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "person.crop.circle",
            selected: "person.crop.circle.fill",
          }}
          md="person"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

const styles = StyleSheet.create({
  tvBar: {
    flexDirection: "row",
    backgroundColor: "#000000",
    borderTopColor: "#222222",
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  tvTab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, paddingVertical: 2 },
  tvLabel: { color: "#666666", fontSize: 10, fontWeight: "500" },
  tvLabelActive: { color: "#ffffff", fontWeight: "700" },
});
