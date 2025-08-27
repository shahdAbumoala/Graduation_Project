import { StyleSheet } from 'react-native';

export const ButtonStyles = StyleSheet.create({
    primary: { //For the long button (like Login button)
        paddingVertical: 5,
        paddingHorizontal: 20,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5,
    },



    secondary: {
        borderWidth: 1,
        borderColor: '#4E664E',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        /*paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        backgroundColor: '#6c757d',
        alignItems: 'center',
        marginTop: 5,*/
    }
});
