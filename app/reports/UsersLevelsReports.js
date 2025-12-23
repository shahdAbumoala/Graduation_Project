import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useUsersLevels } from "../../hooks/reports/useUsersLevels";

const LEVELS = ["Bronze", "Silver", "Gold"];

export default function UsersLevelsReport() {
  const {
    levelsSummary,
    users,
    fetchLevelsSummary,
    fetchUsersByLevel
  } = useUsersLevels();

  const [selectedLevel, setSelectedLevel] = useState("Gold");
  const [search, setSearch] = useState("");

// fetch the data
  useEffect(() => {
    fetchLevelsSummary();
    fetchUsersByLevel(selectedLevel);
  }, [fetchLevelsSummary, fetchUsersByLevel, selectedLevel]);

  const filteredUsers = users
    .filter(
      u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.points - a.points);

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 30 }}>

      {/* SUMMARY CARD */}
      <View style={styles.statsRow}>
        {LEVELS.map(level => (
          <View
            key={level}
            style={[
              styles.levelCard,
              selectedLevel === level && styles.activeLevelCard
            ]}
          >
            <Ionicons
              name={
                level === "Gold"
                  ? "star"
                  : level === "Silver"
                  ? "ribbon"
                  : "trophy"
              }
              size={26}
              color={
                level === "Gold"
                  ? "#F2B705"
                  : level === "Silver"
                  ? "#94A3B8"
                  : "#E07A5F"
              }
            />
            <Text style={styles.levelName}>{level}</Text>
            <Text style={styles.levelValue}>
              {levelsSummary[level] ?? 0}
            </Text>
          </View>
        ))}
      </View>

      {/* LEVEL FILTER BUTTONS */}
      <View style={styles.filterRow}>
        {LEVELS.map(level => (
          <Text
            key={level}
            onPress={() => setSelectedLevel(level)}
            style={[
              styles.filterBtn,
              selectedLevel === level && styles.activeFilter
            ]}
          >
            {level}
          </Text>
        ))}
      </View>

      {/* SEARCH */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#6B7280" />
        <TextInput
          placeholder="Search users..."
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
      </View>

      {/* USERS TABLE */}
      <View style={styles.table}>
        {/* header */}
        <View style={[styles.row, styles.headerRow]}>
          <Text style={styles.rank}>#</Text>
          <Text style={styles.name}>Name</Text>
          <Text style={styles.email}>Email</Text>
          <Text style={styles.points}>Pts</Text>
        </View>

        {filteredUsers.length === 0 && (
          <View style={styles.row}>
            <Text style={{ color: "#6B7280" }}>
              No users found
            </Text>
          </View>
        )}

        {filteredUsers.map((u, index) => (
          <View
            key={u.id}
            style={[
              styles.row,
              index < 10 && styles.topTenRow
            ]}
          >
            <Text style={styles.rank}>{index + 1}</Text>
            <Text style={styles.name}>{u.name}</Text>
            <Text style={styles.email}>{u.email}</Text>
            <Text style={styles.points}>{u.points}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#F6F7FB",
    paddingHorizontal: 16
  },

  // summery card
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20
  },
  levelCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  activeLevelCard: {
    borderColor: "#F2B705",
    borderWidth: 2
  },
  levelName: {
    marginTop: 8,
    fontWeight: "600"
  },
  levelValue: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 6
  },

  // filter
  filterRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14
  },
  filterBtn: {
    flex: 1,
    textAlign: "center",
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  activeFilter: {
    backgroundColor: "#111827",
    color: "#fff"
  },

  // search
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16
  },
  searchInput: {
    marginLeft: 8,
    flex: 1
  },

  // table
  table: {
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB"
  },
  row: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 10
  },
  headerRow: {
    backgroundColor: "#F9FAFB"
  },
  topTenRow: {
    backgroundColor: "#FEFCE8"
  },
  rank: {
    width: 30,
    fontWeight: "700"
  },
  name: {
    flex: 2,
    fontWeight: "600"
  },
  email: {
    flex: 3,
    color: "#374151"
  },
  points: {
    width: 60,
    textAlign: "right",
    fontWeight: "700",
    color: "#D97706"
  }
});