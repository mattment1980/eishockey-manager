/**
 * Rückfrage im Spiel-Stil statt Browser-Dialog (UI-046): Text, bestätigender und abbrechender Knopf.
 * `danger` färbt den bestätigenden Knopf rot (Löschen, Überschreiben).
 */
export function ConfirmBar({ text, yes, onYes, onNo, danger }: { text: string; yes: string; onYes: () => void; onNo: () => void; danger?: boolean }) {
  return (
    <div className="confirm-bar" role="alertdialog" aria-label={text}>
      <p>{text}</p>
      <div className="btn-row">
        <button className={`btn ${danger ? 'danger' : 'primary'}`} onClick={onYes}>{yes}</button>
        <button className="btn ghost" onClick={onNo} autoFocus>Abbrechen</button>
      </div>
    </div>
  );
}
