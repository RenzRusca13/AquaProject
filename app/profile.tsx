import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const ProfileScreen = () => {
  const router = useRouter();

  const goBack = () => {
    router.back();  // Navigate back to the previous screen (HomeScreen)
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      {/* Profile Info */}
      <View style={styles.profileInfo}>
        <Ionicons name="person-circle" size={100} color="#0077B6" />
        <Text style={styles.name}>Richard Barnes</Text>
        <Text style={styles.details}>22-year-old dev from the Country Side</Text>
      </View>

      {/* Other Profile Details */}
      <View style={styles.detailsContainer}>
        <Text style={styles.detail}>Email: richbarnes@gmail.com</Text>
        <Text style={styles.detail}>Phone: +71138474930</Text>
        <Text style={styles.detail}>Location: Country Side</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 10,
  },
  details: {
    fontSize: 16,
    color: '#555',
    marginTop: 5,
  },
  detailsContainer: {
    marginTop: 20,
  },
  detail: {
    fontSize: 16,
    marginVertical: 5,
  },
});

export default ProfileScreen;
