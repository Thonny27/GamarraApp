import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Dimensions, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Line, Circle, Rect, Text as TextSvg, G } from 'react-native-svg';
import { graph, nodeCoordinates, nodeFloors, findShortestPath } from '../navigationLogic';

const { width } = Dimensions.get('window');
const MAP_WIDTH = 400;
const MAP_HEIGHT = 400;

export default function IndoorScreen({ route }) {
  const [startNode, setStartNode] = useState('Entrada');
  const [endNode, setEndNode] = useState(route.params?.destinationNode || 'Stand 202');
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectingType, setSelectingType] = useState('start');
  
  const path = findShortestPath(graph, startNode, endNode);
  
  const [currentFloorView, setCurrentFloorView] = useState(nodeFloors[endNode] || 1);
  
  // Nuevo estado para la navegación interactiva/dinámica
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);

  // Reiniciar la navegación si cambia la ruta
  useEffect(() => {
    setCurrentNodeIndex(0);
    if (path.length > 0) {
      setCurrentFloorView(nodeFloors[path[0]]);
    }
  }, [startNode, endNode]);

  const openSelector = (type) => {
    setSelectingType(type);
    setModalVisible(true);
  };

  const handleSelect = (node) => {
    if (selectingType === 'start') {
      setStartNode(node);
      setCurrentFloorView(nodeFloors[node]);
    } else {
      setEndNode(node);
      setCurrentFloorView(nodeFloors[node]);
    }
    setModalVisible(false);
  };

  const renderVirtualMapLayout = () => {
    return (
      <G>
        {/* Fondo Base / Piso */}
        <Rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#F2F2F7" />
        
        {/* Pasillos principales (Gris claro) */}
        {/* Vertical Central */}
        <Rect x="160" y="30" width="80" height="350" fill="#E5E5EA" rx="10" />
        {/* Horizontal Superior (Conecta Stands 103/201 y 202) */}
        <Rect x="60" y="130" width="280" height="40" fill="#E5E5EA" rx="10" />
        {/* Horizontal Inferior (Conecta Stands 101 y 102) */}
        <Rect x="60" y="260" width="280" height="40" fill="#E5E5EA" rx="10" />

        {/* Stands de Referencia (Inactivos, rellenan el espacio vacío) */}
        <Rect x="60" y="30" width="80" height="90" fill="#FFFFFF" stroke="#D1D1D6" strokeWidth="1" rx="8" />
        <Rect x="60" y="180" width="80" height="50" fill="#FFFFFF" stroke="#D1D1D6" strokeWidth="1" rx="8" />
        <Rect x="60" y="310" width="80" height="70" fill="#FFFFFF" stroke="#D1D1D6" strokeWidth="1" rx="8" />
        
        <Rect x="260" y="30" width="80" height="70" fill="#FFFFFF" stroke="#D1D1D6" strokeWidth="1" rx="8" />
        <Rect x="260" y="200" width="80" height="30" fill="#FFFFFF" stroke="#D1D1D6" strokeWidth="1" rx="8" />
        <Rect x="260" y="310" width="80" height="70" fill="#FFFFFF" stroke="#D1D1D6" strokeWidth="1" rx="8" />

        {/* --- STANDS ACTIVOS --- */}

        {/* Stands Piso 1 */}
        {currentFloorView === 1 && (
          <>
            <Rect x="60" y="110" width="80" height="80" fill="white" stroke="#007AFF" strokeWidth="2" rx="12" />
            <TextSvg x="100" y="155" fill="#3A3A3C" fontSize="14" fontWeight="bold" textAnchor="middle">Stand 103</TextSvg>
            
            <Rect x="60" y="240" width="80" height="80" fill="white" stroke="#007AFF" strokeWidth="2" rx="12" />
            <TextSvg x="100" y="285" fill="#3A3A3C" fontSize="14" fontWeight="bold" textAnchor="middle">Stand 101</TextSvg>
            
            <Rect x="260" y="240" width="80" height="80" fill="white" stroke="#007AFF" strokeWidth="2" rx="12" />
            <TextSvg x="300" y="285" fill="#3A3A3C" fontSize="14" fontWeight="bold" textAnchor="middle">Stand 102</TextSvg>
          </>
        )}

        {/* Stands Piso 2 */}
        {currentFloorView === 2 && (
          <>
            <Rect x="60" y="110" width="80" height="80" fill="white" stroke="#007AFF" strokeWidth="2" rx="12" />
            <TextSvg x="100" y="155" fill="#3A3A3C" fontSize="14" fontWeight="bold" textAnchor="middle">Stand 201</TextSvg>

            <Rect x="260" y="110" width="80" height="80" fill="white" stroke="#007AFF" strokeWidth="2" rx="12" />
            <TextSvg x="300" y="155" fill="#3A3A3C" fontSize="14" fontWeight="bold" textAnchor="middle">Stand 202</TextSvg>
          </>
        )}

        {/* Escaleras (Comunes para ambos pisos) */}
        <Rect x="160" y="30" width="80" height="40" fill="#FF9500" rx="8" />
        <TextSvg x="200" y="55" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">ESCALERAS</TextSvg>
        
        {/* Puerta de Entrada (Sólo Piso 1) */}
        {currentFloorView === 1 && (
           <>
              <Rect x="150" y="350" width="100" height="20" fill="#34C759" rx="5" />
              <TextSvg x="200" y="365" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">ENTRADA PRINCIPAL</TextSvg>
           </>
        )}
      </G>
    );
  };

  const renderPath = () => {
    if (path.length < 2) return null;
    let lines = [];
    for (let i = 0; i < path.length - 1; i++) {
      const nodeA = path[i];
      const nodeB = path[i+1];
      const coordA = nodeCoordinates[nodeA];
      const coordB = nodeCoordinates[nodeB];
      
      if (nodeFloors[nodeA] === currentFloorView || nodeFloors[nodeB] === currentFloorView) {
          const isVisited = i < currentNodeIndex;
          lines.push(
            <Line
              key={`line-${i}`}
              x1={coordA.x}
              y1={coordA.y}
              x2={coordB.x}
              y2={coordB.y}
              stroke={isVisited ? "#A1C9F7" : "#007AFF"} // Línea más pálida si ya pasaste por ahí
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="2, 8"
            />
          );
      }
    }
    
    const circles = path.filter(node => nodeFloors[node] === currentFloorView).map((node, i) => {
       const coord = nodeCoordinates[node];
       const nodeIndexInPath = path.indexOf(node);
       
       const isCurrent = nodeIndexInPath === currentNodeIndex; // Eres TÚ
       const isEnd = nodeIndexInPath === path.length - 1; // Destino
       const isVisited = nodeIndexInPath < currentNodeIndex; // Ya visitado
       
       let color = "#007AFF"; // Falta recorrer
       if (isVisited) color = "#A1C9F7";
       if (isCurrent) color = "#34C759"; // Verde (tu posición actual)
       if (isEnd && !isCurrent) color = "#FF3B30"; // Rojo (destino final)
       
       return (
         <Circle 
           key={`circle-${i}`}
           cx={coord.x} 
           cy={coord.y} 
           r={isCurrent || isEnd ? "14" : "6"} 
           fill={color} 
           stroke="white"
           strokeWidth={isCurrent || isEnd ? "4" : "0"}
         />
       );
    });
    return [...lines, ...circles];
  };

  const getHumanReadableSteps = () => {
    if (path.length < 2) return ["Ya estás en tu destino."];
    let steps = [];
    
    let i = 0;
    while(i < path.length - 1) {
      let current = path[i];
      let next = path[i+1];
      
      if (current.includes('Escaleras') && next.includes('Escaleras')) {
        steps.push(`🪜 Sube por las escaleras hacia el Piso ${nodeFloors[next]}`);
      } else if (next.includes('Stand')) {
        steps.push(`🏁 Dirígete hacia el ${next}`);
      } else if (next.includes('Pasillo')) {
        steps.push(`🚶 Camina derecho por el ${next}`);
      } else if (next.includes('Escaleras')) {
        steps.push(`🚶 Ve hacia las Escaleras del Piso ${nodeFloors[current]}`);
      }
      i++;
    }
    steps.push(`🎉 ¡Has llegado a tu destino!`);
    return steps;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <TouchableOpacity style={styles.selectorBtn} onPress={() => openSelector('start')}>
          <Text style={styles.selectorIcon}>📍</Text>
          <View style={styles.selectorTextContainer}>
            <Text style={styles.selectorLabel}>¿Dónde estás ahora?</Text>
            <Text style={styles.selectorValue}>{startNode}</Text>
          </View>
        </TouchableOpacity>
        
        <View style={styles.divider} />
        
        <TouchableOpacity style={styles.selectorBtn} onPress={() => openSelector('end')}>
          <Text style={styles.selectorIcon}>🎯</Text>
          <View style={styles.selectorTextContainer}>
            <Text style={styles.selectorLabel}>Destino Final</Text>
            <Text style={styles.selectorValue}>{endNode}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.mapWrapper}>
        <Svg height="100%" width="100%" viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} style={{ position: 'absolute' }}>
          {renderVirtualMapLayout()}
          {renderPath()}
        </Svg>
        
        <View style={styles.floatingFloorControls}>
           <TouchableOpacity 
             style={[styles.floorBtn, currentFloorView === 1 && styles.floorBtnActive]}
             onPress={() => setCurrentFloorView(1)}
           >
             <Text style={[styles.floorBtnText, currentFloorView === 1 && styles.floorBtnTextActive]}>Piso 1</Text>
           </TouchableOpacity>
           <TouchableOpacity 
             style={[styles.floorBtn, currentFloorView === 2 && styles.floorBtnActive]}
             onPress={() => setCurrentFloorView(2)}
           >
             <Text style={[styles.floorBtnText, currentFloorView === 2 && styles.floorBtnTextActive]}>Piso 2</Text>
           </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.instructionsContainer}>
         <Text style={styles.instructionsHeader}>Navegación Interactiva</Text>
         <Text style={styles.instructionsSubHeader}>Toca los pasos mientras avanzas en la galería:</Text>
         <ScrollView style={styles.stepsList}>
            {getHumanReadableSteps().map((step, idx) => {
              const isCompleted = idx < currentNodeIndex;
              const isActive = idx === currentNodeIndex;

              return (
                <TouchableOpacity 
                  key={idx} 
                  style={[
                    styles.stepRow,
                    isActive && styles.stepRowActive,
                    isCompleted && styles.stepRowCompleted
                  ]}
                  onPress={() => {
                    setCurrentNodeIndex(idx);
                    setCurrentFloorView(nodeFloors[path[idx]]);
                  }}
                >
                  <View style={[
                    styles.stepDot, 
                    isActive && styles.stepDotActive,
                    isCompleted && styles.stepDotCompleted
                  ]} />
                  <Text style={[
                    styles.stepText, 
                    isActive && styles.stepTextActive,
                    isCompleted && styles.stepTextCompleted
                  ]}>
                    {step}
                  </Text>
                </TouchableOpacity>
              );
            })}
         </ScrollView>
      </View>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecciona una ubicación</Text>
            <ScrollView>
              {Object.keys(graph).map(node => (
                <TouchableOpacity key={node} style={styles.modalItem} onPress={() => handleSelect(node)}>
                  <Text style={styles.modalItemText}>{node}</Text>
                  <Text style={styles.modalItemSubtext}>Piso {nodeFloors[node]}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCloseBtnText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  card: {
    backgroundColor: 'white',
    margin: 15,
    borderRadius: 20,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 10,
  },
  selectorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  selectorIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  selectorTextContainer: {
    flex: 1,
  },
  selectorLabel: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  selectorValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C1E',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginHorizontal: 15,
  },
  mapWrapper: {
    width: '100%',
    height: width * 0.70,
    backgroundColor: '#F2F2F7',
    position: 'relative',
    overflow: 'hidden',
  },
  floatingFloorControls: {
    position: 'absolute',
    bottom: 10,
    right: 15,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
    flexDirection: 'column',
    gap: 5,
  },
  floorBtn: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  floorBtnActive: {
    backgroundColor: '#007AFF',
  },
  floorBtnText: {
    fontWeight: 'bold',
    color: '#8E8E93',
  },
  floorBtnTextActive: {
    color: 'white',
  },
  instructionsContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: -10, 
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 15,
  },
  instructionsHeader: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1C1C1E',
    marginBottom: 5,
  },
  instructionsSubHeader: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 20,
  },
  stepsList: {
    flex: 1,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  stepRowActive: {
    backgroundColor: '#E5F1FF',
    borderColor: '#007AFF',
  },
  stepRowCompleted: {
    opacity: 0.5,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
    marginRight: 15,
  },
  stepDotActive: {
    backgroundColor: '#34C759', // Verde para el paso actual
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  stepDotCompleted: {
    backgroundColor: '#A1C9F7',
  },
  stepText: {
    fontSize: 16,
    color: '#3A3A3C',
    fontWeight: '600',
    flex: 1,
  },
  stepTextActive: {
    fontWeight: '900',
    color: '#007AFF',
  },
  stepTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#8E8E93',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 25,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalItem: {
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalItemText: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalItemSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: 'bold',
  },
  modalCloseBtn: {
    marginTop: 25,
    backgroundColor: '#FF3B30',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCloseBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  }
});
