// src/pages/VideoReproducerPage.tsx
import React, { useEffect, useState, useRef, use } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import "../styles/EpisodePage.css"; // Mantén esto si tienes estilos adicionales, pero los principales estarán inline
import useVideoPlayer from '../hooks/useVideoPlayer';
import { PlaySvgIcon, PauseSvgIcon, NextSvgIcon, FullScreenIcon, ExitFullScreenIcon, BackSvgIcon, AddTenSeconsIcon, SubtractTenSeconsIcon } from '../components/Icons/Icons';


interface Episode {
  episodeNumber: number;
  src: string;
  portadaEpisode: string;
  title: string;
  duration: string;
  introStart?: number;
  introEnd?: number;
  endeEpisode?: number;
}



function VideoReproducerPage() {
  const {
    videoRef,
    isPlaying,
    togglePlayPause,
    toggleFullScreen,
    handleTimeUpdate,
    handleLoadedMetadata,
    progressPercentage,
    currentTime,
    duration,
    setIsPlaying,
    handleSeek,
    handleMouseMove,
    controlsVisible,
    handleMouseLeave
  } = useVideoPlayer();

  const { id, episodeNumber } = useParams<{ id: string; episodeNumber: string }>();
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [allEpisodes, setAllEpisodes] = useState<Episode[]>([]);
  const [alertMessage, setAlertMessage] = useState('');
  const [showSkipIntro, setShowSkipIntro] = useState(false);

  const [showNextButton, setShowNextButton] = useState(false);
  const [nextCountdown, setNextCountdown] = useState(10);
  const [autoAdvanceStarted, setAutoAdvanceStarted] = useState(false);




  const navigate = useNavigate();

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

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const video = videoRef.current;
      if (!video) return;

      switch (event.key) {
        case 'ArrowRight': // flecha derecha
        case 'MediaFastForward':
          video.currentTime = Math.min(video.duration, video.currentTime + 5);
          break;
        case 'ArrowLeft': // flecha izquierda
        case 'MediaRewind':
          video.currentTime = Math.max(0, video.currentTime - 5);
          break;
        case ' ': // espacio
        case 'MediaPlayPause':
          if (video.paused) {
            video.play();
          } else {
            video.pause();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Efecto para mostrar/ocultar el botón "Omitir Intro" basado en el tiempo actual del video
  useEffect(() => {
    if (!episode || episode.introStart === undefined || episode.introEnd === undefined) return;

    const start = episode.introStart;
    const end = episode.introEnd;

    const interval = setInterval(() => {
      const current = videoRef.current?.currentTime ?? 0;
      if (current >= start && current <= end) {
        setShowSkipIntro(true);
      } else {
        setShowSkipIntro(false);
      }
    }, 300); // chequear cada 300ms

    return () => clearInterval(interval);
  }, [episode]);

  useEffect(() => {
    if (!episode?.endeEpisode) return;

    const interval = setInterval(() => {
      const current = videoRef.current?.currentTime ?? 0;

      if (
        typeof episode.endeEpisode === 'number' &&
        current >= episode.endeEpisode &&
        !autoAdvanceStarted
      ) {
        setAutoAdvanceStarted(true);

        setShowNextButton(true); // Muestra el botón "Siguiente" opcionalmente

        setTimeout(() => {
          handleNextEpisode();
        }, 10000); // Espera 10 segundos y pasa al siguiente episodio
      }
    }, 500); // Revisa cada medio segundo

    return () => clearInterval(interval);
  }, [episode, autoAdvanceStarted]);





  const handleNextEpisode = () => {
    if (!episode || allEpisodes.length === 0) return;

    setShowNextButton(false);     // Oculta el botón "Siguiente"
    setAutoAdvanceStarted(false); // Reinicia el autoavance para el nuevo episodio

    const currentEpIndex = allEpisodes.findIndex(
      (e) => e.episodeNumber === episode.episodeNumber
    );

    if (currentEpIndex !== -1 && currentEpIndex < allEpisodes.length - 1) {
      const nextEpisode = allEpisodes[currentEpIndex + 1];

      // Navegar al siguiente episodio
      window.history.pushState({}, '', `/episodes/${nextEpisode.episodeNumber}`);
      setEpisode(nextEpisode);
      setAlertMessage('');
    } else {
      setAlertMessage('¡No hay más episodios! Has llegado al final de la serie.');
    }
  };


  // Función para manejar el final del video
  const handleVideoEnded = () => {
    setShowNextButton(true); // Muestra el botón
    setNextCountdown(10); // Inicia en 10 segundos

    const interval = setInterval(() => {
      setNextCountdown((prev) => {
        if (prev === 1) {
          clearInterval(interval);
          handleNextEpisode();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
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
            <div id='buttons-container' className="flex justify-between items-center w-full mt-2"> {}
              <div className="play-pausa-btn-container">
                {/* Botón de Play/Pause central */}
                <button className="play-pause-button" onClick={togglePlayPause} aria-label={isPlaying ? "Pausar" : "Reproducir"}>
                  {isPlaying ? <PauseSvgIcon /> : <PlaySvgIcon />}
                </button>
                <div id='subtractTenSeconds'>
                  {/* Botón para retroceder 10 segundos */}
                  <button className="skip-backward-button" onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
                    }
                  }} aria-label="Retroceder 10 segundos">
                    <SubtractTenSeconsIcon />
                  </button>
                </div>
                <div id='addTenSeconds'>
                  {/* Botón para avanzar 10 segundos */}
                  <button className="skip-forward-button" onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.currentTime = Math.min(videoRef.current.duration, videoRef.current.currentTime + 10);
                    }
                  }} aria-label="Avanzar 10 segundos">
                    <AddTenSeconsIcon />
                  </button>
                </div>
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
      {showSkipIntro && (
        <button
          className="skip-intro-button"
          onClick={() => {
            if (episode?.introEnd && videoRef.current) {
              videoRef.current.currentTime = episode.introEnd;
              setShowSkipIntro(false);
            }
          }}
        >
          Omitir Intro
        </button>
      )}
      {showNextButton && (
        <button
          className="next-auto-episode-button" // Puedes crear otra clase si quieres diferenciar estilos
          onClick={() => {
            setShowNextButton(false);
            handleNextEpisode();
          }}
        >
          Siguiente episodio
        </button>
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
