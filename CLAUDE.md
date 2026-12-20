# Space Ball — публічний репозиторій сайту

Сайт гри Space Ball на GitHub Pages (гілка `main`, корінь): https://lewydo.com/Game-Space-Ball/ (GitHub Pages під доменом студії; roshevasternin.github.io/Game-Space-Ball/ переадресовує сюди)
Як у Orbit Dash (`Game Orbit Dash SITE` ↔ `Game-Orbit-Dash-PRIVATE`), але поки без збірки: файли правимо тут руками.

- `privacy.html` — політика конфіденційності (посилання в Google Play Console, App Store Connect, AdMob → Privacy & messaging).
  Змінилось, які дані гра шле (нова SDK, реклама, аналітика) — оновити сторінку й дату вгорі.
- `index.html`, `assets/site.css`, `assets/site.js` — сторінка гри (27.0.0): міні-гра в шапці, чотири планети з живими записами, керування, кулі, трейлер, допомога.
  Усе своє, без чужих скриптів, cookies і аналітики — так обіцяє політика. Кнопки магазинів — закон студії `docs/ux/store-badges.md`. iPhone вийшов у App Store — у `index.html` дописати `data-iphone` до `<html>`: з'явиться друга кнопка.
- `assets/` робить скрипт приватного репо `market/claude/tools/site/assets.py`; оглядини — `look.cjs` поруч із ним.

**Це ПУБЛІЧНИЙ репозиторій.** Сюди — лише те, що можна показати світу: жодного коду гри, ключів, паролів, `release/`, сейвів.
Код гри — лише в приватному **RoShevasternin/Game-Space-Ball-PRIVATE** (`/Users/admin/Apps/Game Space Ball PRIVATE`).
З власником — українською, дружньо й просто.
