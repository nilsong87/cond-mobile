import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }) {
  const menuItems = [
    { title: 'Encomendas', icon: 'cube', screen: 'Packages' },
    { title: 'Reservas', icon: 'calendar', screen: 'Reservations' },
    { title: 'Ocorrências', icon: 'alert-circle', screen: 'Issues' },
    { title: 'Votações', icon: 'checkmark-circle', screen: 'Voting' },
    { title: 'Achados e Perdidos', icon: 'search', screen: 'LostFound' },
    { title: 'Visitantes', icon: 'people', screen: 'Visitors' },
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Gestão Condominial</Text>
      
      <View style={styles.grid}>
        {menuItems.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.menuItem}
            onPress={() => navigation.navigate(item.screen)}
          >
            <View style={styles.iconContainer}>
              <Ionicons name={item.icon} size={30} color="#2f95dc" />
            </View>
            <Text style={styles.menuText}>{item.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <View style={styles.notifications}>
        <Text style={styles.sectionTitle}>Notificações</Text>
        {/* Aqui viriam as notificações do usuário */}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  menuItem: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    marginBottom: 10,
  },
  menuText: {
    fontSize: 16,
    textAlign: 'center',
  },
  notifications: {
    marginTop: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});