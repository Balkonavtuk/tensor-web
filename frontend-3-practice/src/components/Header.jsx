export default function Header() {
  return (
    <header id="top">
      <div className="contact-strip">
        <div className="container">
          <div className="studio-details">
            <div className="studio-details__intro">
              <p className="studio-details__name">Pink Room</p>
              <p className="studio-details__text">Студия красоты</p>
            </div>
            <div>
              <p className="studio-details__heading">Онлайн-запись</p>
              <p className="studio-details__text">Выберите удобную дату и время</p>
            </div>
            <div>
              <p className="studio-details__heading">Расписание</p>
              <p className="studio-details__text">Свободные интервалы на календаре</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <nav className="navigation" aria-label="Основная навигация">
          <a className="brand" href="#top" aria-label="Pink Room — на главную">
            <span className="brand__symbol" aria-hidden="true" />
            <span className="brand__name">Pink Room</span>
          </a>

          <div className="navigation__menu">
            <ul className="navigation__list">
              <li className="navigation__item">
                <a className="navigation__link" href="#top">Главная</a>
              </li>
              <li className="navigation__item">
                <a className="navigation__link" href="#booking">Запись</a>
              </li>
            </ul>
          </div>

          <a className="button navigation__booking" href="#booking">
            Записаться
          </a>
        </nav>
      </div>
    </header>
  );
}
