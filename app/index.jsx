import { StyleSheet, Text } from 'react-native'
import React from 'react'
import Logo from '../assets/img/logoo.png'
import { Link } from 'expo-router'
import ThemedView from "../components/ThemedView"
import ThemedLogo from "../components/ThemedLogo"
import ThemedText from "../components/ThemedText"
import Spacer from "../components/Spacer"

const Home = () => {
    return (
        <ThemedView style={styles.container}>
            <ThemedLogo style={styles.img} />
            <Spacer />

            <ThemedText style={styles.title} title={true}>Home Page</ThemedText>

            <Link href="/login" style={styles.link}><ThemedText>Login Page</ThemedText></Link>


        </ThemedView>
    )
}

export default Home

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    /* img: {
         marginVertical: 30
     },*/
    title: {
        fontWeight: 'bold',
        fontSize: 18,
    },
    link: {
        marginVertical: 10,
        borderBottomWidth: 1
    }
    /*card: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 5,
        boxShadow: "4px 4px rgba(0,0,0,0.1)"
    }*/
})