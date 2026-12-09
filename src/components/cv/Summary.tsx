import LocationIcon from './icons/LocationIcon';

interface SummaryProps {
  fullName: string;
  title: string;
  location: string;
  availability?: string;
  summary: string;
}

const Summary = ({ fullName, title, location, availability, summary }: SummaryProps) => {
  return (
    <div>
      <h1>{fullName}</h1>
      <h2>{title}</h2>
      <span id="location">
        <LocationIcon /> {location}
        {availability && <span id="availability"> · {availability}</span>}
      </span>
      <div id="summary">{summary}</div>
    </div>
  );
};

export default Summary;
