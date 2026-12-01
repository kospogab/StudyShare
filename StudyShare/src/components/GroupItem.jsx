function GroupItem({ icon, title, members, color }) {
  return (
    <div className="group-item">
      <div className={`group-small-icon ${color}`}>{icon}</div>

      <div>
        <h3>{title}</h3>
        <p>{members}</p>
      </div>

      <button>Join</button>
    </div>
  );
}

export default GroupItem;
