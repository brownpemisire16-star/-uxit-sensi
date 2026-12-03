"use client";

import { useState } from "react";

const devices = [
  { name: "Tecno Spark 40", brand: "TECNO", tag: "Popular" },
  { name: "Infinix Hot 50", brand: "INFINIX", tag: "Popular" },
  { name: "Samsung Galaxy A15", brand: "SAMSUNG", tag: "Android" },
  { name: "iPhone 15", brand: "APPLE", tag: "iOS" },
  { name: "Redmi Note 14", brand: "XIAOMI", tag: "Android" },
  { name: "Tecno Camon 40", brand: "TECNO", tag: "Android" },
];

export default function Home() {
  const [search, setSearch] = useState("");

  const filtered = devices.filter((device) =>
    `${device.name} ${device.brand}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main>
      <header className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">U</span>
          <span>UXIT <b>SENSI</b></span>
        </a>

        <nav className="nav-links">
          <a href="/">Home</a>
          <a href="#generator">Generator</a>
          <a href="#devices">Devices</a>
          <a href="#how">How it works</a>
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
            placeholder="Search your phone model... e.g. Tecno Spark 40"
            aria-label="Search phone model"
          />
          <button onClick={() => document.getElementById("devices")?.scrollIntoView({ behavior: "smooth" })}>
            Search
          </button>
        </div>

        <div className="search-note">ANDROID & iOS · MORE DEVICES WILL BE ADDED</div>

        <div className="device-grid" id="devices">
          {filtered.length > 0 ? filtered.map((device) => (
            <a href="#generator" className="device-item" key={device.name}>
              <div className="phone-icon">▯</div>
              <div className="device-info">
                <span>{device.brand}</span>
                <strong>{device.name}</strong>
                <small>{device.tag}</small>
              </div>
              <span className="device-arrow">↗</span>
            </a>
          )) : (
            <div className="empty-state">
              <strong>Device not found yet</strong>
              <p>Try another model. Unknown devices will also be supported in our full generator.</p>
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
