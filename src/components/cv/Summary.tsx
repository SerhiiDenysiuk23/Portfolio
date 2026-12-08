import LocationIcon from './icons/LocationIcon';

interface SummaryProps {
  fullName: string;
  title: string;
  location: string;
  summary: string;
}

const Summary = ({ fullName, title, location, summary }: SummaryProps) => {
  return (
    <div>
      <h1>{fullName}</h1>
      <h2>{title}</h2>
      <span id="location">
        <LocationIcon /> {location}
      </span>
      <div id="summary">{summary}</div>
    </div>
  );
};

export default Summary;
