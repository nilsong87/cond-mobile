import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, Image, FlatList } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { db, storage } from '../config/firebase';
import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function LostFoundScreen() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [itemType, setItemType] = useState('found'); // 'found' ou 'lost'
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'lostfound'));
      const itemsData = [];
      
      querySnapshot.forEach((doc) => {
        itemsData.push({ id: doc.id, ...doc.data() });
      });
      
      setItems(itemsData);
    } catch (error) {
      console.error('Erro ao carregar itens:', error);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria para adicionar fotos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const filename = uri.substring(uri.lastIndexOf('/') + 1);
    const storageRef = ref(storage, `lostfound/${filename}_${Date.now()}`);
    await uploadBytes(storageRef, blob);
    return await getDownloadURL(storageRef);
  };

  const handleSubmit = async () => {
    if (!title || !description) {
      Alert.alert('Erro', 'Por favor, preencha título e descrição');
      return;
    }

    setLoading(true);
    try {
      let imageUrl = '';
      
      if (image) {
        imageUrl = await uploadImage(image);
      }

      await addDoc(collection(db, 'lostfound'), {
        title,
        description,
        location,
        itemType,
        image: imageUrl,
        status: 'active',
        createdAt: serverTimestamp(),
        createdBy: 'user-id', // Substituir pelo ID do usuário
        userName: 'Nome do Usuário', // Substituir pelo nome do usuário
        contact: 'user@email.com', // Substituir pelo contato do usuário
      });

      Alert.alert('Sucesso', 'Item registrado com sucesso!');
      setTitle('');
      setDescription('');
      setLocation('');
      setImage(null);
      loadItems(); // Recarregar a lista
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível registrar o item');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemCard}>
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.itemImage} />
      )}
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemDescription}>{item.description}</Text>
        {item.location && (
          <Text style={styles.itemLocation}>Local: {item.location}</Text>
        )}
        <View style={[
          styles.itemTypeBadge,
          item.itemType === 'found' ? styles.foundBadge : styles.lostBadge
        ]}>
          <Text style={styles.itemTypeText}>
            {item.itemType === 'found' ? 'Achado' : 'Perdido'}
          </Text>
        </View>
        <Text style={styles.itemDate}>
          {item.createdAt?.toDate().toLocaleDateString('pt-BR')}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Achados e Perdidos</Text>

      <ScrollView style={styles.formContainer}>
        <Text style={styles.sectionTitle}>Registrar Item</Text>

        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              itemType === 'found' && styles.typeButtonActive
            ]}
            onPress={() => setItemType('found')}
          >
            <Text style={[
              styles.typeButtonText,
              itemType === 'found' && styles.typeButtonTextActive
            ]}>
              Achado
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              itemType === 'lost' && styles.typeButtonActive
            ]}
            onPress={() => setItemType('lost')}
          >
            <Text style={[
              styles.typeButtonText,
              itemType === 'lost' && styles.typeButtonTextActive
            ]}>
              Perdido
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Título do item"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descrição detalhada do item"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
        />

        <TextInput
          style={styles.input}
          placeholder="Local onde foi encontrado/perdido"
          value={location}
          onChangeText={setLocation}
        />

        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          <Ionicons name="image" size={20} color="white" />
          <Text style={styles.imageButtonText}>
            {image ? 'Alterar Imagem' : 'Adicionar Imagem'}
          </Text>
        </TouchableOpacity>

        {image && (
          <Image source={{ uri: image }} style={styles.previewImage} />
        )}

        <TouchableOpacity 
          style={styles.submitButton} 
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Publicando...' : 'Publicar Item'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <Text style={styles.sectionTitle}>Itens Recentes</Text>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        style={styles.itemsList}
        contentContainerStyle={styles.listContent}
      />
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
  formContainer: {
    maxHeight: 400,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  typeSelector: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    marginHorizontal: 5,
    borderRadius: 8,
  },
  typeButtonActive: {
    backgroundColor: '#2f95dc',
  },
  typeButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  typeButtonTextActive: {
    color: 'white',
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  imageButton: {
    backgroundColor: '#2f95dc',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  imageButtonText: {
    color: 'white',
    marginLeft: 5,
    fontWeight: 'bold',
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginBottom: 12,
    alignSelf: 'center',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  itemsList: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  itemCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemDescription: {
    color: '#666',
    marginBottom: 4,
  },
  itemLocation: {
    color: '#888',
    fontSize: 12,
    marginBottom: 4,
  },
  itemTypeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginBottom: 4,
  },
  foundBadge: {
    backgroundColor: '#e8f5e8',
  },
  lostBadge: {
    backgroundColor: '#ffebee',
  },
  itemTypeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  itemDate: {
    color: '#999',
    fontSize: 10,
  },
});