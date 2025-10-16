import { IP_ADDRESS } from '@/app/utils/constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type PaymentReceipt = {
  resident_name: string;
  meter_no: string;
  bill_total: string;
  paid_at: string;
  coverage_from: string;
  coverage_to: string;
  reading_date: string;
};

export default function ReceiptScreen() {
  const { resident_id } = useLocalSearchParams<{ resident_id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);

  const fetchReceipt = async () => {
    try {
      const res = await fetch(
        `${IP_ADDRESS}/aquabill-api/get-latest-bill.php?resident_id=${resident_id}`
      );
      const json = await res.json();
      console.log(json);

      if (json.status === 'success') {
        setReceipt(json.data);
      } else {
        alert(json.message || 'Failed to fetch receipt');
      }
    } catch (err) {
      alert('Network Error: Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipt();
  }, [resident_id]);

  if (loading) {
    return <ActivityIndicator size="large" color="#0077B6" style={{ flex: 1 }} />;
  }

  if (!receipt) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>No receipt available.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Aqua-Bill Receipt</Text>
        {/* ✅ Only show this if receipt exists */}
        <Text style={styles.subtitle}>You have paid this bill</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Resident:</Text>
          <Text style={styles.value}>{receipt.resident_name}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Meter No:</Text>
          <Text style={styles.value}>{receipt.meter_no}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Coverage:</Text>
          <Text style={styles.value}>
            {receipt.coverage_from} - {receipt.coverage_to}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Reading Date:</Text>
          <Text style={styles.value}>{receipt.reading_date}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Amount Paid:</Text>
          <Text style={styles.value}>₱ {parseFloat(receipt.bill_total).toFixed(2)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Paid At:</Text>
          <Text style={styles.value}>{receipt.paid_at}</Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Close Receipt</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  card: {
    width: '100%',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    color: '#38b000',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  label: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  value: {
    fontSize: 16,
  },
  button: {
    marginTop: 30,
    backgroundColor: '#0077B6',
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
});
