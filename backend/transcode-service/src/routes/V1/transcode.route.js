// src/routes/V1/transcode.route.js
import { videoQueue } from '../../queues/video.queue.js';
import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';

export default async function (fastify, opts) {
    
    fastify.post('/transcode', async (request, reply) => {
        console.log("Request attempting to upload file and transcode");

        try {
            // Verificar si es una petición multipart
            if (!request.isMultipart()) {
                return reply.status(400).send({ 
                    error: 'Request must be multipart/form-data' 
                });
            }

            let videoFile = null;
            let outputFormat = null;
            let videoPath = null;

            // Procesar cada parte de forma secuencial
            const parts = request.parts();
            
            for await (const part of parts) {
                console.log(`Processing part: ${part.fieldname}, type: ${part.type}`);
                
                if (part.fieldname === 'videoFile' && part.type === 'file') {
                    // Procesar inmediatamente el archivo
                    const uniqueName = `${Date.now()}-${part.filename}`;
                    videoPath = path.join('/usr/src/app/videos', uniqueName);
                    
                    // Crear el directorio si no existe
                    const videosDir = path.dirname(videoPath);
                    await fs.promises.mkdir(videosDir, { recursive: true });
                    
                    // Escribir el archivo inmediatamente
                    const writeStream = fs.createWriteStream(videoPath);
                    await pipeline(part.file, writeStream);
                    
                    videoFile = {
                        filename: part.filename,
                        mimetype: part.mimetype,
                        path: videoPath
                    };
                    
                    console.log(`File saved to: ${videoPath}`);
                    
                } else if (part.fieldname === 'outputFormat' && part.type === 'field') {
                    outputFormat = part.value;
                    console.log(`Output format: ${outputFormat}`);
                    
                } else {
                    // Consumir cualquier otra parte
                    part.resume();
                }
            }

            // Validar la presencia del archivo y formato de salida
            if (!videoFile) {
                return reply.status(400).send({ 
                    error: 'Missing video file. Field name should be "videoFile"' 
                });
            }

            if (!outputFormat) {
                return reply.status(400).send({ 
                    error: 'Missing outputFormat field' 
                });
            }

            // Validar que el formato de salida sea uno de los permitidos
            const validFormats = ['m3u8', 'mp4', 'mov', 'webm', 'mkv'];
            if (!validFormats.includes(outputFormat)) {
                // Limpiar el archivo si el formato es inválido
                await fs.promises.unlink(videoPath).catch(() => {});
                return reply.status(400).send({ 
                    error: `Invalid outputFormat: ${outputFormat}. Supported formats are: ${validFormats.join(', ')}` 
                });
            }

            // Agregar el trabajo a la cola con la ruta del video
            const job = await videoQueue.add('transcode', {
                videoId: Date.now(),
                videoPath,
                outputFormat,
            });

            return reply.status(200).send({
                message: 'File uploaded and job added to the queue',
                jobId: job.id,
                filePath: videoPath,
                filename: videoFile.filename,
                outputFormat
            });

        } catch (error) {
            // Si ocurre un error, eliminar el archivo parcialmente creado
            if (videoPath) {
                await fs.promises.unlink(videoPath).catch(() => {
                    console.log('No file to clean up or cleanup failed');
                });
            }
            
            console.error('Error in transcode route:', error);
            fastify.log.error(error);
            return reply.status(500).send({ 
                error: 'Failed to upload file or add job to the queue',
                details: error.message 
            });
        }
    });
}