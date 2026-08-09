function runDijkstra() {
  const input = document.getElementById("graph").value.trim();
  const start = document.getElementById("start").value.trim();
  const distancesDiv = document.getElementById("distances");
  const pathsDiv = document.getElementById("paths");

  distancesDiv.textContent = "";
  pathsDiv.textContent = "";

  if (!input || !start) {
    alert("Please enter both the graph and the start node.");
    return;
  }

  const graph = {};
  try {
    input.split(";").forEach(part => {
      const [node, ...edges] = part.split(",").map(s => s.trim());
      if (!node || edges.length % 2 !== 0) throw new Error("Invalid format");

      graph[node] = {};
      for (let i = 0; i < edges.length; i += 2) {
        const neighbor = edges[i];
        const weight = parseInt(edges[i + 1], 10);
        if (!neighbor || isNaN(weight)) throw new Error("Invalid weight");
        graph[node][neighbor] = weight;
      }
    });
  } catch (e) {
    alert("Invalid graph input format. Example: A,B,1,C,2;B,C,1");
    return;
  }

  const distances = {};
  const previous = {};
  const pq = new Set(Object.keys(graph));

  for (const node of pq) {
    distances[node] = Infinity;
    previous[node] = null;
  }
  if (!(start in distances)) {
    alert("Start node not found in graph.");
    return;
  }
  distances[start] = 0;

  while (pq.size > 0) {
    let minNode = null;
    for (const node of pq) {
      if (minNode === null || distances[node] < distances[minNode]) {
        minNode = node;
      }
    }

    if (minNode === null || distances[minNode] === Infinity) break;

    pq.delete(minNode);

    for (const neighbor in graph[minNode]) {
      const alt = distances[minNode] + graph[minNode][neighbor];
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = minNode;
      }
    }
  }

  let distOutput = "";
  let pathOutput = "";

  for (const node in distances) {
    const distance = distances[node] === Infinity ? "∞" : distances[node];
    distOutput += `${node} : ${distance}\n`;

    if (distances[node] === Infinity) {
      pathOutput += `${node} : No path\n`;
      continue;
    }

    let path = node;
    let trace = node;
    while (previous[trace]) {
      trace = previous[trace];
      path = `${trace} → ${path}`;
    }
    pathOutput += `${node} : ${path}\n`;
  }

  distancesDiv.textContent = distOutput.trim();
  pathsDiv.textContent = pathOutput.trim();
}
