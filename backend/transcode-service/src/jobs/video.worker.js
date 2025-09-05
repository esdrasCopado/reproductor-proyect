import { Worker } from 'bullmq';
import Ffmpeg from 'fluent-ffmpeg';
import fs from 'fs/promises';
import path from 'path';

const redisConnection = {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: process.env.REDIS_PORT || 6379,
};

// ====================================================================
// FUNCIONES AUXILIARES
// ====================================================================

async function generateMasterPlaylist(outputPath, renditions) {
    const masterPlaylistContent = `#EXTM3U\n` + renditions.map(rend =>
        `#EXT-X-STREAM-INF:BANDWIDTH=${rend.bandwidth},RESOLUTION=${rend.resolution}\n${rend.name}/${rend.name}.m3u8`
    ).join('\n');

    await fs.writeFile(`${outputPath}/playlist.m3u8`, masterPlaylistContent);
    console.log(`[ÉXITO] Manifiesto maestro creado en ${outputPath}/playlist.m3u8`);
}

function slugify(text) {
    if (!text) return `track-${Date.now()}`;
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
}

async function generateHlsRenditions(videoPath, outputPath, renditions, streamsInfo) {
    const videoPromises = renditions.map(rend => {
        return new Promise((resolve, reject) => {
            const command = Ffmpeg(videoPath)
                .on('end', () => {
                    console.log(`[COMPLETADO] Tarea de video '${rend.name}' finalizada.`);
                    resolve();
                })
                .on('error', (err) => {
                    console.error(`[ERROR] Tarea de video '${rend.name}' falló:`, err.message);
                    reject(err);
                });

            command.output(`${outputPath}/${rend.name}/${rend.name}.m3u8`).outputOptions([
                `-map ${streamsInfo.videoStream.index}`,
                `-map ${streamsInfo.mainAudioStream.index}`,
                `-c:v h264`, `-b:v ${rend.videoBitrate}`, `-s ${rend.resolution}`,
                `-c:a aac`, `-b:a ${rend.audioBitrate}`, `-ac 2`,
                '-f hls', '-hls_time 10', '-hls_list_size 0',
                `-hls_segment_filename ${outputPath}/${rend.name}/segment_%03d.ts`
            ]);
            command.run();
        });
    });
    return Promise.all(videoPromises);
}

async function extractAudioTracks(videoPath, outputPath, allAudioStreams) {
    const audioPromises = allAudioStreams.map(audioTrack => {
        return new Promise((resolve, reject) => {
            const safeFileName = slugify(audioTrack.title);
            const command = Ffmpeg(videoPath)
                .on('end', () => {
                    console.log(`[COMPLETADO] Extracción de audio '${safeFileName}' finalizada.`);
                    resolve();
                })
                .on('error', (err) => {
                    console.error(`[ERROR] Extracción de audio '${safeFileName}' falló:`, err.message);
                    reject(err);
                });

            command.output(`${outputPath}/audio/${safeFileName}.aac`).outputOptions([
                `-map ${audioTrack.index}`,
                '-c:a aac',
                '-b:a 192k',
                '-ac 2' // Downmix a estéreo
            ]);
            command.run();
        });
    });
    return Promise.all(audioPromises);
}

// Función para transcodificar a otros formatos (mp4, mov, etc.)
async function transcodeToFormat(videoPath, outputPath, outputFormat, streamsInfo) {
    return new Promise((resolve, reject) => {
        const outputFile = `${outputPath}/output.${outputFormat}`;
        
        const command = Ffmpeg(videoPath)
            .on('end', () => {
                console.log(`[COMPLETADO] Transcodificación a ${outputFormat} finalizada.`);
                resolve(outputFile);
            })
            .on('error', (err) => {
                console.error(`[ERROR] Transcodificación a ${outputFormat} falló:`, err.message);
                reject(err);
            })
            .on('progress', (progress) => {
                console.log(`[PROGRESO] ${outputFormat}: ${Math.round(progress.percent)}%`);
            });

        // Configurar opciones según el formato
        let outputOptions = [
            `-map ${streamsInfo.videoStream.index}`,
            `-map ${streamsInfo.mainAudioStream.index}`,
            '-c:v h264',
            '-c:a aac',
            '-preset fast',
            '-crf 23'
        ];

        if (outputFormat === 'mp4') {
            outputOptions.push('-movflags', '+faststart'); // Para streaming web
        }

        command.output(outputFile).outputOptions(outputOptions);
        command.run();
    });
}

// ====================================================================
// ORQUESTADOR PRINCIPAL: EL WORKER
// ====================================================================
const worker = new Worker('video-transcoding', async (job) => {
    const { videoPath, videoId, outputFormat } = job.data;
    console.log(`[INICIO] Procesando video: ${videoId}, formato: ${outputFormat}`);

    const outputPath = `/usr/src/app/output/${videoId}`;

    try {
        // 1. ANÁLISIS: Obtener información del video
        const streamsInfo = await new Promise((resolve, reject) => {
            Ffmpeg.ffprobe(videoPath, (err, metadata) => {
                if (err) return reject(err);

                const videoStream = metadata.streams.find(s => s.codec_type === 'video');
                if (!videoStream) return reject(new Error('No se encontró stream de video.'));

                const allAudioStreams = metadata.streams
                    .filter(s => s.codec_type === 'audio')
                    .map((s, i) => ({
                        index: `0:${s.index}`,
                        title: s.tags?.title || s.tags?.language || `track${i}`,
                        language: s.tags?.language || 'unknown',
                    }));

                if (allAudioStreams.length === 0) return reject(new Error('No se encontró ningún stream de audio.'));

                const mainAudioStream = allAudioStreams.find(s => ['spa', 'es'].includes(s.language?.toLowerCase())) || allAudioStreams[0];

                resolve({
                    videoStream: {
                        index: `0:${videoStream.index}`,
                        resolution: `${videoStream.width}x${videoStream.height}`,
                        bandwidth: parseInt(videoStream.bit_rate, 10) || 5000000,
                    },
                    mainAudioStream,
                    allAudioStreams
                });
            });
        });
        
        console.log('[INFO] Pista de video principal:', streamsInfo.videoStream.index);
        console.log('[INFO] Pista de audio principal:', streamsInfo.mainAudioStream.title, `(${streamsInfo.mainAudioStream.index})`);

        // 2. CREAR DIRECTORIO DE SALIDA
        await fs.mkdir(outputPath, { recursive: true });

        // 3. PROCESAR SEGÚN EL FORMATO SOLICITADO
        if (outputFormat === 'm3u8') {
            // Lógica HLS existente
            console.log('[INFO] Total de pistas de audio encontradas:', streamsInfo.allAudioStreams.length);

            const videoRenditions = [];
            const originalHeight = parseInt(streamsInfo.videoStream.resolution.split('x')[1]);

            // Añade la calidad "original" siempre
            videoRenditions.push({ 
                name: 'original', 
                resolution: streamsInfo.videoStream.resolution, 
                bandwidth: streamsInfo.videoStream.bandwidth, 
                videoBitrate: `${Math.floor(streamsInfo.videoStream.bandwidth / 1000)}k`, 
                audioBitrate: '192k' 
            });

            // Añade 1080p SOLO si el video original supera 1080p
            if (originalHeight > 1080) {
                videoRenditions.push({ 
                    name: '1080p',
                    resolution: '1920x1080', 
                    videoBitrate: '3000k', 
                    audioBitrate: '192k', 
                    bandwidth: 3000000 
                });
            }

            // Añade 720p SOLO si el video original es 720p o superior
            if (originalHeight >= 720) {
                videoRenditions.push({ 
                    name: '720p', 
                    resolution: '1280x720', 
                    videoBitrate: '1500k', 
                    audioBitrate: '128k', 
                    bandwidth: 1500000 
                });
            }
            
            
            console.log('[INFO] Calidades de video a generar:', videoRenditions.map(r => r.name));

            // Crear directorios para HLS
            for (const rend of videoRenditions) {
                await fs.mkdir(`${outputPath}/${rend.name}`, { recursive: true });
            }
            await fs.mkdir(`${outputPath}/audio`, { recursive: true });

            // Ejecutar tareas en paralelo
            console.log('[PROCESANDO] Iniciando tareas de video y audio en paralelo...');
            await Promise.all([
                generateHlsRenditions(videoPath, outputPath, videoRenditions, streamsInfo),
                extractAudioTracks(videoPath, outputPath, streamsInfo.allAudioStreams)
            ]);

            // Crear manifiesto maestro
            await generateMasterPlaylist(outputPath, videoRenditions);

        } else {
            // Transcodificar a otros formatos (mp4, mov, webm, mkv)
            console.log(`[PROCESANDO] Transcodificando a formato ${outputFormat}...`);
            const outputFile = await transcodeToFormat(videoPath, outputPath, outputFormat, streamsInfo);
            console.log(`[COMPLETADO] Archivo generado: ${outputFile}`);
        }
        
        try {
            await fs.unlink(videoPath);
            console.log(`[LIMPIEZA] Archivo fuente eliminado: ${videoPath}`);
        } catch (err) {
            console.error(`[ADVERTENCIA] No se pudo eliminar el archivo fuente: ${videoPath}`, err);
        }
        
        console.log('[COMPLETADO] Todas las tareas han finalizado.');
        return { status: 'Completed', outputPath, outputFormat };

    } catch (error) {
        console.log(`[LIMPIEZA] Fallo en el procesamiento. Limpiando archivos para ${videoId}...`);
        await fs.rm(outputPath, { recursive: true, force: true }).catch(err => console.error('Error en limpieza:', err));
        throw error;
    }
}, { connection: redisConnection, concurrency: 1 });

console.log('Worker iniciado y esperando trabajos...');

worker.on('completed', job => {
  console.log(`[WORKER] Job ${job.id} completado exitosamente`);
});

worker.on('failed', (job, err) => {
  console.error(`[WORKER] Job ${job?.id} falló:`, err.message);
});

worker.on('error', err => {
  console.error('[WORKER] Error general:', err);
});