import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Camera } from 'expo-camera';
import { db } from '../config/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function PackagesScreen() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [packageData, setPackageData] = useState({
    resident: '',
    trackingCode: '',
    description: '',
  });

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
    setShowCamera(true);
  };

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    setPackageData({ ...packageData, trackingCode: data });
    setShowCamera(false);
    Alert.alert('Código escaneado!', `Código de rastreio: ${data}`);
  };

  const handleSubmit = async () => {
    try {
      await addDoc(collection(db, 'packages'), {
        ...packageData,
        date: new Date(),
        status: 'pending',
      });
      
      Alert.alert('Sucesso', 'Encomenda cadastrada com sucesso!');
      setPackageData({ resident: '', trackingCode: '', description: '' });
      
      // Aqui você implementaria a integração com WhatsApp
      // usando uma API como Twilio ou MessageBird
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível cadastrar a encomenda.');
      console.error(error);
    }
  };

  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <Camera
          style={styles.camera}
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        />
        {scanned && (
          <TouchableOpacity style={styles.scanAgainButton} onPress={() => setScanned(false)}>
            <Text style={styles.scanAgainText}>Escanear Novamente</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cadastro de Encomendas</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Nome do Morador"
        value={packageData.resident}
        onChangeText={(text) => setPackageData({ ...packageData, resident: text })}
      />
      
      <View style={styles.trackingContainer}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Código de Rastreio"
          value={packageData.trackingCode}
          onChangeText={(text) => setPackageData({ ...packageData, trackingCode: text })}
        />
        <TouchableOpacity style={styles.scanButton} onPress={requestCameraPermission}>
          <Text style={styles.scanButtonText}>Escanear</Text>
        </TouchableOpacity>
      </View>
      
      <TextInput
        style={[styles.input, { height: 100 }]}
        placeholder="Descrição da Encomenda"
        multiline
        value={packageData.description}
        onChangeText={(text) => setPackageData({ ...packageData, description: text })}
      />
      
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Cadastrar Encomenda</Text>
      </TouchableOpacity>
    </View>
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
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  trackingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  scanButton: {
    backgroundColor: '#2f95dc',
    padding: 15,
    borderRadius: 10,
    marginLeft: 10,
  },
  scanButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cameraContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  camera: {
    flex: 1,
  },
  scanAgainButton: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: '#2f95dc',
    padding: 15,
    borderRadius: 10,
  },
  scanAgainText: {
    color: 'white',
    fontWeight: 'bold',
  },
});