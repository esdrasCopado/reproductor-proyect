// /hooks/useVideoPlayer.ts
import { useRef, useState } from "react";
import { useNavigate } from 'react-router-dom';

interface Episode {
    episodeNumber: number;
    src: string;
    portadaEpisode: string;
    title: string;
    duration: string; // Aunque ya no se usa directamente, se mantiene para la interfaz
}

export const useVideoPlayer = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);

    const [controlsVisible, setControlsVisible] = useState(true);
    const controlsTimeoutRef = useRef<number | null>(null);
    const [episode, setEpisode] = useState<Episode | null>(null);
    const [allEpisodes, setAllEpisodes] = useState<Episode[]>([]);
    const [alertMessage, setAlertMessage] = useState('');

    const navigate = useNavigate();

    // Estado para manejar el progreso del video
    const [currentTime, setCurrentTime] = useState(0);
    // Estado para manejar el tiempo total del video
    const [progressPercentage, setProgressPercentage] = useState(0);

    // Función para alternar play/pause del video
    const togglePlayPause = () => {
        if (videoRef.current) {
            if (videoRef.current.paused) {
                videoRef.current.play();
                setIsPlaying(true);
            } else {
                videoRef.current.pause();
                setIsPlaying(false);
            }
        }
    };



    //Alternar pantalla completa
    const toggleFullScreen = () => {
        const container = document.querySelector('.fullscreen-video-container'); // O el elemento que quieres hacer pantalla completa

        if (container) {
            if (!document.fullscreenElement) {
                // Entrar en pantalla completa
                if (container.requestFullscreen) {
                    container.requestFullscreen();
                } else if ((container as any).mozRequestFullScreen) { // Firefox
                    (container as any).mozRequestFullScreen();
                } else if ((container as any).webkitRequestFullscreen) { // Chrome, Safari and Opera
                    (container as any).webkitRequestFullscreen();
                } else if ((container as any).msRequestFullscreen) { // IE/Edge
                    (container as any).msRequestFullscreen();
                }
            } else {
                // Salir de pantalla completa
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                } else if ((document as any).mozCancelFullScreen) { // Firefox
                    (document as any).mozCancelFullScreen();
                } else if ((document as any).webkitExitFullscreen) { // Chrome, Safari and Opera
                    (document as any).webkitExitFullscreen();
                } else if ((document as any).msExitFullscreen) { // IE/Edge
                    (document as any).msExitFullscreen();
                }
            }
        }
    };

    // Función para manejar el evento 'timeupdate' del video
    const handleTimeUpdate = () => {
        const video = videoRef.current;
        if (!video) return;

        const current = video.currentTime;
        const total = video.duration || 1;

        setCurrentTime(current);
        setProgressPercentage((current / total) * 100);
        setProgress((current / total) * 100);
    };


    // Función para manejar el evento 'loadedmetadata' del video
    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
            // Asegura que el progreso inicial sea 0%
            setProgressPercentage(0);
        }
    };

    // Función para buscar en el video
    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (videoRef.current) {
            const seekTime = parseFloat(e.target.value);
            videoRef.current.currentTime = seekTime;
            setCurrentTime(seekTime);
            // Actualiza el porcentaje de progreso inmediatamente al buscar
            setProgressPercentage((seekTime / duration) * 100 || 0);
        }
    };

    // Función para mostrar los controles y el cursor, y ocultarlos después de 3 segundos
    const handleMouseMove = () => {
        setControlsVisible(true); // Siempre muestra los controles al mover el ratón

        // Muestra el cursor del ratón
        document.body.style.cursor = 'default';

        // Limpia cualquier temporizador existente para evitar múltiples temporizadores
        if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current);
        }

        // Establece un nuevo temporizador para ocultar los controles y el cursor después de 3 segundos
        controlsTimeoutRef.current = setTimeout(() => {
            setControlsVisible(false);
            // Oculta el cursor del ratón
            document.body.style.cursor = 'none';
        }, 5000); // 3000 milisegundos = 3 segundos
    };

    // Función para pasar al siguiente episodio
    const handleNextEpisode = () => {
        if (!episode || allEpisodes.length === 0) return;

        const currentEpIndex = allEpisodes.findIndex(e => e.episodeNumber === episode.episodeNumber);
        if (currentEpIndex !== -1 && currentEpIndex < allEpisodes.length - 1) {
            const nextEpisode = allEpisodes[currentEpIndex + 1];
            window.history.pushState({}, '', `/episodes/${nextEpisode.episodeNumber}`);
            setEpisode(nextEpisode);
            setAlertMessage('');
        } else {
            setAlertMessage('¡No hay más episodios! Has llegado al final de la serie.');
        }
    };

    // Función para manejar el evento 'ended' del video
    const handleVideoEnded = () => {
        setIsPlaying(false);
        handleNextEpisode();
    };


    // Función para ocultar los controles al salir el ratón (si el video está reproduciéndose)
    const handleMouseLeave = () => {

    };


    // Función para formatear el tiempo (ej. 00:00)
    const formatTime = (timeInSeconds: number) => {
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    return {
        videoRef,
        isPlaying,
        togglePlayPause,
        toggleFullScreen,
        handleTimeUpdate,
        handleLoadedMetadata,
        progress,
        progressPercentage,
        currentTime,
        duration,
        setIsPlaying,
        handleSeek,
        handleMouseMove,
        controlsVisible,
        handleMouseLeave
    };

};

export default useVideoPlayer;
