import React from "react";
import { Link } from "react-router-dom";
import "../styles/EpisodeListItem.css";

interface EpisodeProps {
  serieId: string;
  episodeNumber: number;
  portadaEpisode: string;
  title: string;
  duration: string;
}

const EpisodeListItem: React.FC<EpisodeProps> = ({
  serieId,
  episodeNumber,
  portadaEpisode,
  title,
  duration,
}) => {
  return (
    <Link to={`/detalle/${serieId}/episodio/${episodeNumber}`}>
      <li className="EpisodeList">
        <div className="Episode_image">
          <img
            src={portadaEpisode.replace("/public", "")}
            alt={`Portada del episodio ${episodeNumber}`}
          />
        </div>
        <div className="Episode_info">
          <h3>{title}</h3>
          <p>Duración: {duration}</p>
        </div>
      </li>
    </Link>
  );
};

export default EpisodeListItem;
