import React from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";



const DetailsPage = () => {

    const router = useRouter();
    const { title, description, image } = useLocalSearchParams();


    const cafe = {
        name: "Meramia Cafe",
        location: "Nablus, Palestine",
        description:
            "Nestled In The Heart Of Nablus' Old City, Meramia Cafe Offers An Authentic Palestinian Experience Wrapped In The Charm Of Historic Architecture. Known For Its Cozy Atmosphere, Traditional Décor, And Signature Arabic Coffee. Whether You're Here To Enjoy A Quiet Morning Or Engage In Cultural Conversations, Meramia Cafe Captures The Soul Of Nablus.",
        openingHours: "Saturday – Thursday: 8:00AM – 11:00PM",
        coordinates: { latitude: 32.2211, longitude: 35.2544 },
        reviews: [
            {
                id: 1,
                name: "Khaled S.",
                date: "July 18",
                text: "Perfect Spot To Relax After Exploring Nablus. The Décor Is Beautiful And The Mint Tea Is A Must-Try!",
            },
            {
                id: 2,
                name: "Nour D.",
                date: "July 17",
                text: "A Hidden Gem In The Old City! The Coffee Is Excellent, And The Atmosphere Is Peaceful, Especially In The Upstairs Seating.",
            },
        ],
    };

    // const cafe = {
    //     name: title || "Unknown Place",
    //     location: description || "No location info",
    //     image: image || null,
    //     description: "A wonderful place to visit!",
    //     openingHours: "Saturday – Thursday: 8:00AM – 11:00PM",
    //     coordinates: { latitude: 32.2211, longitude: 35.2544 },
    //     reviews: [
    //         { id: 1, name: "Guest 1", date: "July 18", text: "Lovely atmosphere." },
    //         { id: 2, name: "Guest 2", date: "July 17", text: "Great service and vibes." },
    //     ],
    // };


    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>

            <ScrollView style={styles.container}>
                {/* Map Section */}
                <View style={styles.mapContainer}>
                    <MapView
                        style={styles.map}
                        initialRegion={{
                            latitude: cafe.coordinates.latitude,
                            longitude: cafe.coordinates.longitude,
                            latitudeDelta: 0.005,
                            longitudeDelta: 0.005,
                        }}
                    >
                        <Marker
                            coordinate={cafe.coordinates}
                            title={cafe.name}
                            description={cafe.location}
                        />
                    </MapView>

                    {/* Back Button */}
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                {cafe.image && (
                    <Image
                        source={typeof cafe.image === "string" ? { uri: cafe.image } : cafe.image}
                        style={{ width: "100%", height: 200, borderRadius: 12, marginBottom: 10 }}
                        resizeMode="cover"
                    />
                )}


                {/* Details Section */}
                <View style={styles.detailsContainer}>
                    <View style={styles.headerRow}>
                        <View>
                            <Text style={styles.name}>{cafe.name}</Text>
                            <Text style={styles.location}>{cafe.location}</Text>
                        </View>
                        <Ionicons name="bookmark-outline" size={22} color="#333" />
                    </View>

                    <Text style={styles.description}>{cafe.description}</Text>

                    {/* Opening Hours */}
                    <Text style={styles.sectionTitle}>Opening Hours</Text>
                    <Text style={styles.openingHours}>{cafe.openingHours}</Text>

                    {/* Reviews */}
                    <Text style={styles.sectionTitle}>
                        Reviews ({cafe.reviews.length})
                    </Text>
                    {cafe.reviews.map((review) => (
                        <View key={review.id} style={styles.reviewCard}>
                            <View style={styles.reviewHeader}>
                                <Ionicons name="person-circle-outline" size={26} color="#555" />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.reviewerName}>{review.name}</Text>
                                    <Text style={styles.reviewDate}>{review.date}</Text>
                                </View>
                            </View>
                            <Text style={styles.reviewText}>{review.text}</Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default DetailsPage;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    mapContainer: {
        height: 200,
        position: "relative",
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    backButton: {
        position: "absolute",
        top: 10,
        left: 10,
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 6,
        elevation: 3,
    },
    detailsContainer: {
        padding: 16,
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    name: {
        fontSize: 20,
        fontWeight: "700",
        color: "#222",
    },
    location: {
        fontSize: 14,
        color: "#666",
    },
    description: {
        fontSize: 14,
        color: "#444",
        lineHeight: 20,
        marginVertical: 12,
    },

    /*  Section Titles */
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#5B7357",
        marginTop: 18,
        marginBottom: 8,
    },

    /*  Opening Hours Section */
    openingSection: {
        backgroundColor: "#F3F6F3",
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E0E6E0",
        marginBottom: 16,
    },
    openingHours: {
        fontSize: 14,
        color: "#333",
        fontWeight: "500",
    },

    /*  Reviews Section */
    reviewsSection: {
        backgroundColor: "#F3F6F3",
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E0E6E0",
        marginTop: 10,
        marginBottom: 20,
    },
    reviewCard: {
        borderTopWidth: 1,
        borderTopColor: "#E5E5E5",
        paddingVertical: 10,
    },
    reviewHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 4,
        gap: 6,
    },
    reviewerName: {
        fontSize: 14,
        fontWeight: "600",
        color: "#333",
    },
    reviewDate: {
        fontSize: 12,
        color: "#777",
    },
    reviewText: {
        fontSize: 14,
        color: "#444",
        lineHeight: 20,
        marginTop: 4,
    },
});

