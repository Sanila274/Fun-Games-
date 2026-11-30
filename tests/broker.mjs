// Local MQTT broker over WebSocket, for testing without the internet.
// Use the site with ?broker=ws://localhost:8883
import Aedes from 'aedes';
import { createServer } from 'node:http';
import ws from 'websocket-stream';
const port = Number(process.argv[2] || 8883);
const aedes = new Aedes();
const server = createServer();
ws.createServer({ server }, aedes.handle);
server.listen(port, () => console.log('broker on ws://localhost:' + port));
