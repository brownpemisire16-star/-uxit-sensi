"use client";

import { useEffect, useState } from "react";

type PhoneResult = {
  slug: string;
  name: string;
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [devices, setDevices] = useState<PhoneResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = search.trim();

    if (query.length < 2) {
      setDevices([]);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/devices?q=" + encodeURIComponent(query),
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Device search is temporarily unavailable.");
        }

        const data = await response.json();
        setDevices(data.results || []);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
          setDevices([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  return (
    <main>
      <header className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">U</span>
          <span>UXIT <b>SENSI</b></span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="/">Home</a>
          <a href="/generator">Generator</a>
          <a href="/devices">Devices</a>
          <a href="/research">Research</a>
          <a href="/tools">Gaming Tools</a>
          <a href="/community">Community</a>
          <a href="/saved">Saved Profiles</a>
          <a href="/profile">My Profile</a>
          <a href="/help">Help</a>
          <a href="/admin">Admin</a>
        </nav>

        <a href="#generator" className="nav-button">Get Started <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="announcement">
            <span className="live-dot" /> THE SMARTER WAY TO FIND YOUR SENSI
          </div>

          <h1>
            Find Your Perfect
            <span> Sensitivity.</span>
          </h1>

          <p className="hero-description">
            Discover personalised Free Fire sensitivity recommendations
            built around your phone and the way you play.
          </p>

          <div className="hero-actions">
            <a href="#generator" className="primary-button">
              Generate My Sensi <span>→</span>
            </a>
            <a href="#how" className="secondary-button">Explore Platform</a>
          </div>

          <div className="hero-trust">
            <span>✓ Android & iPhone</span>
            <span>✓ Free to use</span>
            <span>✓ Evidence-based recommendations</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow" />
          <div className="device-card">
            <div className="device-top">
              <span className="mini-logo">U</span>
              <span className="verified-label">UXIT INTELLIGENCE</span>
              <span className="status-dot" />
            </div>
            <div className="visual-title">Your gaming.<br /><b>Your settings.</b></div>
            <div className="visual-subtitle">PERSONALISED SENSITIVITY PROFILE</div>
            <div className="visual-bars">
              {[
                ["General", 92],
                ["Red Dot", 85],
                ["2X Scope", 78],
                ["4X Scope", 68],
                ["Sniper", 42],
              ].map(([name, value]) => (
                <div className="visual-bar" key={name}>
                  <div className="bar-heading"><span>{name}</span><b>{value}%</b></div>
                  <div className="bar-track"><div style={{ width: `${value}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="visual-footer">
              <span>UXIT SENSI ENGINE</span>
              <span>01 / PROFILE</span>
            </div>
          </div>
          <div className="floating-tag">⚡ SMART GENERATION</div>
          <div className="floating-tag floating-bottom">✦ DEVICE INTELLIGENCE</div>
        </div>
      </section>

      <section className="stats">
        <div><strong>01</strong><span>Find your device</span></div>
        <div><strong>02</strong><span>Choose your playstyle</span></div>
        <div><strong>03</strong><span>Get your recommendations</span></div>
        <div><strong>04</strong><span>Test and improve</span></div>
      </section>

      <section className="generator-section" id="generator">
        <div className="section-heading">
          <span className="eyebrow">START HERE</span>
          <h2>Find your <span>device.</span></h2>
          <p>Search your phone model to explore available sensitivity recommendations.</p>
        </div>

        <div className="search-box">
          <span className="search-icon">⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any phone model..."
            aria-label="Search phone model"
          />
          <button onClick={() => document.getElementById("devices")?.scrollIntoView({ behavior: "smooth" })}>
            Search
          </button>
        </div>

        <div className="search-note">
          SEARCH THE INTERNATIONAL SMARTPHONE DATABASE
        </div>

        <div className="device-grid" id="devices">
          {search.trim().length < 2 ? (
            <div className="empty-state">
              <strong>Find your phone</strong>
              <p>Start typing at least two characters. No phones appear until you search.</p>
            </div>
          ) : loading ? (
            <div className="empty-state">
              <strong>Searching devices...</strong>
              <p>Looking through the smartphone database.</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <strong>Search unavailable</strong>
              <p>{error}</p>
            </div>
          ) : devices.length > 0 ? (
            devices.map((device) => (
              <a
                href={"/generator?device=" + encodeURIComponent(device.slug)}
                className="device-item"
                key={device.slug}
              >
                <div className="phone-icon">▯</div>
                <div className="device-info">
                  <span>SMARTPHONE DATABASE</span>
                  <strong>{device.name}</strong>
                  <small>{device.slug}</small>
                </div>
                <span className="device-arrow">↗</span>
              </a>
            ))
          ) : (
            <div className="empty-state">
              <strong>No matching device found</strong>
              <p>Try another spelling or a shorter model name.</p>
            </div>
          )}
        </div>

      </section>

      <section className="features-section" id="how">
        <div className="section-heading">
          <span className="eyebrow">BUILT FOR PLAYERS</span>
          <h2>More than just <span>sensitivity.</span></h2>
          <p>Everything you need to explore and improve your Free Fire settings.</p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon">⌕</div>
            <h3>Device Intelligence</h3>
            <p>Find recommendations based on your phone model and its specifications.</p>
          </article>
          <article className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Smart Generator</h3>
            <p>Explore personalised sensitivity starting points for your gameplay style.</p>
          </article>
          <article className="feature-card">
            <div className="feature-icon">◈</div>
            <h3>Community Research</h3>
            <p>Explore player-submitted settings, sources and available testing evidence.</p>
          </article>
          <article className="feature-card">
            <div className="feature-icon">◎</div>
            <h3>Gaming Tools</h3>
            <p>Discover HUD guidance, DPI information and profile comparisons.</p>
          </article>
        </div>
      </section>

      <section className="bottom-cta">
        <span className="eyebrow">YOUR NEXT LEVEL STARTS HERE</span>
        <h2>Ready to find your <span>settings?</span></h2>
        <p>Your device. Your playstyle. Your recommendations.</p>
        <a href="#generator" className="primary-button">Explore UXIT SENSI →</a>
      </section>

      <footer className="footer">
        <a href="/" className="brand">
          <span className="brand-icon">U</span>
          <span>UXIT <b>SENSI</b></span>
        </a>
        <p>Built for Free Fire players. Made to help you find your settings.</p>
        <span className="copyright">© 2026 UXIT SENSI. All rights reserved.</span>
      </footer>
    </main>
  );
}
