/**
 * 
 * // src/jobs/viceo.worker.js

import { Worker } from 'bullmq';

import Ffmpeg from 'fluent-ffmpeg';

import fs from 'fs/promises';



const redisConnection = {

    host: process.env.REDIS_HOST || '127.0.0.1',

    port: process.env.REDIS_PORT || 6379,

};



async function generateMasterPlaylist(outputPath, renditions) {

    const masterPlaylistContent = `#EXTM3U\n` +

        renditions.map(rend =>

            `#EXT-X-STREAM-INF:BANDWIDTH=${rend.bandwidth},RESOLUTION=${rend.resolution}\n${rend.name}/${rend.name}.m3u8`

        ).join('\n');



    await fs.writeFile(`${outputPath}/playlist.m3u8`, masterPlaylistContent);

    console.log(`[ÉXITO] Manifiesto maestro creado en ${outputPath}/playlist.m3u8`);

}



const worker = new Worker('video-transcoding', async (job) => {

    const { videoPath, videoId } = job.data;

    console.log(`[INICIO] Procesando video: ${videoId}`);



    const outputPath = `output/${videoId}`;



    // 1. Detección de metadatos con ffprobe

    let originalMetadata;

    try {

        originalMetadata = await new Promise((resolve, reject) => {

            Ffmpeg.ffprobe(videoPath, (err, metadata) => {

                if (err) return reject(err);

                const stream = metadata.streams.find(s => s.codec_type === 'video');

                if (!stream) return reject(new Error('No se encontró stream de video.'));

                resolve({

                    resolution: `${stream.width}x${stream.height}`,

                    bandwidth: parseInt(stream.bit_rate, 10) || 5000000,

                });

            });

        });

    } catch (error) {

        console.error(`[ERROR] No se pudo leer los metadatos de ${videoPath}:`, error);

        throw error; // Falla el trabajo si no se pueden leer los metadatos

    }



    // 2. Preparación de directorios y configuración de renditions

    const renditions = [

        { name: 'original', ...originalMetadata, task: 'remux' },

        { name: '720p', resolution: '1280x720', videoBitrate: '1500k', audioBitrate: '128k', bandwidth: 1500000, task: 'transcode' },

    ];



    try {

        await fs.access(videoPath);

        for (const rend of renditions) {

            await fs.mkdir(`${outputPath}/${rend.name}`, { recursive: true });

        }

    } catch (error) {

        console.error(`[ERROR] Fallo en la preparación de archivos para ${videoId}:`, error);

        throw error;

    }



    // 3. Creación y ejecución de promesas de FFmpeg en paralelo (Sugerencia 1)

    try {

        const processingPromises = renditions.map(rend => {

            return new Promise((resolve, reject) => {

                const command = Ffmpeg(videoPath)

                    .on('start', () => console.log(`[PROCESANDO] Iniciando tarea '${rend.name}' para ${videoId}...`))

                    .on('end', () => {

                        console.log(`[COMPLETADO] Tarea '${rend.name}' finalizada para ${videoId}.`);

                        resolve();

                    })

                    .on('error', (err) => {

                        console.error(`[ERROR] Tarea '${rend.name}' falló para ${videoId}:`, err.message);

                        reject(err);

                    });



                let outputOptions = [];

                if (rend.task === 'remux') {

                    outputOptions.push(

                        `-map 0:v:0`,           // fuerza el primer video

                        `-map 0:a:1`,           // fuerza segunda pista de audio (Español AC3)

                        `-c:v h264`,

                        `-b:v 5000k`,

                        `-c:a aac`,

                        `-b:a 192k`,

                        `-ac 2`                 // convierte a estéreo

                    );

                } else {

                    outputOptions.push(

                        `-map 0:v:0`,

                        `-map 0:a:1`,

                        `-c:v h264`, `-b:v ${rend.videoBitrate}`, `-s ${rend.resolution}`,

                        `-c:a aac`, `-b:a ${rend.audioBitrate}`, `-ac 2`

                    );

                }





                outputOptions.push(

                    '-f hls', '-hls_time 10', '-hls_list_size 0',

                    `-hls_segment_filename ${outputPath}/${rend.name}/segment_%03d.ts`

                );



                command.output(`${outputPath}/${rend.name}/${rend.name}.m3u8`).outputOptions(outputOptions);

                command.run();

            });

        });



        // Espera a que todas las tareas de FFmpeg terminen

        await Promise.all(processingPromises);



        // Si todas terminaron con éxito, genera el manifiesto maestro

        await generateMasterPlaylist(outputPath, renditions);



        // Devuelve el resultado final del trabajo

        return { status: 'Completed', outputPath, manifest: `${outputPath}/playlist.m3u8` };



    } catch (error) {

        // Si alguna de las promesas de FFmpeg falla, entra aquí

        console.log(`[LIMPIEZA] Uno o más procesos fallaron. Limpiando archivos para ${videoId}...`);

        await fs.rm(outputPath, { recursive: true, force: true });

        console.log(`[LIMPIEZA] Directorio eliminado: ${outputPath}`);

        throw error; // Vuelve a lanzar el error para que el trabajo se marque como fallido

    }

}, { connection: redisConnection, concurrency: 2 });



worker.on('completed', (job, result) => {

    console.log(`[COMPLETADO] Trabajo ${job.id} finalizado. Resultado:`, result);

});



worker.on('failed', (job, err) => {

    console.log(`[FALLIDO] Trabajo ${job.id} falló con el error: ${err.message}`);

});



import { Worker } from 'bullmq';

import Ffmpeg from 'fluent-ffmpeg';

import fs from 'fs/promises';



const redisConnection = {



    host: process.env.REDIS_HOST || '127.0.0.1',



    port: process.env.REDIS_PORT || 6379,



};







async function generateMasterPlaylist(outputPath, renditions) {



    const masterPlaylistContent = `#EXTM3U\n` +

        renditions.map(rend =>

            `#EXT-X-STREAM-INF:BANDWIDTH=${rend.bandwidth},RESOLUTION=${rend.resolution}\n${rend.name}/${rend.name}.m3u8`).join('\n');





    await fs.writeFile(`${outputPath}/playlist.m3u8`, masterPlaylistContent);

    console.log(`[ÉXITO] Manifiesto maestro creado en ${outputPath}/playlist.m3u8`);



}



// NUEVA FUNCIÓN: Convierte un título como "Español (AC3 5.1)" a "espanol-ac3-5-1"

function slugify(text) {

    if (!text) return `track-${Date.now()}`;

    return text.toString().toLowerCase()

        .replace(/\s+/g, '-')           // Reemplaza espacios con -

        .replace(/[^\w\-]+/g, '')       // Quita caracteres no alfanuméricos

        .replace(/\-\-+/g, '-')         // Reemplaza múltiples - con uno solo

        .replace(/^-+/, '')             // Quita - del inicio

        .replace(/-+$/, '');            // Quita - del final

}



const worker = new Worker('video-transcoding', async (job) => {

    const { videoPath, videoId } = job.data;

    console.log(`[INICIO] Procesando video: ${videoId}`);



    const outputPath = `output/${videoId}`;



    // 1. Detección AVANZADA de todas las pistas

    let streamsInfo;

    try {

        streamsInfo = await new Promise((resolve, reject) => {

            Ffmpeg.ffprobe(videoPath, (err, metadata) => {

                if (err) return reject(err);



                const videoStream = metadata.streams.find(s => s.codec_type === 'video');

                if (!videoStream) return reject(new Error('No se encontró stream de video.'));



                // Obtenemos TODAS las pistas de audio

                const allAudioStreams = metadata.streams

                    .filter(s => s.codec_type === 'audio')

                    .map((s, i) => ({

                        index: `0:${s.index}`,

                        title: s.tags?.title || s.tags?.language || `track${i}`,

                        language: s.tags?.language || 'unknown',

                    }));



                if (allAudioStreams.length === 0) return reject(new Error('No se encontró ningún stream de audio.'));



                // Seleccionamos un audio principal para el video (ej. español o el primero)

                let mainAudioStream = allAudioStreams.find(s => s.language === 'spa') || allAudioStreams[0];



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

        console.log('[INFO] Pistas de audio encontradas:', streamsInfo.allAudioStreams.map(s => s.title));

    } catch (error) { }



    // 2. Preparación de directorios

    const videoRenditions = [ ];

    try {

        await fs.access(videoPath);

        // Directorios para HLS

        for (const rend of videoRenditions) {

            await fs.mkdir(`${outputPath}/${rend.name}`, { recursive: true });

        }

        // Directorio para los audios extraídos

        await fs.mkdir(`${outputPath}/audio`, { recursive: true });

    } catch (error) { }



    // 3. Creación y ejecución de promesas en paralelo

    try {

        // TAREA A: Generar los videos HLS

        const videoPromises = videoRenditions.map(rend => {

            return new Promise((resolve, reject) => {

                const command = Ffmpeg(videoPath)

                    .on('end', resolve)

                    .on('error', reject);



                command.output(`${outputPath}/${rend.name}/${rend.name}.m3u8`).outputOptions([

                    `-map ${streamsInfo.videoStream.index}`,

                    `-map ${streamsInfo.mainAudioStream.index}`,

                    // ... tus opciones de transcodificación de video

                ]);

                command.run();

            });

        });



        // TAREA B: Extraer todas las pistas de audio

        const audioPromises = streamsInfo.allAudioStreams.map(audioTrack => {

            return new Promise((resolve, reject) => {

                const safeFileName = slugify(audioTrack.title);

                const command = Ffmpeg(videoPath)

                    .on('end', resolve)

                    .on('error', reject);



                command.output(`${outputPath}/audio/${safeFileName}.aac`).outputOptions([

                    `-map ${audioTrack.index}`,

                    '-c:a aac',

                    '-b:a 192k',

                    '-ac 2' // Downmix a estéreo para máxima compatibilidad

                ]);

                command.run();

            });

        });



        // Ejecuta todas las tareas (video y audio) al mismo tiempo

        await Promise.all([...videoPromises, ...audioPromises]);



        // Genera el manifiesto maestro para el video si todo salió bien

        await generateMasterPlaylist(outputPath, videoRenditions);



        return { status: 'Completed', outputPath };

    } catch (error) {

        console.log(`[LIMPIEZA] Fallo en el procesamiento. Limpiando archivos para ${videoId}...`);

        await fs.rm(outputPath, { recursive: true, force: true });

        throw error;

    }

}, { connection: redisConnection, concurrency: 1 }); // Baja la concurrencia, ahora hay más procesos por trabajo



que tine de diferente entre los dos
 **/