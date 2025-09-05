// video-repository/src/server.js
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const server = Fastify({ logger: true });
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Ruta a la carpeta output del transcode-service
const outputPath = path.resolve(__dirname, '../../transcode-service/output');

// Servir archivos estáticos (para HLS .ts y .m3u8 internos)
server.register(fastifyStatic, {
  root: outputPath,
  prefix: '/videos/', // => http://localhost:3002/videos/:id/...
});

// GET /video/:id  → devuelve la playlist.m3u8 principal
server.get('/video/:id', async (request, reply) => {
  const { id } = request.params;
  const playlistFile = path.join(outputPath, id, 'playlist.m3u8');

  try {
    const data = await fs.readFile(playlistFile, 'utf-8');
    reply
      .type('application/vnd.apple.mpegurl') // tipo correcto para m3u8
      .send(data);
  } catch (err) {
    request.log.error(err);
    reply.status(404).send({ error: 'Video not found' });
  }
});

const start = async () => {
  try {
    await server.listen({ port: 3003, host: '0.0.0.0' });
    console.log('video-repository escuchando en http://localhost:3002');
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
