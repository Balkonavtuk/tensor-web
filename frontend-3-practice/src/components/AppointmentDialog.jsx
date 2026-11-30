import { formatDate } from '../data/date.js';

export default function AppointmentDialog({ dialogRef, selectedDay, selectedTime }) {
  function handleClose() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="appointment-dialog"
      aria-labelledby="appointment-dialog-heading"
    >
      <h2 className="appointment-dialog__heading" id="appointment-dialog-heading">
        Вы выбрали дату и время
      </h2>
      <p className="appointment-dialog__details">
        <strong>Дата:</strong> {formatDate(selectedDay)}
      </p>
      <p className="appointment-dialog__details">
        <strong>Время:</strong> {selectedTime || 'Не выбрано'}
      </p>
      <p className="appointment-dialog__service">
        Это демонстрационный просмотр выбора. Настоящая запись пока не отправляется.
      </p>
      <div className="appointment-dialog__actions">
        <button className="button" type="button" onClick={handleClose}>
          Закрыть
        </button>
      </div>
    </dialog>
  );
}
