import React from "react";
import "./Style.css";

interface VideoPlayerProps {
    src: string;
    onEnded: () => void;
}
const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, onEnded }) => {
    return (
        <div className="video-player-container">
            <video
                className="video-player"
                controls
                onEnded={onEnded}
                src={src}
            >
                Tu navegador no soporta la etiqueta de video.
            </video>
        </div>
    );
};