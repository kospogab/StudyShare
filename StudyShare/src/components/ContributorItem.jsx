import { PiStudentBold } from "react-icons/pi";

function ContributorItem({ place, name, points, color }) {
  return (
    <div className="contributor-item">
      <span className={`contributor-place ${color}`}>{place}</span>
      <PiStudentBold className="contributor-icon" />
      <h3>{name}</h3>
      <p>{points}</p>
    </div>
  );
}

export default ContributorItem;
