export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="studio-details studio-details--footer">
          <div className="studio-details__intro">
            <p className="studio-details__name">Pink Room</p>
            <p className="studio-details__text">Студия красоты</p>
          </div>
          <div>
            <p className="studio-details__heading">Онлайн-запись</p>
            <p className="studio-details__text">
              Выберите день и свободное время в календаре.
            </p>
          </div>
          <div>
            <p className="studio-details__heading">Ваш визит</p>
            <p className="studio-details__text">
              Перед продолжением проверьте выбранные дату и время.
            </p>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span className="site-footer__copyright">
            © {currentYear} Pink Room. Все права защищены.
          </span>
          <a className="site-footer__privacy" href="#booking">
            Вернуться к записи
          </a>
        </div>
      </div>
    </footer>
  );
}
