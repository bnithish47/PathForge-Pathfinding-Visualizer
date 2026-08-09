const canvas = document.getElementById('graphCanvas');
const ctx = canvas.getContext('2d');

// Graph data
const graph = {
    A: { B: 5, C: 10 },
    B: { A: 5, D: 7, E: 12 },
    C: { A: 10, F: 15 },
    D: { B: 7, F: 8, G: 11 },
    E: { B: 12, H: 10 },
    F: { D: 8, C: 15, H: 6 },
    G: { D: 11, H: 9 },
    H: { E: 10, F: 6, G: 9 }
};

const positions = {
    A: [520, 200],
    B: [500, 120],
    C: [340, 80],
    D: [190, 120],
    E: [130, 200],
    F: [190, 300],
    G: [340, 350],
    H: [520, 300]
};

// Draw the graph
function drawGraph() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw edges
    for (const [node, neighbors] of Object.entries(graph)) {
        for (const [neighbor, weight] of Object.entries(neighbors)) {
            const [x1, y1] = positions[node];
            const [x2, y2] = positions[neighbor];

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = '#000';
            ctx.stroke();

            // Draw weight
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;
            ctx.fillStyle = 'blue';
            ctx.font = '12px Arial';
            ctx.fillText(weight, midX, midY);
        }
    }

    // Draw nodes
    for (const [node, [x, y]] of Object.entries(positions)) {
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, 2 * Math.PI);
        ctx.fillStyle = '#90ee90';
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.stroke();

        ctx.fillStyle = '#000';
        ctx.font = '16px Arial';
        ctx.fillText(node, x - 5, y + 5);
    }
}

// Priority Queue
class PriorityQueue {
    constructor() {
        this.queue = [];
    }

    enqueue(element, priority) {
        this.queue.push({ element, priority });
        this.queue.sort((a, b) => a.priority - b.priority);
        this.render();
    }

    dequeue() {
        const item = this.queue.shift();
        this.render();
        return item;
    }

    isEmpty() {
        return this.queue.length === 0;
    }

    render() {
        const queueDiv = document.getElementById('priorityQueue');
        queueDiv.innerHTML = ''; // Clear previous content

        if (this.queue.length === 0) {
            queueDiv.textContent = 'Priority Queue is empty.';
        } else {
            this.queue.forEach(item => {
                const div = document.createElement('div');
                div.className = 'node';
                div.textContent = `${item.element} (Priority: ${item.priority})`;
                queueDiv.appendChild(div);
            });
        }
    }
}

// Update iterations table
function updateIterationsTable(iteration, currentNode, neighbor, newDistance, queueState) {
    const tableBody = document.getElementById('iterationsTable').querySelector('tbody');
    const row = document.createElement('tr');

    row.innerHTML = `
        <td>${iteration}</td>
        <td>${currentNode}</td>
        <td>${neighbor}</td>
        <td>${newDistance < Infinity ? newDistance : '-'}</td>
        <td>${queueState}</td>
    `;

    tableBody.appendChild(row);
}

// Dijkstra's Algorithm
async function findShortestPath(start, target) {
    const distances = {};
    const prev = {};
    const pq = new PriorityQueue();

    for (const node in graph) {
        distances[node] = Infinity;
        prev[node] = null;
    }
    distances[start] = 0;
    pq.enqueue(start, 0);

    let iteration = 1;

    const updateQueue = async () => {
        pq.render();
        await new Promise(resolve => setTimeout(resolve, 1000)); // Pause for visualization
    };

    while (!pq.isEmpty()) {
        await updateQueue();

        const { element: currentNode } = pq.dequeue();

        if (currentNode === target) break;

        for (const [neighbor, weight] of Object.entries(graph[currentNode])) {
            const newDist = distances[currentNode] + weight;

            updateIterationsTable(
                iteration,
                currentNode,
                neighbor,
                newDist < distances[neighbor] ? newDist : '-',
                JSON.stringify(pq.queue.map(q => `${q.element} (${q.priority})`))
            );

            iteration++;

            if (newDist < distances[neighbor]) {
                distances[neighbor] = newDist;
                prev[neighbor] = currentNode;
                pq.enqueue(neighbor, newDist);
            }
        }
    }

    const path = [];
    let current = target;
    while (current) {
        path.unshift(current);
        current = prev[current];
    }

    document.getElementById('shortestPath').textContent = 
        `${path.join(' -> ')} (Distance: ${distances[target]})`;

    pq.render();
}

// Handle user input for dynamic visualization
function runDijkstra() {
    const startNode = document.getElementById('startNode').value.trim();
    const targetNode = document.getElementById('targetNode').value.trim();

    if (!startNode || !targetNode) {
        alert("Please enter both start and target nodes.");
        return;
    }

    if (!graph[startNode] || !graph[targetNode]) {
        alert("Invalid nodes. Please ensure the nodes exist in the graph.");
        return;
    }

    // Clear previous table data and shortest path display
    document.getElementById('iterationsTable').querySelector('tbody').innerHTML = '';
    document.getElementById('shortestPath').textContent = '';

    findShortestPath(startNode, targetNode);
}

// Initial graph rendering
drawGraph();
