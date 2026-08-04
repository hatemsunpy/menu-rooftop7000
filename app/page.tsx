"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { menus } from "./menu-data";

const icons = {
  search: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L9.1 10.8a16 16 0 0 0 4.1 4.1l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>
  ),
  moon: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z" /></svg>
  ),
  sun: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
  ),
  up: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg>
  ),
};

export default function Home() {
  const [activeId, setActiveId] = useState("main");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [showToTop, setShowToTop] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("rooftop-theme");
    const preferredTheme = savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    setTheme(preferredTheme);
    document.documentElement.dataset.theme = preferredTheme;

    const handleScroll = () => setShowToTop(window.scrollY > 520);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("rooftop-theme", nextTheme);
  };

  const scrollToResultsStart = () => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (!resultsRef.current) return;

        const toolsHeight = toolsRef.current?.getBoundingClientRect().height ?? 0;
        const resultsTop = resultsRef.current.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: Math.max(0, resultsTop - toolsHeight - 8),
          behavior: "smooth",
        });
      });
    });
  };

  const activeMenu = menus.find((menu) => menu.id === activeId) ?? menus[1];
  const categories = useMemo(
    () => ["All", ...new Set(activeMenu.items.map((item) => item.category))],
    [activeMenu],
  );
  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return activeMenu.items.filter((item) => {
      const inCategory = category === "All" || item.category === category;
      const inSearch = !normalized || `${item.name} ${item.description}`.toLocaleLowerCase().includes(normalized);
      return inCategory && inSearch;
    });
  }, [activeMenu, category, query]);
  const visibleGroups = useMemo(() => {
    const groupNames = category === "All"
      ? categories.filter((item) => item !== "All")
      : [category];

    return groupNames
      .map((name) => ({
        name,
        items: visibleItems.filter((item) => item.category === name),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, category, visibleItems]);

  const changeMenu = (id: string) => {
    setActiveId(id);
    setCategory("All");
    setQuery("");
    scrollToResultsStart();
  };

  const changeCategory = (nextCategory: string) => {
    setCategory(nextCategory);
    scrollToResultsStart();
  };

  return (
    <main>
      <header className="hero">
        <div className="heroShade" />
        <nav className="topbar" aria-label="Primary navigation">
          <img src="/assets/logo.png" alt="Rooftop 7000" className="logo" />
          <div className="topActions">
            <button className="themeToggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title={`${theme === "dark" ? "Light" : "Dark"} theme`}>
              {theme === "dark" ? icons.sun : icons.moon}
            </button>
            <a className="locationLink" href="https://maps.app.goo.gl/PfykSUvWL5LySAmo9" target="_blank" rel="noreferrer">
              {icons.pin}<span>Giza, Egypt</span>
            </a>
          </div>
        </nav>
        <div className="heroContent">
          <p className="eyebrow">Dining by the Pyramids</p>
          <h1>Choose your<br /><em>perfect plate.</em></h1>
          <p className="intro">A curated dining experience with an unforgettable view of the Pyramids and Sphinx.</p>
        </div>
        <div className="scrollCue"><span>Explore the menu</span><i /></div>
      </header>

      <section className="menuShell" id="menu">
        <div className="menuIntro">
          <p className="eyebrow dark">The menu</p>
          <h2>What are you craving?</h2>
        </div>

        <div className="menuTabs" role="tablist" aria-label="Menu type">
          {menus.map((menu) => (
            <button
              key={menu.id}
              role="tab"
              aria-selected={activeId === menu.id}
              className={activeId === menu.id ? "active" : ""}
              onClick={() => changeMenu(menu.id)}
            >
              <span>{menu.label}</span>
              <small>{menu.items.length} {menu.items.length === 1 ? "option" : "items"}</small>
            </button>
          ))}
        </div>

        <div className="tools" ref={toolsRef}>
          <label className="searchBox">
            {icons.search}
            <span className="srOnly">Search menu</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes, drinks..." />
            {query && <button onClick={() => setQuery("")} aria-label="Clear search">×</button>}
          </label>
          <div className="categoryScroll" aria-label="Menu categories">
            {categories.map((item) => (
              <button key={item} className={category === item ? "active" : ""} onClick={() => changeCategory(item)}>{item}</button>
            ))}
          </div>
        </div>

        <div className="menuMeta" ref={resultsRef}>
          <p><strong>{category === "All" ? activeMenu.label : category}</strong><span>{visibleItems.length} results</span></p>
          <p className="serviceNote">{activeId === "breakfast" ? "Prices include 12% service" : "12% service charge applies"}</p>
        </div>

        {visibleItems.length > 0 ? (
          <div className="menuGroups">
            {visibleGroups.map((group) => (
              <section className="categorySection" key={group.name} aria-labelledby={`category-${group.name.replace(/\s+/g, "-").toLowerCase()}`}>
                {category === "All" && (
                  <div className="categoryHeading">
                    <h3 id={`category-${group.name.replace(/\s+/g, "-").toLowerCase()}`}>{group.name}</h3>
                    <span>{group.items.length} {group.items.length === 1 ? "item" : "items"}</span>
                  </div>
                )}
                <div className="menuGrid">
                  {group.items.map((item, index) => (
                    <article className="menuItem" key={`${item.name}-${index}`}>
                      <div className="itemTop">
                        <h3>{item.name}</h3>
                        <span className="dots" />
                        <strong>{item.price} {!/LE/i.test(item.price) && <small>LE</small>}</strong>
                      </div>
                      {item.description && <p>{item.description}</p>}
                      <span className="categoryLabel">{item.category}</span>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="emptyState"><span>◌</span><h3>No dishes found</h3><p>Try another name or category.</p></div>
        )}
      </section>

      <section className="visit">
        <div><p className="eyebrow">Come for the food. Stay for the view.</p><h2>Your table above<br />the timeless Pyramids.</h2></div>
        <div className="visitDetails">
          <p>14 Abou Al Hool Al Seiahi,<br />Al Haram, Giza, Egypt</p>
          <p><span>Open daily</span><br />7:00 AM — 11:00 PM</p>
          <a href="tel:+201121298123">(+2) 011 2129 8123</a>
        </div>
      </section>

      <footer><img src="/assets/logo.png" alt="Rooftop 7000" /><p>Luxury cuisine • Pyramids & Sphinx view</p></footer>

      <div className="mobileBar">
        <a href="tel:+201121298123">{icons.phone}<span>Call us</span></a>
        <a href="https://maps.app.goo.gl/PfykSUvWL5LySAmo9" target="_blank" rel="noreferrer">{icons.pin}<span>Directions</span></a>
      </div>

      <button
        className={`toTop ${showToTop ? "visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
      >
        {icons.up}
      </button>
    </main>
  );
}
