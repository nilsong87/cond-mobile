import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { db } from '../config/firebase';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

export default function ReservationsScreen() {
  const [selectedArea, setSelectedArea] = useState(null);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [time, setTime] = useState(new Date());

  const areasComuns = [
    { id: 1, name: 'Salão de Festas', capacity: 50, price: 200 },
    { id: 2, name: 'Churrasqueira', capacity: 20, price: 100 },
    { id: 3, name: 'Quadra Poliesportiva', capacity: 30, price: 150 },
    { id: 4, name: 'Piscina', capacity: 25, price: 180 },
  ];

  const checkAvailability = async (areaId, selectedDate, selectedTime) => {
    try {
      const q = query(
        collection(db, 'reservations'),
        where('areaId', '==', areaId),
        where('date', '==', selectedDate.toDateString()),
        where('time', '==', selectedTime.toTimeString().split(' ')[0])
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.empty;
    } catch (error) {
      console.error('Erro ao verificar disponibilidade:', error);
      return false;
    }
  };

  const handleReservation = async () => {
    if (!selectedArea) {
      Alert.alert('Erro', 'Selecione uma área comum');
      return;
    }

    const isAvailable = await checkAvailability(selectedArea.id, date, time);
    
    if (!isAvailable) {
      Alert.alert('Indisponível', 'Esta área já está reservada para o horário selecionado');
      return;
    }

    try {
      // Aqui você implementaria a geração do PIX
      // usando uma API como Mercado Pago ou PagSeguro
      
      await addDoc(collection(db, 'reservations'), {
        areaId: selectedArea.id,
        areaName: selectedArea.name,
        date: date.toDateString(),
        time: time.toTimeString().split(' ')[0],
        userId: 'user-id', // Substituir pelo ID do usuário autenticado
        userName: 'Nome do Usuário', // Substituir pelo nome do usuário
        status: 'pending',
        createdAt: new Date(),
      });

      Alert.alert(
        'Reserva Solicitada',
        `Sua reserva para ${selectedArea.name} foi solicitada. \n\nRealize o pagamento via PIX para confirmar.`
      );
      
      // Reset form
      setSelectedArea(null);
      setDate(new Date());
      setTime(new Date());
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível realizar a reserva');
      console.error(error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Reserva de Áreas Comuns</Text>
      
      <Text style={styles.sectionTitle}>Selecione a Área</Text>
      <View style={styles.areasContainer}>
        {areasComuns.map(area => (
          <TouchableOpacity
            key={area.id}
            style={[
              styles.areaButton,
              selectedArea?.id === area.id && styles.selectedAreaButton
            ]}
            onPress={() => setSelectedArea(area)}
          >
            <Text style={styles.areaName}>{area.name}</Text>
            <Text style={styles.areaDetails}>Capacidade: {area.capacity} pessoas</Text>
            <Text style={styles.areaDetails}>Valor: R$ {area.price.toFixed(2)}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      {selectedArea && (
        <>
          <Text style={styles.sectionTitle}>Selecione a Data</Text>
          <TouchableOpacity 
            style={styles.dateTimeButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Text>{date.toLocaleDateString('pt-BR')}</Text>
          </TouchableOpacity>
          
          <Text style={styles.sectionTitle}>Selecione o Horário</Text>
          <TouchableOpacity 
            style={styles.dateTimeButton}
            onPress={() => setShowTimePicker(true)}
          >
            <Text>{time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.reserveButton} onPress={handleReservation}>
            <Text style={styles.reserveButtonText}>Solicitar Reserva</Text>
          </TouchableOpacity>
        </>
      )}
      
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}
      
      {showTimePicker && (
        <DateTimePicker
          value={time}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (selectedTime) setTime(selectedTime);
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
  },
  areasContainer: {
    marginBottom: 20,
  },
  areaButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedAreaButton: {
    borderColor: '#2f95dc',
    borderWidth: 2,
  },
  areaName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  areaDetails: {
    fontSize: 14,
    color: '#666',
  },
  dateTimeButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  reserveButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  reserveButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});