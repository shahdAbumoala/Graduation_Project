import { auth } from '../firebaseConfig';
import { sendPasswordResetEmail } from 'firebase/auth';

import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  useColorScheme,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ThemedView from '../components/ThemedView';
import ThemedText from '../components/ThemedText';
import ThemedButton from '../components/ThemedButton';
import { textStyles } from '../constants/textStyles';
import Spacer from '../components/Spacer';
import { Colors } from '../constants/Colors';
import ThemedTextView from '../components/ThemedTextView';
import { ButtonStyles } from '../constants/ButtonStyles';
import { useLanguage } from '../i18n/LanguageProvider';
import { useTranslation } from 'react-i18next';
import { useRouter } from "expo-router";



export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');

  const router = useRouter();
  
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme] ?? Colors.light;

  const { lang, setAppLanguage } = useLanguage();
  const { t } = useTranslation();



  const handleResetPassword = async () => {
    if(!email)
    {
      alert('Enter your email please');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      alert('Password reset email sent!');
      router.push("/login");
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        alert('User with this email does not exist.');
      } else if (error.code === 'auth/invalid-email') {
        alert('Invalid email address.');
      } else {
        alert(error.message);
      }
    }
  };
  


  return (
    <ThemedView>
      {/* Title */}
      <ThemedText style={[textStyles.title, { color: theme.title }]}>
        {t('reset_password_title')}
      </ThemedText>
      <Spacer />

      {/* Back Arrow */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{ marginBottom: 20, marginTop: 5 }}
      >
        <Ionicons name='chevron-back' size={24} color='#729f6a' />
      </TouchableOpacity>

      {/* Subtitle */}
      <ThemedText style={[textStyles.subtitle, { color: theme.description }]}>
        {t('reset_password_subtitle')}
      </ThemedText>
      <Spacer />

      {/* Email */}
      <ThemedTextView
        label={t('email')}
        placeholder={t('enter_email')}
        value={email}
        onChangeText={setEmail}
        keyboardType='email-address'
      />
      <Spacer />

      {/* Submit Button */}
      <ThemedButton
        style={[ButtonStyles.primary]}
        onPress={handleResetPassword}
      // After the submission of the email, navigate to the login page????????????????????????????????????????????????????????????
      /* onPress={() => router.push("/Login")}*/
      >
        <Text>{t('submit')}</Text>
      </ThemedButton>
    </ThemedView>
  );
}
