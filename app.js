(function () {
  const YEAR = 2027;

  const MONTHS = [
    { id: 0, key: "jan", name: "Январь", days: 31, era: "Большой Взрыв, Темные века и первые галактики" },
    { id: 1, key: "feb", name: "Февраль", days: 28, era: "Космический полдень и рост гигантских скоплений" },
    { id: 2, key: "mar", name: "Март", days: 31, era: "Квантовый мир, спиральные диски и первые планеты" },
    { id: 3, key: "apr", name: "Апрель", days: 30, era: "Зрелость галактик и космическая органика" },
    { id: 4, key: "may", name: "Май", days: 31, era: "Перелом расширения: темная энергия берет верх" },
    { id: 5, key: "jun", name: "Июнь", days: 30, era: "Экватор Вселенной и спокойные звездные колыбели" },
    { id: 6, key: "jul", name: "Июль", days: 31, era: "Второе полугодие космоса и ледяные луны" },
    { id: 7, key: "aug", name: "Август", days: 31, era: "Подготовка облака Солнца в рукаве Ориона" },
    { id: 8, key: "sep", name: "Сентябрь", days: 30, era: "Рождение Солнца, Земли, Луны и зарождение жизни" },
    { id: 9, key: "oct", name: "Октябрь", days: 31, era: "Кислородная катастрофа, Земля-снежок и эукариоты" },
    { id: 10, key: "nov", name: "Ноябрь", days: 30, era: "Скучный миллиард и фундаментальные теории космоса" },
    { id: 11, key: "dec", name: "Декабрь", days: 31, era: "Кембрийский взрыв, динозавры и появление человека" }
  ];

  // Определяем сегодняшнюю дату (месяц 0-11, число 1-31)
  const now = new Date();
  const TODAY_MONTH = now.getMonth();
  const TODAY_DAY = Math.min(now.getDate(), MONTHS[TODAY_MONTH].days);

  let currentMonth = TODAY_MONTH;
  let currentDay = TODAY_DAY;

  // Элементы DOM
  const monthNavEl = document.getElementById("month-nav");
  const monthViewEl = document.getElementById("month-view");
  const dayViewEl = document.getElementById("day-view");
  const currentMonthNameEl = document.getElementById("current-month-name");
  const currentMonthEraEl = document.getElementById("current-month-era");
  const calendarGridEl = document.getElementById("calendar-grid");

  const dayDateBadgeEl = document.getElementById("day-date-badge");
  const dayAgeBadgeEl = document.getElementById("day-age-badge");
  const dayTitleEl = document.getElementById("day-title");
  const dayMediaBoxEl = document.getElementById("day-media-box");
  const dayMediaImgEl = document.getElementById("day-media-img");
  const dayMediaCaptionEl = document.getElementById("day-media-caption");
  const dayChronicleEl = document.getElementById("day-chronicle");
  const dayFactEl = document.getElementById("day-fact");
  const dayTermsListEl = document.getElementById("day-terms-list");

  const modalEl = document.getElementById("term-modal");
  const modalTitleEl = document.getElementById("modal-term-title");
  const modalDescEl = document.getElementById("modal-term-desc");

  // Получить данные конкретного дня
  function getDayData(monthIdx, dayNum) {
    const mKey = MONTHS[monthIdx].key;
    const monthArr = (window.COSMIC_DATA && window.COSMIC_DATA[mKey]) || [];
    const found = monthArr.find((item) => item.day === dayNum);
    if (found) return found;

    return {
      day: dayNum,
      dateTitle: `${dayNum} ${MONTHS[monthIdx].name.toLowerCase()}`,
      title: "Эпоха в разработке",
      age: "Данные этого месяца скоро будут загружены",
      media: "",
      mediaCaption: "",
      chronicle: `Файл данных data/${String(monthIdx + 1).padStart(2, "0")}-${mKey}.js еще не добавлен в папку data/.`,
      fact: "Добавьте файл месяца в папку data/, и здесь появится полная хроника этого космического дня.",
      terms: [],
      isPlaceholder: true
    };
  }

  // Отрисовка кнопок месяцев
  function renderMonthNav() {
    monthNavEl.innerHTML = "";
    MONTHS.forEach((m) => {
      const btn = document.createElement("button");
      btn.className = "month-pill" + (m.id === currentMonth ? " active" : "");
      btn.textContent = m.name;
      btn.onclick = () => {
        currentMonth = m.id;
        showMonthView();
      };
      monthNavEl.appendChild(btn);
    });
  }

  // Показать сетку месяца
  function showMonthView() {
    dayViewEl.classList.add("hidden");
    monthViewEl.classList.remove("hidden");
    renderMonthNav();

    const mInfo = MONTHS[currentMonth];
    currentMonthNameEl.textContent = `${mInfo.name} ${YEAR}`;
    currentMonthEraEl.textContent = mInfo.era;

    calendarGridEl.innerHTML = "";

    // День недели 1-го числа в 2027 году (0=Вс -> преобразуем в Пн=0..Вс=6)
    const firstDayRaw = new Date(YEAR, currentMonth, 1).getDay();
    const startOffset = (firstDayRaw + 6) % 7;

    for (let i = 0; i < startOffset; i++) {
      const empty = document.createElement("div");
      empty.className = "day-cell empty";
      calendarGridEl.appendChild(empty);
    }

    for (let d = 1; d <= mInfo.days; d++) {
      const data = getDayData(currentMonth, d);
      const cell = document.createElement("div");
      const isToday = currentMonth === TODAY_MONTH && d === TODAY_DAY;

      cell.className =
        "day-cell" +
        (isToday ? " today" : "") +
        (data.isPlaceholder ? " placeholder" : "");

      cell.innerHTML = `
        <div class="day-num-row">
          <span class="day-num">${d}</span>
          ${isToday ? '<span class="today-dot">Сегодня</span>' : ""}
        </div>
        <div class="day-cell-title">${data.title}</div>
        <div class="day-cell-age">${data.age.split("(")[0].trim()}</div>
      `;

      cell.onclick = () => openDay(currentMonth, d);
      calendarGridEl.appendChild(cell);
    }
  }

  // Подсветка терминов внутри текста
  function highlightTerms(text, terms) {
    if (!terms || !terms.length) return escapeHtml(text);

    let html = escapeHtml(text);
    // Сортируем от длинных к коротким, чтобы избежать частичного перекрытия
    const sorted = [...terms].sort((a, b) => b.name.length - a.name.length);

    sorted.forEach((term, idx) => {
      // Ищем корень/словоформу (учитываем базовое совпадение без учета регистра)
      const baseWord = term.name.split("(")[0].trim();
      if (baseWord.length < 4) return;
      const stem = baseWord.length > 6 ? baseWord.slice(0, -1) : baseWord;
      const escapedStem = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(${escapedStem}[а-яёa-z0-9-]*)`, "gi");

      let replaced = false;
      html = html.replace(regex, (match) => {
        if (replaced) return match; // подсвечиваем первое вхождение в абзаце
        replaced = true;
        return `<span class="term-link" data-term-idx="${idx}">${match}</span>`;
      });
    });

    return html;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // Открыть карточку конкретного дня
  function openDay(monthIdx, dayNum) {
    currentMonth = monthIdx;
    currentDay = dayNum;
    renderMonthNav();

    monthViewEl.classList.add("hidden");
    dayViewEl.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });

    const data = getDayData(monthIdx, dayNum);
    dayDateBadgeEl.textContent = `${data.dateTitle} ${YEAR}`;
    dayAgeBadgeEl.textContent = `Возраст Вселенной: ${data.age}`;
    dayTitleEl.textContent = data.title;

    // Медиа (гифка или картинка)
    if (data.media && data.media.trim() !== "") {
      dayMediaImgEl.src = data.media;
      dayMediaImgEl.alt = data.title;
      dayMediaCaptionEl.textContent = data.mediaCaption || "";
      dayMediaCaptionEl.style.display = data.mediaCaption ? "block" : "none";
      dayMediaBoxEl.classList.remove("hidden");
      dayMediaImgEl.onerror = () => dayMediaBoxEl.classList.add("hidden");
    } else {
      dayMediaBoxEl.classList.add("hidden");
      dayMediaImgEl.src = "";
    }

    // Тексты с кликабельными терминами
    const sortedTerms = [...(data.terms || [])].sort((a, b) => b.name.length - a.name.length);
    dayChronicleEl.innerHTML = highlightTerms(data.chronicle, sortedTerms);
    dayFactEl.innerHTML = highlightTerms(data.fact, sortedTerms);

    // Навешиваем клики на подсвеченные в тексте термины
    document.querySelectorAll(".term-link").forEach((el) => {
      el.onclick = () => {
        const t = sortedTerms[Number(el.dataset.termIdx)];
        if (t) openTermModal(t.name, t.desc);
      };
    });

    // Плашки терминов внизу
    dayTermsListEl.innerHTML = "";
    if (data.terms && data.terms.length) {
      data.terms.forEach((t) => {
        const chip = document.createElement("button");
        chip.className = "term-chip";
        chip.textContent = t.name;
        chip.onclick = () => openTermModal(t.name, t.desc);
        dayTermsListEl.appendChild(chip);
      });
    } else {
      dayTermsListEl.innerHTML = '<span class="hint">Нет терминов для этого дня</span>';
    }
  }

  // Модальное окно термина
  function openTermModal(title, desc) {
    modalTitleEl.textContent = title;
    modalDescEl.textContent = desc;
    modalEl.classList.remove("hidden");
  }

  function closeTermModal() {
    modalEl.classList.add("hidden");
  }

  document.getElementById("modal-close").onclick = closeTermModal;
  modalEl.onclick = (e) => {
    if (e.target === modalEl) closeTermModal();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeTermModal();
  });

  // Кнопки навигации
  document.getElementById("btn-back-to-month").onclick = showMonthView;

  document.getElementById("btn-today").onclick = () => {
    openDay(TODAY_MONTH, TODAY_DAY);
  };

  document.getElementById("prev-month").onclick = () => {
    currentMonth = (currentMonth + 11) % 12;
    showMonthView();
  };

  document.getElementById("next-month").onclick = () => {
    currentMonth = (currentMonth + 1) % 12;
    showMonthView();
  };

  document.getElementById("btn-prev-day").onclick = () => {
    if (currentDay > 1) {
      openDay(currentMonth, currentDay - 1);
    } else {
      const prevM = (currentMonth + 11) % 12;
openDay(prevM, MONTHS[prevM].days);
}
};
document.getElementById("btn-next-day").onclick = () => {
if (currentDay < MONTHS[currentMonth].days) {
openDay(currentMonth, currentDay + 1);
} else {
const nextM = (currentMonth + 1) % 12;
openDay(nextM, 1);
}
};
// Старт приложения: сразу открываем сегодняшний день (если данные загружены) или сетку месяца
const initialData = getDayData(TODAY_MONTH, TODAY_DAY);
if (!initialData.isPlaceholder) {
openDay(TODAY_MONTH, TODAY_DAY);
} else {
showMonthView();
}
})();