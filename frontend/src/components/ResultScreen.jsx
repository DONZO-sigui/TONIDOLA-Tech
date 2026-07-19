export default function ResultScreen({ filiere, onRecommencer }) {
  if (!filiere) return null;

  return (
    <div id="screen-result" className="screen active">
      <div className="result-screen">
        <div className="result-card">
          <div className="result-badge">Ton choix</div>
          <h2>{filiere.nom}</h2>
          <p>{filiere.description}</p>

          <div className="result-univs">
            <h3>Où étudier</h3>
            <div className="univ-list">
              {filiere.etablissements.map((u) => (
                <div key={u.id} className="univ-item">
                  <div className="univ-badge">{u.icone}</div>
                  <div className="univ-info">
                    <strong>{u.nom}</strong>
                    <span>📍 {u.ville}</span>
                  </div>
                  <div className="univ-type">{u.type}</div>
                </div>
              ))}
            </div>
          </div>

          <button className="reset-btn" onClick={onRecommencer}>
            🔄 Explorer d'autres filières
          </button>
        </div>
      </div>
    </div>
  );
}
