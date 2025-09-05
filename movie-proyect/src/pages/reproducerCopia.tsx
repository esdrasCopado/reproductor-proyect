// src/pages/VideoReproducerPage.tsx
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate  } from 'react-router-dom';
import "../styles/EpisodePage.css"; // Mantén esto si tienes estilos adicionales, pero los principales estarán inline

interface Episode {
  episodeNumber: number;
  src: string;
  portadaEpisode: string;
  title: string;
  duration: string; // Aunque ya no se usa directamente, se mantiene para la interfaz
}

interface SeriesData {
  episodes: Episode[];
}

function VideoReproducerPage() {
  const { id, episodeNumber } = useParams<{ id: string; episodeNumber: string }>();
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [allEpisodes, setAllEpisodes] = useState<Episode[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [alertMessage, setAlertMessage] = useState('');
  const [isPlaying, setIsPlaying] = useState(true);
  const controlsTimeoutRef = useRef<number | null>(null); // Usamos useRef para el temporizador
  const navigate = useNavigate();

  // NUEVOS ESTADOS para la barra de progreso
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  // NUEVO ESTADO: Para el porcentaje de progreso (para la barra de relleno)
  const [progressPercentage, setProgressPercentage] = useState(0);
  // NUEVO ESTADO: Para controlar el modo de pantalla completa
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Efecto para cargar los datos de los episodios y encontrar el actual
useEffect(() => {
  fetch('/data.json')
    .then(res => res.json())
    .then((seriesList: { id: number; episodes: Episode[] }[]) => {
      console.log("Contenido de data.json:", seriesList); // 👈 Aquí puedes ver si el archivo se carga bien

      const seriesId = parseInt(id || "0");
      const epNum = parseInt(episodeNumber || "0");

      const serie = seriesList.find(s => s.id === seriesId);

      if (!serie) {
        console.warn(`Serie con ID ${seriesId} no encontrada`);
        setAllEpisodes([]);
        setEpisode(null);
        return;
      }

      setAllEpisodes(serie.episodes);

      const ep = serie.episodes.find(e => e.episodeNumber === epNum);
      if (!ep) {
        console.warn(`Episodio ${epNum} no encontrado en la serie ${seriesId}`);
      }

      setEpisode(ep || null);
    })
    .catch(error => console.error("Error al cargar los datos del episodio:", error));
}, [id, episodeNumber]);



  // Efecto para manejar la reproducción cuando el episodio cambia
  useEffect(() => {
    if (episode && videoRef.current) {
      videoRef.current.src = episode.src.replace('/public', '');
      videoRef.current.load();
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(error => {
        console.error("Error al intentar reproducir el video automáticamente:", error);
        setIsPlaying(false);
      });
    }
  }, [episode]);

  // Efecto para escuchar cambios en el estado de pantalla completa del navegador
  useEffect(() => {
    const handleFullScreenChange = () => {
      // document.fullscreenElement es null si no estamos en pantalla completa
      setIsFullScreen(!!document.fullscreenElement);

    };

    document.addEventListener('fullscreenchange', handleFullScreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullScreenChange); // Para navegadores basados en WebKit
    document.addEventListener('mozfullscreenchange', handleFullScreenChange);   // Para Firefox
    document.addEventListener('MSFullscreenChange', handleFullScreenChange);   // Para IE/Edge

    return () => {
      document.removeEventListener('fullscreenchange', handleFullScreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullScreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullScreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullScreenChange);
    };
  }, []); // Se ejecuta solo una vez al montar el componente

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
    }, 3000); // 3000 milisegundos = 3 segundos
  };

  // Función para ocultar los controles al salir el ratón (si el video está reproduciéndose)
  const handleMouseLeave = () => {
    if (videoRef.current && !videoRef.current.paused) {
      setControlsVisible(false);
    }
  };

  // NUEVAS FUNCIONES para la barra de progreso
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      setCurrentTime(current);
      // Calcula el porcentaje de progreso para la barra de relleno
      setProgressPercentage((current / total) * 100 || 0);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      // Asegura que el progreso inicial sea 0%
      setProgressPercentage(0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const seekTime = parseFloat(e.target.value);
      videoRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
      // Actualiza el porcentaje de progreso inmediatamente al buscar
      setProgressPercentage((seekTime / duration) * 100 || 0);
    }
  };
const handleGoBack = () => {
  navigate(`/detalle/${id}`);
};

  // Función para formatear el tiempo (ej. 00:00)
  const formatTime = (timeInSeconds: number) => {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // NUEVA FUNCIÓN: Alternar pantalla completa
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

  // SVG para el icono de "Siguiente"
  const NextSvgIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      width="60px"
      height="60px"
    >
      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
    </svg>
  );

  // SVG para el icono de "Play"
  const PlaySvgIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      width="60px"
      height="60px"
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );

  // SVG para el icono de "Pause"
  const PauseSvgIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      width="60px"
      height="60px"
    >
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );

  // SVG: Icono para entrar en pantalla completa (cuadrado con flechas hacia afuera)
  const FullScreenIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24" // Usar viewBox estándar
      fill="currentColor"
      width="60px"
      height="60px"
    >
      <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
    </svg>
  );

  // SVG ACTUALIZADO: Icono para salir de pantalla completa (cuadrado con flechas hacia adentro)
  const ExitFullScreenIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      // Se ajusta el viewBox para que el icono se vea correctamente centrado y escalado
      // El path original se veía un poco descentrado o pequeño en 24x24
      viewBox="0 0 24 24"
      fill="currentColor"
      width="60px" // Cambiado a 30px
      height="60px" // Cambiado a 30px
    >
      {/* Nuevo path proporcionado por el usuario para el icono de salir de pantalla completa */}
      <path d="M 5 16 h 3 v 3 h 2 v -5 H 5 v 2 z m 3 -8 H 5 v 2 h 5 V 5 H 8 v 3 z m 6 11 h 2 v -3 h 3 v -2 h -5 v 5 z m 2 -9 H 19 V 8 H 16 V 5 h -2 v 2 h 0 L 14 10 H 15 z" />
    </svg>
  );
  // SVG para el icono de "Regresar"
  const BackSvgIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      width="60px"
      height="60px"
    >
      <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z" />
    </svg>
  );


  if (!episode) {
    return (
      <div className="flex items-center justify-center h-screen bg-black text-white text-xl">
        Cargando episodio o episodio no encontrado...
      </div>
    );
  }

  return (
    <div
      className="fullscreen-video-container"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <video
        ref={videoRef}
        className="custom-video-player"
        autoPlay
        onEnded={handleVideoEnded}
        onClick={togglePlayPause}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
      >
        <source src={episode.src.replace('/public', '')} type="video/mp4" />
        Tu navegador no soporta el elemento de video.
      </video>

      {/* Capa de superposición para los controles personalizados */}
      {
      controlsVisible && 
      (
        <div className="custom-controls-overlay">
          {/* Barra de progreso y tiempos */}
          <div className="progress-bar-container">
            <span className="time-display">{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={duration}
              value={currentTime}
              step="0.01"
              className="progress-bar"
              onChange={handleSeek}
              // NUEVO: Estilo inline para pasar la variable CSS --progress
              style={{ '--progress': `${progressPercentage}%` } as React.CSSProperties}
              aria-label="Barra de progreso del video"
            />
            <span className="time-display">{formatTime(duration)}</span>
          </div>

          {/* Contenedor para los botones de Play/Pause y Siguiente */}
          <div id='buttons-container' className="flex justify-between items-center w-full mt-2"> {/* Usando clases de Tailwind para flexbox */}
            <div className="play-pausa-btn-container">
              {/* Botón de Play/Pause central */}
              <button className="play-pause-button" onClick={togglePlayPause} aria-label={isPlaying ? "Pausar" : "Reproducir"}>
                {isPlaying ? <PauseSvgIcon /> : <PlaySvgIcon />}
              </button>
              {/* Información del episodio actual */}
              <div className="episode-info">
                <p>Reproduciendo: {episode.title}</p>
              </div>
            </div>

            <div className="next-fullscreen-btn-container">
              {/* Botón "Siguiente" a la derecha */}
              <button className="next-episode-button" onClick={handleNextEpisode} aria-label="Siguiente episodio">
                <NextSvgIcon />
              </button>

              {/* NUEVO BOTÓN: Pantalla Completa */}
              <button className="fullscreen-button" onClick={toggleFullScreen} aria-label={isFullScreen ? "Salir de pantalla completa" : "Pantalla completa"}>
                {isFullScreen ? <ExitFullScreenIcon /> : <FullScreenIcon />}
              </button>
            </div>

            <div className="custom-controls-overlay">

              {/* Barra de progreso y tiempos */}
              <div className="progress-bar-container">
                {/* ... existing progress bar code ... */}
              </div>

              {/* Contenedor para los botones de Play/Pause y Siguiente */}
              <div id='buttons-container' className="flex justify-between items-center w-full mt-2">
                {/* ... existing play/pause and next buttons ... */}
              </div>
            </div>



          </div>
          {/* Nuevo botón de retroceso */}
          <div className="back-button-container">
            <button className="back-button" onClick={handleGoBack} aria-label="Regresar">
              <BackSvgIcon />
            </button>
          </div>
        </div>

      )}

      {/* Mensaje de alerta personalizado (sustituto de alert()) */}
      {alertMessage && (
        <div className="custom-alert">
          <p>{alertMessage}</p>
          <button onClick={() => setAlertMessage('')}>Cerrar</button>
        </div>
      )}



    </div>
  );
}

export default VideoReproducerPage;
