// src/server.js
import Fastify from 'fastify';
import transcodeRoutes from './routes/V1/transcode.route.js';
import multipart from '@fastify/multipart';
import { videoQueue } from './queues/video.queue.js';

const server = Fastify({
  logger: true,
  // Configuración de timeouts para evitar conexiones colgadas
  connectionTimeout: 30000,
  keepAliveTimeout: 5000,
  requestTimeout: 30000,
});

// Registrar plugins de forma asíncrona con manejo de errores
const registerPlugins = async () => {
  try {
    // Registrar multipart
    await server.register(multipart, {
      limits: { fileSize: 10 * 1024 * 1024 * 1024 } // 10GB
    });

    // Registrar rutas
    await server.register(transcodeRoutes, { prefix: '/api/v1' });
    
  } catch (err) {
    console.error('Error registrando plugins:', err);
    throw err;
  }
};

// Endpoint de salud
server.get('/health', async (request, reply) => {
  try {
    await videoQueue.client.ping();
    return { 
      status: 'ok', 
      redis: 'connected',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    reply.status(500);
    return { 
      status: 'error', 
      redis: 'disconnected', 
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
});

// Endpoint raíz para verificar que funciona
server.get('/', async (request, reply) => {
  return { 
    message: 'Transcode Service is running',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  };
});

// Manejo graceful de shutdown
const gracefulShutdown = async (signal) => {
  console.log(`Recibida señal ${signal}, cerrando servidor...`);
  try {
    await server.close();
    await videoQueue.close();
    console.log('Servidor cerrado correctamente');
    process.exit(0);
  } catch (err) {
    console.error('Error durante shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Función principal
const start = async () => {
  try {
    // Registrar plugins primero
    await registerPlugins();
    
    // Iniciar servidor
    await server.listen({ port: 3001, host: '0.0.0.0' });
    server.log.info(`Servidor 'transcode-service' escuchando en el puerto 3001`);
    
  } catch (err) {
    console.error('Error al iniciar servidor:', err);
    server.log.error(err);
    process.exit(1);
  }
};

start();