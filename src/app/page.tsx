"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PLATFORM_SETTINGS, type PlatformSettings } from "@/lib/site-settings";
import HomepageCosmos from "@/components/homepage-cosmos";
import "./homepage-3d.css";

type PhoneResult = { slug: string; name: string };

export default function Home() {
  const [search, setSearch] = useState("");
  const [devices, setDevices] = useState<PhoneResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);

  useEffect(() => {
    let active = true;
    fetch("/api/site-settings", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => {
        if (active && result.settings) {
          setPlatformSettings(result.settings);
          if (result.settings.site?.siteTitle) document.title = \`\${result.settings.site.siteTitle} | Free Fire Sensitivity Generator\`;
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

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
        const response = await fetch("/api/devices?q=" + encodeURIComponent(query), { signal: controller.signal });
        if (!response.ok) throw new Error("Device search is temporarily unavailable.");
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
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search]);

  return (
    <main className="uxit-cinematic">
      <div className="cinema-world" aria-hidden="true"><HomepageCosmos /></div>
      <div className="world-vignette" aria-hidden="true" />
      <header className="cinema-nav">
        <a href="/" className="cinema-brand" aria-label="UXIT SENSI home">
          <span className="brand-mark">U<span>.</span></span>
          <span>UXIT <b>SENSI</b><small>PLAYER INTELLIGENCE SYSTEM</small></span>
        </a>
        <nav aria-label="Main navigation">
          <a className="active" href="/">HOME</a>
          {platformSettings.features.generator && <a href="/generator">GENERATOR</a>}
          {platformSettings.features.devices && <a href="/devices">DEVICES</a>}
          {platformSettings.features.research && <a href="/research">RESEARCH</a>}
          {platformSettings.features.tools && <a href="/tools">TOOLS</a>}
          {platformSettings.features.community && <a href="/community">COMMUNITY</a>}
          {platformSettings.features.savedProfiles && <a href="/saved">SAVED</a>}
          {platformSettings.features.profile && <a href="/profile">PROFILE</a>}
          <a href="/help">HELP</a>
        </nav>
        <a className="nav-enter" href={platformSettings.features.generator ? "/generator" : "/devices"}>ENTER SYSTEM <span>↗</span></a>
      </header>

      <section className="cinema-hero">
        <div className="hero-copy">
          <div className="system-kicker"><i /> {platformSettings.site.announcement || "PLAYER INTELLIGENCE ONLINE"}</div>
          <p className="hero-index">FIELD SYSTEM / 001 — FREE FIRE</p>
          <h1>PRECISION<br /><em>IS POWER.</em></h1>
          <p className="hero-lead">{platformSettings.site.heroDescription || "Discover sensitivity recommendations shaped around your device, your controls and the way you play."}</p>
          <div className="hero-commands">
            {platformSettings.features.generator && <a className="command-primary" href="/generator">INITIALIZE GENERATOR <span>↗</span></a>}
            <a className="command-secondary" href="#device-lab">EXPLORE THE SYSTEM <span>↓</span></a>
          </div>
          <div className="hero-proof">
            <span><b>01</b> ANDROID + iOS</span>
            <span><b>02</b> NO PLAYER LOGIN</span>
            <span><b>03</b> PLAYER-LED RESEARCH</span>
          </div>
        </div>
        <div className="hero-readout" aria-label="System status">
          <div className="readout-top"><span>UXIT CORE</span><span className="readout-live">● LIVE</span></div>
          <div className="core-symbol"><div className="core-ring ring-one" /><div className="core-ring ring-two" /><div className="core-diamond" /><span>U</span></div>
          <div className="readout-caption">PLAYER CONTROL / INTERFACE</div>
          <div className="readout-line"><span>DEVICE MATRIX</span><b>READY</b></div>
          <div className="readout-line"><span>SENSITIVITY ENGINE</span><b>ONLINE</b></div>
          <div className="readout-line"><span>PROFILE ACCESS</span><b>OPEN</b></div>
          <div className="readout-foot"><span>UXIT.SYS // 2026</span><span>NG-01</span></div>
        </div>
        <div className="hero-coordinate">06° / PLAYER PERFORMANCE DIVISION</div>
        <a className="scroll-cue" href="#device-lab"><span /> SCROLL TO EXPLORE</a>
      </section>

      <section className="cinema-strip" aria-label="Platform workflow">
        <div><small>01 / IDENTIFY</small><b>YOUR DEVICE</b><span>Find your exact phone model</span></div>
        <div><small>02 / CONFIGURE</small><b>YOUR PLAYSTYLE</b><span>Choose how you control</span></div>
        <div><small>03 / GENERATE</small><b>YOUR PROFILE</b><span>Explore sensitivity values</span></div>
        <div><small>04 / REFINE</small><b>YOUR GAME</b><span>Test, adjust and improve</span></div>
      </section>

      {platformSettings.features.generator && <section className="device-lab" id="device-lab">
        <div className="section-orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="lab-heading">
          <p className="section-code">SECTOR 02 / DEVICE RECOGNITION</p>
          <h2>FIND YOUR<br /><em>HARDWARE.</em></h2>
          <p>Enter your phone model. The system will search the device database and help you continue to your sensitivity setup.</p>
        </div>
        <div className="device-console">
          <div className="console-head"><span>DEVICE DATABASE / SEARCH TERMINAL</span><span>SECURE CONNECTION <i /></span></div>
          <label className="device-search">
            <span>⌕</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ENTER PHONE MODEL..." aria-label="Search phone model" />
            <span className="search-hint">SEARCH ↵</span>
          </label>
          <div className="search-status">
            {search.trim().length < 2 ? "AWAITING INPUT — TYPE AT LEAST TWO CHARACTERS" : loading ? "SCANNING DEVICE DATABASE..." : error ? error.toUpperCase() : devices.length ? \`\${devices.length} DEVICE MATCHES FOUND\` : "NO MATCH — TRY ANOTHER MODEL"}
          </div>
          {devices.length > 0 && <div className="device-results">{devices.map((device) => (
            <a href={"/generator?device=" + encodeURIComponent(device.slug)} className="device-result" key={device.slug}>
              <span className="device-result-icon">▯</span><span><small>DEVICE IDENTIFIED</small><b>{device.name}</b></span><strong>OPEN PROFILE ↗</strong>
            </a>
          ))}</div>}
        </div>
      </section>}

      <section className="system-capabilities">
        <div className="capability-heading">
          <p className="section-code">SECTOR 03 / SYSTEM CAPABILITIES</p>
          <h2>BUILT AROUND<br /><em>THE PLAYER.</em></h2>
        </div>
        <div className="capability-list">
          {platformSettings.features.generator && <a href="/generator"><span>01</span><div><b>SMART SENSITIVITY ENGINE</b><small>Explore starting values shaped around your device and playstyle.</small></div><i>↗</i></a>}
          {platformSettings.features.devices && <a href="/devices"><span>02</span><div><b>DEVICE INTELLIGENCE</b><small>Browse the device database and discover available specifications.</small></div><i>↗</i></a>}
          {platformSettings.features.research && <a href="/research"><span>03</span><div><b>COMMUNITY RESEARCH</b><small>Review player submissions, sources and available evidence.</small></div><i>↗</i></a>}
          {platformSettings.features.tools && <a href="/tools"><span>04</span><div><b>GAMING TOOLKIT</b><small>Explore practical tools for HUD and gameplay configuration.</small></div><i>↗</i></a>}
          {platformSettings.features.community && <a href="/community"><span>05</span><div><b>PLAYER NETWORK</b><small>Connect with the wider UXIT SENSI community.</small></div><i>↗</i></a>}
          {platformSettings.customFeatures.filter((feature) => feature.enabled).map((feature) => <a href={feature.href} key={feature.id}><span>✦</span><div><b>{feature.title.toUpperCase()}</b><small>{feature.description}</small></div><i>↗</i></a>)}
        </div>
      </section>

      <section className="final-transmission">
        <p className="section-code">END TRANSMISSION / BEGIN PERFORMANCE</p>
        <h2>YOUR DEVICE.<br /><em>YOUR ADVANTAGE.</em></h2>
        <p>Start with your hardware. Build a profile that feels right for the way you play.</p>
        <a className="command-primary" href={platformSettings.features.generator ? "/generator" : "/devices"}>ENTER UXIT SENSI <span>↗</span></a>
      </section>

      <footer className="cinema-footer">
        <a href="/" className="cinema-brand"><span className="brand-mark">U<span>.</span></span><span>UXIT <b>SENSI</b><small>PLAYER INTELLIGENCE SYSTEM</small></span></a>
        <p>{platformSettings.site.footerText}</p>
        <div><a href="/terms">TERMS</a><a href="/privacy">PRIVACY</a><a href="/help">SUPPORT</a></div>
        <small>© 2026 UXIT SENSI. ALL RIGHTS RESERVED.</small>
      </footer>
    </main>
  );
}
