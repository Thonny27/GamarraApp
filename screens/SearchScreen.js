import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, Dimensions, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

// Base de datos simulada de prendas y sus ubicaciones en Gamarra
const inventoryDB = [
  { id: '1', item: 'Polos de algodón', gallery: 'Galería El Rey', stand: 'Stand 202', coords: { latitude: -12.0645, longitude: -77.0145 } },
  { id: '2', item: 'Jeans rasgados', gallery: 'Galería El Rey', stand: 'Stand 101', coords: { latitude: -12.0645, longitude: -77.0145 } },
  { id: '3', item: 'Casacas de cuero', gallery: 'Galería Guizado', stand: 'Stand 103', coords: { latitude: -12.0650, longitude: -77.0150 } },
];

// Coordenadas centrales de Gamarra
const GAMARRA_REGION = {
  latitude: -12.0645,
  longitude: -77.0145,
  latitudeDelta: 0.008,
  longitudeDelta: 0.008,
};

// Ubicación "actual" simulada del usuario (a unas cuadras de distancia)
const USER_LOCATION = {
  latitude: -12.0600,
  longitude: -77.0180,
};

export default function SearchScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  
  // Estado para la simulación del GPS
  const [isSimulatingRoute, setIsSimulatingRoute] = useState(false);

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.length > 1) {
      const results = inventoryDB.filter(product => 
        product.item.toLowerCase().includes(text.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
    setSelectedShop(null);
  };

  const selectProduct = (product) => {
    setSelectedShop(product);
    setSearchQuery(product.item);
    setSearchResults([]);
  };

  const startSimulation = () => {
    if (selectedShop) {
      setIsSimulatingRoute(true);
      // Simulamos que el viaje en GPS dura 3.5 segundos hasta llegar a la galería
      setTimeout(() => {
        setIsSimulatingRoute(false);
        // Cuando llega a la puerta, salta a la navegación interior
        navigation.navigate('Indoor', { destinationNode: selectedShop.stand });
      }, 3500);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      
      {/* Mapa Exterior con Google Maps */}
      <MapView 
        style={styles.map} 
        initialRegion={GAMARRA_REGION}
        region={selectedShop ? {
          latitude: (USER_LOCATION.latitude + selectedShop.coords.latitude) / 2,
          longitude: (USER_LOCATION.longitude + selectedShop.coords.longitude) / 2,
          latitudeDelta: 0.006,
          longitudeDelta: 0.006,
        } : GAMARRA_REGION}
      >
        {/* Tu ubicación actual */}
        <Marker 
          coordinate={USER_LOCATION}
          title="Tú estás aquí"
          pinColor="blue"
        />

        {/* El destino en Gamarra */}
        {selectedShop && (
          <Marker 
            coordinate={selectedShop.coords}
            title={selectedShop.gallery}
            description={selectedShop.stand}
          />
        )}

        {/* Línea de ruta simulada (estilo Waze) */}
        {selectedShop && (
          <Polyline
            coordinates={[
              USER_LOCATION,
              { latitude: -12.0620, longitude: -77.0160 }, // Punto intermedio de la calle
              selectedShop.coords
            ]}
            strokeColor="#007AFF" // Azul claro típico de ruta
            strokeWidth={5}
            lineDashPattern={[1]}
          />
        )}
      </MapView>

      {/* Panel de Búsqueda sobre el mapa */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput 
            style={styles.searchInput}
            placeholder="¿Qué prenda buscas? (Ej. Polos)"
            value={searchQuery}
            onChangeText={handleSearch}
            editable={!isSimulatingRoute}
          />
        </View>

        {searchResults.length > 0 && (
          <View style={styles.resultsContainer}>
            <FlatList 
              data={searchResults}
              keyExtractor={item => item.id}
              renderItem={({item}) => (
                <TouchableOpacity style={styles.resultItem} onPress={() => selectProduct(item)}>
                  <Text style={styles.resultItemText}>{item.item}</Text>
                  <Text style={styles.resultItemSub}>📍 {item.gallery} - {item.stand}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>

      {/* Botón flotante para Iniciar Ruta Exterior */}
      {selectedShop && (
        <View style={styles.bottomCard}>
          <Text style={styles.shopTitle}>{selectedShop.gallery}</Text>
          <Text style={styles.shopDesc}>Has encontrado "{selectedShop.item}" en el {selectedShop.stand}.</Text>
          
          <TouchableOpacity 
            style={[styles.navigateBtn, isSimulatingRoute && styles.navigateBtnDisabled]} 
            onPress={startSimulation}
            disabled={isSimulatingRoute}
          >
            {isSimulatingRoute ? (
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <ActivityIndicator color="white" style={{marginRight: 10}} />
                <Text style={styles.navigateBtnText}>Viajando hacia Gamarra...</Text>
              </View>
            ) : (
              <Text style={styles.navigateBtnText}>📍 Iniciar Viaje a la Galería</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  map: {
    width: width,
    height: height,
    position: 'absolute',
  },
  searchContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  searchBox: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  resultsContainer: {
    backgroundColor: 'white',
    marginTop: 10,
    borderRadius: 15,
    maxHeight: 250,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  resultItem: {
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultItemText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1c1c1e',
  },
  resultItemSub: {
    fontSize: 13,
    color: '#8e8e93',
    marginTop: 5,
  },
  bottomCard: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  shopTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1c1c1e',
    marginBottom: 5,
  },
  shopDesc: {
    fontSize: 15,
    color: '#555',
    marginBottom: 20,
  },
  navigateBtn: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
  },
  navigateBtnDisabled: {
    backgroundColor: '#34C759', // Cambia a verde cuando está simulando el viaje
  },
  navigateBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 17,
  }
});
