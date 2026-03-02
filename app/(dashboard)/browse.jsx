import React, { useEffect, useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  Image,
  ActivityIndicator,
  TextInput,
  Keyboard,
  ScrollView,
  Modal,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";
import ThemedViewSecond from "../../components/ThemedViewSecond";
import ThemedHeader from "../../components/ThemedHeader";
import ThemedContent from "../../components/ThemedContent";
import ThemedText from "../../components/ThemedText";
import Spacer from "../../components/Spacer";
import { textStyles } from "../../constants/textStyles";
import { useRouter } from "expo-router";
import { API_URL } from "../../constants/api";
import { useLocalSearchParams } from "expo-router";
import { GOOGLE_API_KEY } from "../../config";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../i18n/LanguageProvider";


export default function Browse() {
  const theme = Colors.light;
  const router = useRouter();
  const params = useLocalSearchParams();
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const isRTL = lang === "ar";

  const [dbCategories, setDbCategories] = useState([]);

  const pickName = (obj) => {
    if (!obj) return "";

    // API returns: name, nameAr (camelCase)
    const ar = obj.nameAr ?? obj.name_ar;
    const en = obj.name ?? obj.name_en;

    return isRTL ? (ar || en || "") : (en || ar || "");
  };

  const MAIN_SLUGS = ["restaurant", "park", "museum", "cafe"];

  const MORE_CATEGORIES = useMemo(() => {
    return (dbCategories || [])
      .filter((c) => c?.slug && !MAIN_SLUGS.includes(c.slug))
      .map((c) => ({
        slug: c.slug,
        label: pickName(c),        // ✅ عربي/إنجليزي حسب اللغة
        icon: "apps-outline",      // مؤقت
      }));
  }, [dbCategories, isRTL]);

  // const fetchCategoriesFromDB = async () => {
  //   try {
  //     const res = await fetch(`${API_URL}/categories`);
  //     // لازم يكون عندك endpoint يرجّع categories (id, slug, name, name_ar)
  //     if (!res.ok) throw new Error("Failed to fetch categories");
  //     const data = await res.json();

  //     console.log("CATEGORIES status:", res.status);
  //     console.log("CATEGORIES raw:", data);

  //     setDbCategories(Array.isArray(data) ? data : (data.categories || []));
  //   } catch (e) {
  //     console.log("fetchCategoriesFromDB error:", e.message);
  //   }
  // };

  const fetchCategoriesFromDB = async () => {
    try {
      const res = await fetch(`${API_URL}/categories`);
      const data = await res.json();

      console.log("CATEGORIES status:", res.status);
      console.log("CATEGORIES raw:", data);

      const arr =
        Array.isArray(data) ? data :
          Array.isArray(data?.categories) ? data.categories :
            Array.isArray(data?.data) ? data.data :
              [];

      console.log("CATEGORIES parsed length:", arr.length);

      setDbCategories(arr);
    } catch (e) {
      console.log("fetchCategoriesFromDB error:", e);
    }
  };

  const cityParam =
    typeof params.city === "string"
      ? params.city
      : Array.isArray(params.city)
        ? params.city[0]
        : null;

  const buildGooglePhotoUrl = (photoRef, maxWidth = 400) => {
    if (!photoRef) return null;

    // ✅ NEW Places API v1 format: "places/.../photos/..."
    if (photoRef.startsWith("places/")) {
      // This returns an image (or a redirect to the image)
      return `https://places.googleapis.com/v1/${photoRef}/media?maxWidthPx=${maxWidth}&key=${GOOGLE_API_KEY}`;
    }

    // ✅ OLD Places API format: just the "AcnlK..." photoreference
    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photoreference=${encodeURIComponent(
      photoRef
    )}&key=${GOOGLE_API_KEY}`;
  };

  const getLocationImage = (loc) => {
    if (!loc) return null;

    if (loc.photo_source === "admin" && loc.photo_url) {
      // make sure it's https (http can appear blank on Android)
      const safeUrl = loc.photo_url.startsWith("http://")
        ? loc.photo_url.replace("http://", "https://")
        : loc.photo_url;

      return { uri: safeUrl };
    }

    if (loc.photo_source === "google" && loc.photo_reference) {
      const uri = buildGooglePhotoUrl(loc.photo_reference, 400);
      return uri ? { uri } : null;
    }

    return null;
  };


  // ---- Search / selection ----
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);

  // ---- Cities dropdown (DB) ----
  const [cities, setCities] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);

  // ---- Selected city ----
  const [selectedCity, setSelectedCity] = useState(null);

  // ---- Sections from DB ----
  // { restaurants: [], parks: [], museums: [], cafes: [], other: [] }
  const [sections, setSections] = useState({
    restaurants: [],
    parks: [],
    museums: [],
    cafes: [],
    other: [],
  });

  const [loading, setLoading] = useState(false);

  // ---- Category filter ----
  // null | "restaurants" | "parks" | "museums" | "cafes" | "other"
  const [selectedCategory, setSelectedCategory] = useState(null);

  // ---- More modal ----
  const [showMoreModal, setShowMoreModal] = useState(false);

  const [didRestoreCity, setDidRestoreCity] = useState(false);


  // ✅ 4 main categories (UI)
  // const categories = [
  //   { id: "restaurant", label: "Restaurants", icon: "restaurant-outline", key: "restaurants" },
  //   { id: "parks", label: "Parks", icon: "leaf-outline", key: "parks" },
  //   { id: "museums", label: "Museums", icon: "business-outline", key: "museums" },
  //   { id: "cafes", label: "Cafes", icon: "cafe-outline", key: "cafes" },
  // ];
  // const categories = [
  //   { id: "restaurant", labelKey: "cat_restaurants", icon: "restaurant-outline", key: "restaurants" },
  //   { id: "parks", labelKey: "cat_parks", icon: "leaf-outline", key: "parks" },
  //   { id: "museums", labelKey: "cat_museums", icon: "business-outline", key: "museums" },
  //   { id: "cafes", labelKey: "cat_cafes", icon: "cafe-outline", key: "cafes" },
  // ];
  const categories = [
    { id: "restaurant", slug: "restaurant", fallback: "Restaurants", icon: "restaurant-outline", key: "restaurants" },
    { id: "parks", slug: "park", fallback: "Parks", icon: "leaf-outline", key: "parks" },
    { id: "museums", slug: "museum", fallback: "Museums", icon: "business-outline", key: "museums" },
    { id: "cafes", slug: "cafe", fallback: "Cafes", icon: "cafe-outline", key: "cafes" },
  ];

  // const titleMap = {
  //   restaurants: "Restaurants",
  //   parks: "Parks",
  //   museums: "Museums",
  //   cafes: "Cafes",
  //   other: "Other",
  // };
  const titleMap = {
    restaurants: "cat_restaurants",
    parks: "cat_parks",
    museums: "cat_museums",
    cafes: "cat_cafes",
    other: "cat_other",
  };

  // Your real slugs (from DB)
  // const ALL_CATEGORIES = [
  //   { slug: "kids_activities", label: "Kids Activities", icon: "happy-outline" },
  //   { slug: "spa", label: "Spa", icon: "flower-outline" },
  //   { slug: "religious", label: "Religious Site", icon: "moon-outline" },
  //   { slug: "museum", label: "Museum", icon: "business-outline" },
  //   { slug: "nightlife", label: "Nightlife", icon: "wine-outline" },
  //   { slug: "historic", label: "Historic Site", icon: "time-outline" },
  //   { slug: "hiking", label: "Hiking & Trails", icon: "walk-outline" },
  //   { slug: "lodging", label: "Lodging", icon: "bed-outline" },
  //   { slug: "beach", label: "Beach", icon: "sunny-outline" },
  //   { slug: "art_gallery", label: "Art Gallery", icon: "color-palette-outline" },
  //   { slug: "market", label: "Market", icon: "basket-outline" },
  //   { slug: "park", label: "Nature & Parks", icon: "leaf-outline" },
  //   { slug: "restaurant", label: "Restaurant", icon: "restaurant-outline" },
  //   { slug: "theater", label: "Theater", icon: "film-outline" },
  //   { slug: "landmark", label: "Landmark", icon: "location-outline" },
  //   { slug: "shopping", label: "Shopping", icon: "bag-outline" },
  //   { slug: "cafe", label: "Cafe", icon: "cafe-outline" },
  //   { slug: "entertainment", label: "Entertainment", icon: "sparkles-outline" },
  //   { slug: "cultural_center", label: "Cultural Center", icon: "people-outline" },
  // ];

  // const MAIN_SLUGS = ["restaurant", "park", "museum", "cafe"];
  // const MORE_CATEGORIES = useMemo(
  //   () => ALL_CATEGORIES.filter((c) => !MAIN_SLUGS.includes(c.slug)),
  //   []
  // );


  // -------------------- Cities from DB --------------------
  const fetchCitiesFromDB = async () => {
    try {
      setCitiesLoading(true);
      const res = await fetch(`${API_URL}/browse/cities`);
      if (!res.ok) throw new Error("Failed to fetch cities");
      const data = await res.json();
      setCities(data);
      setFilteredCities(data);
    } catch (err) {
      console.error("fetchCitiesFromDB error:", err);
      setErrorMsg("Failed to load cities");
    } finally {
      setCitiesLoading(false);
    }
  };

  const handleSearchFocus = async () => {
    setShowCityDropdown(true);
    if (cities.length === 0) {
      await fetchCitiesFromDB();
    } else {
      setFilteredCities(cities);
    }
  };

  const handleSearchTyping = (text) => {
    setSearchQuery(text);
    setShowCityDropdown(true);

    const q = text.trim().toLowerCase();
    if (!q) {
      setFilteredCities(cities);
      return;
    }

    const filtered = cities.filter((c) => {
      const en = (c.name || "").toLowerCase();
      const ar = c.name_ar || "";
      return en.startsWith(q) || ar.startsWith(text.trim());
    });

    setFilteredCities(filtered);
  };

  // -------------------- Fetch city sections from DB --------------------
  const fetchCitySections = async (cityName) => {
    try {
      setLoading(true);
      setErrorMsg(null);

      const res = await fetch(
        `${API_URL}/browse/city-sections?city=${encodeURIComponent(cityName)}&limit=6`
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data?.message || "Failed to load city locations");

      setSections({
        restaurants: data?.sections?.restaurants || [],
        parks: data?.sections?.parks || [],
        museums: data?.sections?.museums || [],
        cafes: data?.sections?.cafes || [],
        other: data?.sections?.other || [],
      });
    } catch (err) {
      console.error("fetchCitySections error:", err);
      setSections({ restaurants: [], parks: [], museums: [], cafes: [], other: [] });
      setErrorMsg(err.message || "Failed to load city locations");
    } finally {
      setLoading(false);
    }
  };

  const handleCitySelect = async (city) => {
    setSelectedCity(city);
    setSearchQuery(city.name);
    setShowCityDropdown(false);
    setSelectedCategory(null);
    setErrorMsg(null);
    Keyboard.dismiss();

    await fetchCitySections(city.name);
  };

  // prevent searching random cities like California:
  const handleSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;

    const match = cities.find(
      (c) => (c.name || "").toLowerCase() === q.toLowerCase() || (c.name_ar || "") === q
    );

    if (!match) {
      setErrorMsg(t("browse_select_city_from_list"));
      setShowCityDropdown(true);
      return;
    }

    await handleCitySelect(match);
  };

  // -------------------- Location press --------------------
  const handlePlacePress = (loc) => {
    router.push({
      pathname: "/DetailsPage",
      params: {
        locationId: loc.id,
        returnTo: "/browse",
        city: selectedCity?.name || "",
      },
    });
  };

  // -------------------- "See all" press --------------------
  const handleSeeAllPress = (sectionKey) => {
    if (!selectedCity) return;

    router.push({
      pathname: "/CategoryResults",
      params: {
        city: selectedCity.name,
        section: sectionKey, // restaurants/parks/museums/cafes/other
        title: titleMap[sectionKey] || sectionKey,
      },
    });
  };

  // -------------------- Category filter logic --------------------
  const handleCategorySelect = (key) => {
    setSelectedCategory((prev) => (prev === key ? null : key));
  };

  const displayedSections = useMemo(() => {
    if (!selectedCategory) return sections;
    return { [selectedCategory]: sections[selectedCategory] || [] };
  }, [sections, selectedCategory]);

  useEffect(() => {
    fetchCitiesFromDB();
    fetchCategoriesFromDB();
  }, []);

  // ✅ Restore city when coming back from CategoryResults
  useEffect(() => {
    if (!cityParam) return;
    if (didRestoreCity) return;
    if (!cities || cities.length === 0) return;

    const match = cities.find(
      (c) =>
        (c.name || "").toLowerCase() === cityParam.toLowerCase() ||
        c.id === cityParam
    );

    if (!match) return;

    setDidRestoreCity(true);
    handleCitySelect(match);

    // ✅ clear params so it won't keep snapping back later
    router.replace("/browse");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityParam, cities, didRestoreCity]);



  const categoryLabelBySlug = (slug, fallback) => {
    const c = dbCategories.find((x) => x.slug === slug);
    if (!c) return fallback || slug;
    return pickName(c);
  };

  // -------------------- Dropdown list  --------------------
  const renderDropdownList = () => {
    if (!showCityDropdown) return null;

    return (
      <View style={styles.dropdown}>
        {citiesLoading ? (
          <ActivityIndicator style={{ padding: 12 }} />
        ) : filteredCities.length === 0 ? (
          <Text style={styles.dropdownEmpty}>{t("browse_city_not_in_palestine")}</Text>
        ) : (
          <ScrollView
            style={{ maxHeight: 220 }}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            {filteredCities.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.dropdownItem,
                  { flexDirection: isRTL ? "row-reverse" : "row" },
                ]}
                onPress={() => handleCitySelect(item)}
              >
                <Ionicons name="location-outline" size={18} color="#4B6A50" />
                <Text style={[styles.dropdownText, { textAlign: isRTL ? "right" : "left" }]}>
                  {item.name}
                  {item.name_ar ? `  •  ${item.name_ar}` : ""}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    );
  };

  // -------------------- More Modal --------------------
  const renderMoreModal = () => (
    <Modal
      visible={showMoreModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowMoreModal(false)}
    >
      <Pressable style={styles.modalBackdrop} onPress={() => setShowMoreModal(false)} />

      <View style={styles.bottomSheet}>
        <View style={[styles.sheetHeader, { flexDirection: isRTL ? "row-reverse" : "row" }]}>
          <Text style={[styles.sheetTitle, { textAlign: isRTL ? "right" : "left" }]}>
            {t("browse_more_categories")}
          </Text>
          <TouchableOpacity onPress={() => setShowMoreModal(false)}>
            <Ionicons name="close" size={22} color="#333" />
          </TouchableOpacity>
        </View>

        {!selectedCity ? (
          <Text style={styles.sheetHint}>{t("browse_select_city_first")}</Text>
        ) : (
          <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
            {MORE_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.slug}
                style={[styles.sheetItem, { flexDirection: isRTL ? "row-reverse" : "row" }]}
                onPress={() => {
                  setShowMoreModal(false);
                  router.push({
                    pathname: "/CategoryResults",
                    params: {
                      city: selectedCity.name,
                      categorySlug: cat.slug,
                      title: cat.label,
                    },
                  });
                }}
              >
                <Ionicons name={cat.icon} size={20} color="#4B6A50" />
                <Text
                  style={[
                    styles.sheetItemText,
                    { textAlign: isRTL ? "right" : "left" },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    </Modal>
  );

  // -------------------- UI --------------------
  return (
    <ThemedViewSecond style={{ flex: 1 }}>
      <ThemedHeader
        showProfile={false}
        showLogo={false}
        headerText={t("browse_header")}
        showSearch={false}
      />

      <ThemedContent scrollable={true} style={{ flex: 1, paddingHorizontal: 16 }}>
        {/* Search Bar + Dropdown */}
        <View style={{ marginTop: 10, marginBottom: 8, zIndex: 10 }}>
          <View style={[styles.searchContainer, { flexDirection: lang === "ar" ? "row-reverse" : "row" }]}>
            <TextInput
              placeholder={t("browse_search_placeholder")}
              placeholderTextColor="#777"
              style={styles.searchInput}
              value={searchQuery}
              onFocus={handleSearchFocus}
              onChangeText={handleSearchTyping}
              onSubmitEditing={() => {
                setShowCityDropdown(false);
                handleSearch();
              }}
            />

            <TouchableOpacity
              style={[
                styles.searchButton,
                { marginLeft: 0, marginRight: 0 },
                lang === "ar" ? { marginRight: 8 } : { marginLeft: 8 },
              ]}
              onPress={() => {
                setShowCityDropdown(false);
                handleSearch();
              }}
            >
              <Ionicons name="search" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {renderDropdownList()}
        </View>

        {/* Categories / Filters */}
        <ThemedText style={[textStyles.title, { color: theme.homeTitle, marginTop: 8 }]}>
          {t("browse_categories")}
        </ThemedText>
        <Spacer />

        <View style={styles.categoryContainer}>
          {categories.map((item) => {
            const isSelected = selectedCategory === item.key;
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.categoryItem,
                  isSelected && { backgroundColor: theme.iconColorFocused },
                ]}
                onPress={() => handleCategorySelect(item.key)}
              >
                <Ionicons
                  name={item.icon}
                  size={28}
                  color={isSelected ? "#fff" : theme.iconColorFocused}
                />
                <Text
                  style={[
                    textStyles.subtitle,
                    {
                      marginTop: 4,
                      color: isSelected ? "#fff" : theme.iconColorFocused,
                    },
                  ]}
                >
                  {categoryLabelBySlug(item.slug, item.fallback)}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* More button (Bottom Sheet) */}
          <TouchableOpacity style={styles.moreItem} onPress={() => setShowMoreModal(true)}>
            <Ionicons name="apps-outline" size={28} color={theme.iconColorFocused} />
            <Text style={[textStyles.subtitle, { marginTop: 4, color: theme.iconColorFocused }]}>
              {t("browse_more")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Empty state hint */}
        {!selectedCity && !loading && !errorMsg ? (
          <Text style={{ color: "#777", textAlign: "center", marginTop: 16 }}>
            {t("browse_select_city_hint")}
          </Text>
        ) : null}

        {loading ? (
          <ActivityIndicator
            size="large"
            color={theme.iconColorFocused}
            style={{ marginTop: 30 }}
          />
        ) : errorMsg ? (
          <Text style={{ color: "red", textAlign: "center", marginVertical: 10 }}>
            {errorMsg}
          </Text>
        ) : (
          <>
            {/* Dynamic sections */}
            {Object.entries(displayedSections).map(([sectionKey, list]) => {
              if (!list || list.length === 0) return null;

              return (
                <View key={sectionKey}>
                  <Spacer size={20} />
                  <ThemedText style={[textStyles.listTitle, { color: theme.homeTitle }]}>
                    {t("browse_top")} {t(titleMap[sectionKey] || "cat_other")}
                  </ThemedText>
                  <Spacer size={10} />

                  <FlatList
                    data={list}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                      const img = getLocationImage(item);
                      return (
                        <TouchableOpacity style={styles.card} onPress={() => handlePlacePress(item)}>
                          <Image
                            source={img || require("../../assets/img/no-image.png")}
                            style={styles.cardImage}
                          />
                          <Text
                            style={[textStyles.subtitle, { color: theme.subText }]}
                            numberOfLines={1}
                          >
                            {item.name}
                          </Text>
                          <Text
                            style={[textStyles.body, { color: theme.placeholderTextColor }]}
                            numberOfLines={1}
                          >
                            ⭐ {item.rating ?? "N/A"}
                          </Text>
                        </TouchableOpacity>
                      );
                    }}
                    ListFooterComponent={
                      <TouchableOpacity
                        style={[styles.card, styles.seeAllCard]}
                        onPress={() => handleSeeAllPress(sectionKey)}
                        activeOpacity={0.85}
                      >
                        <View style={styles.seeAllInner}>
                          <Ionicons
                            name={lang === "ar" ? "arrow-back-circle-outline" : "arrow-forward-circle-outline"}
                            size={36}
                            color="#4B6A50"
                          />
                          <Text style={styles.seeAllText}>{t("browse_see_all")}</Text>
                        </View>
                      </TouchableOpacity>
                    }
                  />
                </View>
              );
            })}
          </>
        )}

        <Spacer size={30} />
      </ThemedContent>

      {renderMoreModal()}
    </ThemedViewSecond>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#4B6A50",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#333",
  },
  searchButton: {
    backgroundColor: "#4B6A50",
    padding: 10,
    borderRadius: 10,
    marginLeft: 8,
  },

  dropdown: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#4B6A50",
    borderRadius: 10,
    marginTop: 6,
    maxHeight: 220,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  dropdownItem: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownText: {
    color: "#333",
    fontSize: 14,
  },
  dropdownEmpty: {
    padding: 12,
    color: "#777",
  },

  categoryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  categoryItem: {
    width: "22%",
    backgroundColor: "#fff",
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom: 12,
  },
  moreItem: {
    width: "22%",
    backgroundColor: "#fff",
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom: 12,
  },

  card: {
    width: 160,
    backgroundColor: "#fff",
    borderRadius: 16,
    marginRight: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  cardImage: {
    width: "100%",
    height: 100,
  },

  // ✅ See all card
  seeAllCard: {
    justifyContent: "center",
    alignItems: "center",
  },
  seeAllInner: {
    height: 100,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  seeAllText: {
    marginTop: 8,
    color: "#4B6A50",
    fontSize: 14,
    fontWeight: "600",
  },

  // ✅ Bottom sheet / modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  bottomSheet: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },
  sheetHint: {
    color: "#777",
    paddingVertical: 12,
    textAlign: "center",
  },
  sheetItem: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  sheetItemText: {
    color: "#333",
    fontSize: 14,
  },
});





// import React, { useEffect, useState } from "react";
// import {
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   FlatList,
//   Image,
//   ActivityIndicator,
//   TextInput,
// } from "react-native";
// import * as Location from "expo-location";
// import { Ionicons } from "@expo/vector-icons";
// import { Colors } from "../../constants/Colors";
// import ThemedViewSecond from "../../components/ThemedViewSecond";
// import ThemedHeader from "../../components/ThemedHeader";
// import ThemedContent from "../../components/ThemedContent";
// import ThemedText from "../../components/ThemedText";
// import Spacer from "../../components/Spacer";
// import { textStyles } from "../../constants/textStyles";
// import { useRouter } from "expo-router";
// import { GOOGLE_API_KEY } from "../../config";

// export default function Browse() {
//   const theme = Colors.light;
//   const router = useRouter();

//   const [location, setLocation] = useState(null);
//   const [places, setPlaces] = useState({});
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [errorMsg, setErrorMsg] = useState(null);
//   const [selectedCategory, setSelectedCategory] = useState(null); // ✅ for filters

//   const categories = [
//     { id: "1", name: "Hotels", icon: "bed-outline", type: "lodging" },
//     { id: "2", name: "Restaurants", icon: "restaurant-outline", type: "restaurant" },
//     { id: "3", name: "Parks", icon: "leaf-outline", type: "park" },
//     { id: "4", name: "Museums", icon: "business-outline", type: "museum" },
//   ];

//   // Get user location once
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== "granted") {
//         setErrorMsg("Location permission denied.");
//         setLoading(false);
//         return;
//       }
//       const loc = await Location.getCurrentPositionAsync({});
//       setLocation(loc.coords);
//     })();
//   }, []);

//   // Fetch nearby places when location updates
//   useEffect(() => {
//     if (location) fetchAllNearbyPlaces(location);
//   }, [location]);

//   const fetchAllNearbyPlaces = async (coords) => {
//     setLoading(true);
//     const results = {};
//     try {
//       for (let cat of categories) {
//         const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${coords.latitude},${coords.longitude}&radius=3000&type=${cat.type}&key=${GOOGLE_API_KEY}`;
//         const res = await fetch(url);
//         const data = await res.json();
//         results[cat.name] = data.results ? data.results.slice(0, 6) : [];
//       }
//       setPlaces(results);
//     } catch (err) {
//       setErrorMsg("Error fetching nearby places");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // // Search a city instead of current location
//   const handleSearch = async () => {
//     if (!searchQuery.trim()) return;
//     try {
//       setLoading(true);
//       const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
//         searchQuery
//       )}&key=${GOOGLE_API_KEY}`;
//       const geoRes = await fetch(geoUrl);
//       const geoJson = await geoRes.json();
//       if (!geoJson.results?.length) {
//         setErrorMsg("City not found");
//         setLoading(false);
//         return;
//       }
//       const loc = geoJson.results[0].geometry.location;
//       setLocation({ latitude: loc.lat, longitude: loc.lng });
//       await fetchAllNearbyPlaces({ latitude: loc.lat, longitude: loc.lng });
//     } catch {
//       setErrorMsg("Search failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handlePlacePress = (place) => {
//     router.push({
//       pathname: "/DetailsPage",
//       params: { placeId: place.place_id },
//     });
//   };

//   // ✅ Filter logic
//   const handleCategorySelect = (categoryName) => {
//     setSelectedCategory((prev) => (prev === categoryName ? null : categoryName));
//   };

//   // ✅ Filtered display data
//   const displayedPlaces = selectedCategory
//     ? { [selectedCategory]: places[selectedCategory] || [] }
//     : places;

//   return (
//     <ThemedViewSecond style={{ flex: 1 }}>
//       {/* ✅ Only ONE Header */}
//       <ThemedHeader
//         showProfile={true}
//         profileName="Explore Palestinian Locations"
//         headerText=""
//         showSearch={false}
//       />

//       <ThemedContent scrollable={true} style={{ flex: 1, paddingHorizontal: 16 }}>
//         {/* Search Bar */}
//         <View style={styles.searchContainer}>
//           <TextInput
//             placeholder="Search by city..."
//             placeholderTextColor="#777"
//             style={styles.searchInput}
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//             onSubmitEditing={handleSearch}
//           />
//           <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
//             <Ionicons name="search" size={20} color="#fff" />
//           </TouchableOpacity>
//         </View>

//         {/* Categories / Filters */}
//         <ThemedText
//           style={[textStyles.title, { color: theme.homeTitle, marginTop: 8 }]}
//         >
//           Categories
//         </ThemedText>
//         <Spacer />
//         <View style={styles.categoryContainer}>
//           {categories.map((item) => {
//             const isSelected = selectedCategory === item.name;
//             return (
//               <TouchableOpacity
//                 key={item.id}
//                 style={[
//                   styles.categoryItem,
//                   isSelected && { backgroundColor: theme.iconColorFocused },
//                 ]}
//                 onPress={() => handleCategorySelect(item.name)}
//               >
//                 <Ionicons
//                   name={item.icon}
//                   size={28}
//                   color={isSelected ? "#fff" : theme.iconColorFocused}
//                 />
//                 <Text
//                   style={[
//                     textStyles.subtitle,
//                     {
//                       marginTop: 4,
//                       color: isSelected ? "#fff" : theme.iconColorFocused,
//                     },
//                   ]}
//                 >
//                   {item.name}
//                 </Text>
//               </TouchableOpacity>
//             );
//           })}
//         </View>

//         {loading ? (
//           <ActivityIndicator
//             size="large"
//             color={theme.iconColorFocused}
//             style={{ marginTop: 30 }}
//           />
//         ) : errorMsg ? (
//           <Text
//             style={{ color: "red", textAlign: "center", marginVertical: 10 }}
//           >
//             {errorMsg}
//           </Text>
//         ) : (
//           <>
//             {/* Dynamic sections */}
//             {Object.entries(displayedPlaces).map(([category, list]) => (
//               <View key={category}>
//                 <Spacer size={20} />
//                 <ThemedText
//                   style={[textStyles.listTitle, { color: theme.homeTitle }]}
//                 >
//                   Top {category}
//                 </ThemedText>
//                 <Spacer size={10} />
//                 <FlatList
//                   data={list}
//                   horizontal
//                   showsHorizontalScrollIndicator={false}
//                   keyExtractor={(item) => item.place_id}
//                   renderItem={({ item }) => (
//                     <TouchableOpacity
//                       style={styles.card}
//                       onPress={() => handlePlacePress(item)}
//                     >
//                       {item.photos ? (
//                         <Image
//                           source={{
//                             uri: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${item.photos[0].photo_reference}&key=${GOOGLE_API_KEY}`,
//                           }}
//                           style={styles.cardImage}
//                         />
//                       ) : (
//                         <Image
//                           source={require("../../assets/img/no-image.png")} // 🔹 use a placeholder image
//                           style={styles.cardImage}
//                         />
//                       )}

//                       <Text
//                         style={[textStyles.subtitle, { color: theme.subText }]}
//                         numberOfLines={1}
//                       >
//                         {item.name}
//                       </Text>
//                       <Text
//                         style={[
//                           textStyles.body,
//                           { color: theme.placeholderTextColor },
//                         ]}
//                         numberOfLines={1}
//                       >
//                         ⭐ {item.rating || "N/A"}
//                       </Text>
//                     </TouchableOpacity>
//                   )}
//                 />
//               </View>
//             ))}
//           </>
//         )}

//         <Spacer size={30} />
//       </ThemedContent>
//     </ThemedViewSecond>
//   );
// }

// const styles = StyleSheet.create({
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 10,
//     marginBottom: 8,
//   },
//   searchInput: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderWidth: 1.5,
//     borderColor: "#4B6A50",
//     borderRadius: 10,
//     paddingVertical: 8,
//     paddingHorizontal: 12,
//     fontSize: 14,
//     color: "#333",
//   },
//   searchButton: {
//     backgroundColor: "#4B6A50",
//     padding: 10,
//     borderRadius: 10,
//     marginLeft: 8,
//   },
//   categoryContainer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     flexWrap: "wrap",
//   },
//   categoryItem: {
//     width: "22%",
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     alignItems: "center",
//     paddingVertical: 10,
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     marginBottom: 12,
//   },
//   card: {
//     width: 160,
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     marginRight: 12,
//     overflow: "hidden",
//     elevation: 3,
//     shadowColor: "#000",
//     shadowOpacity: 0.15,
//     shadowRadius: 4,
//   },
//   cardImage: {
//     width: "100%",
//     height: 100,
//   },
// });
