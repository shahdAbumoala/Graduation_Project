import React from "react";
import { Stack } from "expo-router";

export default function DashboardLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            {/* كل الشاشات داخل (dashboard) ما رح يبين عندها الهيدر */}
        </Stack>
    );
}
