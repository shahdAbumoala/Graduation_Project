import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const DropdownWithSearch = ({ label, data, selected, onSelect, placeholder }) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const filtered = data.filter((item) =>
        item.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <View style={{ marginBottom: 15 }}>
            <Text style={styles.label}>{label}</Text>

            {/* Trigger */}
            <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setOpen(!open)}
            >
                <Text style={{ flex: 1 }}>
                    {selected || placeholder}
                </Text>
                <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color="#5B7357" />
            </TouchableOpacity>

            {/* Dropdown */}
            {open && (
                <View style={styles.dropdownArea}>
                    <TextInput
                        placeholder="Search..."
                        value={search}
                        onChangeText={setSearch}
                        style={styles.searchInput}
                    />

                    <FlatList
                        nestedScrollEnabled
                        data={filtered}
                        style={{ maxHeight: 200 }}
                        keyExtractor={(i) => i}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.itemRow}
                                onPress={() => {
                                    onSelect(item);
                                    setOpen(false);
                                }}
                            >
                                <Text>{item}</Text>

                                {selected === item && (
                                    <Ionicons
                                        name="checkmark"
                                        size={18}
                                        color="#5B7357"
                                    />
                                )}
                            </TouchableOpacity>
                        )}
                    />
                </View>
            )}
        </View>
    );
};

export default DropdownWithSearch;

const styles = StyleSheet.create({
    label: {
        fontSize: 15,
        fontWeight: "600",
        color: "#5B7357",
        marginBottom: 6,
    },
    dropdown: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 12,
    },
    dropdownArea: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        marginTop: 5,
        backgroundColor: "#fff",
        paddingBottom: 6,
    },
    searchInput: {
        borderBottomWidth: 1,
        borderColor: "#eee",
        padding: 8,
    },
    itemRow: {
        padding: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottomWidth: 1,
        borderColor: "#f1f1f1",
    },
});
