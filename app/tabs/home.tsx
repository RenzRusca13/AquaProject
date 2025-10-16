import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { IP_ADDRESS } from '../utils/constants';

type Resident = {
  id: string;
  name: string;
  status: 'paid' | 'unpaid';
};

export default function HomeScreen() {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [totalCollection, setTotalCollection] = useState<number>(0);
  const [profilePicUrl, setProfilePicUrl] = useState<string | null>(null);
  const [collectorName, setCollectorName] = useState<string>('Collector');
  const [waterRate, setWaterRate] = useState<number>(0); // 🔹 new
  const router = useRouter();

  // Fetch residents
  const fetchResidents = async () => {
    try {
      const resp = await fetch(`${IP_ADDRESS}/aquabill-api/residents.php`);
      const json = await resp.json();
      if (json.status === 'success') setResidents(json.data);
      else Alert.alert('❌ Failed', 'Could not load residents.');
    } catch {
      Alert.alert('⚠️ Network Error', 'Cannot connect to server.');
    }
  };

  // Fetch total collection
  const fetchTotalCollection = async () => {
    try {
      const resp = await fetch(`${IP_ADDRESS}/aquabill-api/total-collection.php`);
      const json = await resp.json();
      if (json.status === 'success') {
        setTotalCollection(json.total_collected);
      }
    } catch {
      Alert.alert('⚠️ Network Error', 'Cannot fetch total collection.');
    }
  };

  // Fetch collector fullname
  const fetchCollector = async () => {
    try {
      const resp = await fetch(`${IP_ADDRESS}/aquabill-api/get-collector.php?id=1`);
      const json = await resp.json();
      if (json.status === 'success') {
        setCollectorName(json.data.fullname);
      }
    } catch {
      Alert.alert('⚠️ Network Error', 'Cannot fetch collector info.');
    }
  };

  // 🔹 Fetch water rate
  const fetchWaterRate = async () => {
    try {
      const resp = await fetch(`${IP_ADDRESS}/aquabill-api/get-rate.php`);
      const json = await resp.json();
      if (json.status === 'success') {
        setWaterRate(json.rate);
      }
    } catch {
      Alert.alert('⚠️ Network Error', 'Cannot fetch water rate.');
    }
  };

  useEffect(() => {
    fetchResidents();
    fetchTotalCollection();
    fetchCollector();
    fetchWaterRate();
    const iv = setInterval(() => {
      fetchResidents();
      fetchTotalCollection();
      fetchWaterRate();
    }, 5000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    setProfilePicUrl(null);
  }, [router]);

  const total = residents.length;
  const paid = residents.filter(r => r.status === 'paid').length;
  const unpaid = total - paid;

  const openProfile = () => {
    router.push('/profile');
  };

  // Pie chart data
  const chartData = [
    {
      name: 'Paid',
      population: paid,
      color: '#38b000',
      legendFontColor: '#333',
      legendFontSize: 14,
    },
    {
      name: 'Unpaid',
      population: unpaid,
      color: '#ef4444',
      legendFontColor: '#333',
      legendFontSize: 14,
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Dashboard</Text>
        <TouchableOpacity onPress={openProfile}>
          {profilePicUrl ? (
            <Image source={{ uri: profilePicUrl }} style={styles.avatar} />
          ) : (
            <Ionicons name="person-circle" size={44} color="white" />
          )}
        </TouchableOpacity>
      </View>

      {/* Chart Section in a Card */}
      <View style={styles.chartWrapper}>
        <Text style={styles.chartTitle}>Hello, {collectorName} 👋</Text>
        <Text style={styles.chartSubtitle}>
          Here is your billing summary
        </Text>
        <PieChart
          data={chartData}
          width={Dimensions.get('window').width - 80}
          height={200}
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
            labelColor: () => '#333',
          }}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="20"
          absolute
        />
      </View>

      {/* Cards Grid */}
      <View style={styles.cardsGrid}>
        {/* Row 1: Total Residents + Total Collection */}
        <View style={styles.cardSquare}>
          <Ionicons name="people" size={28} color="#0077B6" />
          <Text style={styles.cardLabel}>Total Residents</Text>
          <Text style={styles.cardValue}>{total}</Text>
        </View>

        <View style={styles.cardSquare}>
          <Ionicons name="cash" size={28} color="#0077B6" />
          <Text style={styles.cardLabel}>Total Collection</Text>
          <Text style={styles.cardValue}>₱ {totalCollection.toFixed(2)}</Text>
        </View>

        {/* Row 2: Paid + Unpaid */}
        <View style={styles.cardSquare}>
          <Ionicons name="checkmark-circle" size={28} color="#38b000" />
          <Text style={styles.cardLabel}>Paid</Text>
          <Text style={styles.cardValue}>{paid}</Text>
        </View>

        <View style={styles.cardSquare}>
          <Ionicons name="close-circle" size={28} color="#ef4444" />
          <Text style={styles.cardLabel}>Unpaid</Text>
          <Text style={styles.cardValue}>{unpaid}</Text>
        </View>

        {/* Row 3: Resident Bills + Water Rate */}
        <View style={styles.cardSquare}>
          <Ionicons name="document-text" size={28} color="#0077B6" />
          <Text style={styles.cardLabel}>Resident Bills</Text>
          <Text style={styles.cardValue}>View</Text>
        </View>

        <View style={styles.cardSquare}>
          <Ionicons name="water" size={28} color="#0077B6" />
          <Text style={styles.cardLabel}>Water Rate</Text>
          <Text style={styles.cardValue}>₱ {waterRate.toFixed(2)}/m³</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  topBar: {
    height: 90,
    backgroundColor: '#0077B6',
    paddingTop: 30,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  topTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  chartWrapper: {
    marginTop: 20,
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  chartSubtitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  cardSquare: {
    backgroundColor: '#f1f5f9',
    width: '47%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  cardLabel: { fontSize: 14, color: '#555', marginTop: 8 },
  cardValue: { fontSize: 20, fontWeight: 'bold', marginTop: 4 },
});
