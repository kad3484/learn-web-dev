const SECTION_LINKS = [
  "Услуги и цены",
  "Команда мастеров",
  "Отзывы клиентов",
  "Политика обработки данных",
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#" className="brand brand--light">
              <span className="brand-logo brand-logo--light" aria-hidden="true">
                К
              </span>
              <span className="brand-name brand-name--light">КОНТУР</span>
            </a>
            <p className="footer-description">
              Мужская парикмахерская и уход за бородой. Онлайн-запись без звонков за 1 минуту.
            </p>
          </div>

          <div className="footer-col">
            <h2 className="footer-heading">Контакты</h2>
            <ul className="footer-list">
              <li className="footer-text footer-text--bright">
                ул. Ленина, 42 (вход со сквера)
              </li>
              <li className="footer-text">Ежедневно: 10:00 – 22:00</li>
              <li>
                <a href="tel:+79002004567" className="footer-link footer-link--strong">
                  +7 (900) 200-45-67
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@kontur-barber.ru"
                  className="footer-link footer-link--muted"
                >
                  hello@kontur-barber.ru
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h2 className="footer-heading">Разделы</h2>
            <ul className="footer-list">
              {SECTION_LINKS.map((label) => (
                <li key={label}>
                  <a href="#" className="footer-link">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© 2026 Барбершоп «КОНТУР». Все права защищены.</p>
          <p className="footer-copy">Прототип онлайн-записи &nbsp;•&nbsp; Учебный макет</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
