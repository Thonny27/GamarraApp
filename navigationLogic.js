export const graph = {
  'Entrada': { 'Pasillo Central 1': 10 },
  'Pasillo Central 1': { 'Entrada': 10, 'Stand 101': 5, 'Stand 102': 5, 'Pasillo Central 2': 15 },
  'Stand 101': { 'Pasillo Central 1': 5 },
  'Stand 102': { 'Pasillo Central 1': 5 },
  'Pasillo Central 2': { 'Pasillo Central 1': 15, 'Stand 103': 5, 'Escaleras Piso 1': 10 },
  'Stand 103': { 'Pasillo Central 2': 5 },
  'Escaleras Piso 1': { 'Pasillo Central 2': 10, 'Escaleras Piso 2': 15 },
  'Escaleras Piso 2': { 'Escaleras Piso 1': 15, 'Pasillo Superior 1': 10 },
  'Pasillo Superior 1': { 'Escaleras Piso 2': 10, 'Stand 201': 5, 'Stand 202': 5 },
  'Stand 201': { 'Pasillo Superior 1': 5 },
  'Stand 202': { 'Pasillo Superior 1': 5 },
};

// Coordenadas mapeadas a la imagen (X, Y)
export const nodeCoordinates = {
  'Entrada': { x: 200, y: 350 },
  'Pasillo Central 1': { x: 200, y: 280 },
  'Stand 101': { x: 100, y: 280 },
  'Stand 102': { x: 300, y: 280 },
  'Pasillo Central 2': { x: 200, y: 150 },
  'Stand 103': { x: 100, y: 150 },
  'Escaleras Piso 1': { x: 200, y: 50 },
  'Escaleras Piso 2': { x: 200, y: 50 },
  'Pasillo Superior 1': { x: 200, y: 150 },
  'Stand 201': { x: 100, y: 150 },
  'Stand 202': { x: 300, y: 150 },
};

export const nodeFloors = {
  'Entrada': 1,
  'Pasillo Central 1': 1,
  'Stand 101': 1,
  'Stand 102': 1,
  'Pasillo Central 2': 1,
  'Stand 103': 1,
  'Escaleras Piso 1': 1,
  'Escaleras Piso 2': 2,
  'Pasillo Superior 1': 2,
  'Stand 201': 2,
  'Stand 202': 2,
};

export const findShortestPath = (graph, startNode, endNode) => {
  let distances = {};
  let prev = {};
  let pq = new Set(Object.keys(graph));

  for (let node of pq) {
    distances[node] = Infinity;
    prev[node] = null;
  }
  distances[startNode] = 0;

  while (pq.size > 0) {
    let minNode = null;
    for (let node of pq) {
      if (minNode === null || distances[node] < distances[minNode]) {
        minNode = node;
      }
    }

    if (distances[minNode] === Infinity) break;
    pq.delete(minNode);
    if (minNode === endNode) break;

    for (let neighbor in graph[minNode]) {
      let alt = distances[minNode] + graph[minNode][neighbor];
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        prev[neighbor] = minNode;
      }
    }
  }

  let path = [];
  let u = endNode;
  while (u !== null) {
    path.unshift(u);
    u = prev[u];
  }

  return path[0] === startNode ? path : [];
};
