const NAV_LINKS = ["Услуги", "Мастера", "Отзывы", "Контакты"];

function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#" className="brand">
          <span className="brand-logo" aria-hidden="true">
            К
          </span>
          <span className="brand-name">КОНТУР</span>
          <span className="brand-subtitle">барбершоп</span>
        </a>

        <nav className="main-nav" aria-label="Основная навигация">
          <ul className="nav-list">
            {NAV_LINKS.map((label) => (
              <li key={label}>
                <a href="#" className="nav-link">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a href="tel:+79002004567" className="header-phone">
          +7 (900) 200-45-67
        </a>
      </div>
    </header>
  );
}

export default Header;
