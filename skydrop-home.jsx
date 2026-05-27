import { useState, useEffect, useRef } from "react";

const NAV_LINKS = ["How it works", "Features", "Pricing"];

const ROUTES = [
  { from: "OTP", to: "LHR", label: "Bucharest → London" },
  { from: "OTP", to: "BCN", label: "Bucharest → Barcelona" },
  { from: "OTP", to: "AMS", label: "Bucharest → Amsterdam" },
];

const PRICE_SEQUENCE = [
  { price: 187, drop: false },
  { price: 174, drop: false },
  { price: 162, drop: false },
  { price: 149, drop: false },
  { price: 131, drop: false },
  { price: 118, drop: false },
  { price: 97, drop: true },
];

function useCyclingAlert() {
  const [step, setStep] = useState(0);
  const [triggered, setTriggered] = useState(false);
  const [routeIdx, setRouteIdx] = useState(0);

  useEffect(() => {
    if (triggered) return;
    const id = setInterval(() => {
      setStep((s) => {
        if (s >= PRICE_SEQUENCE.length - 1) {
          setTriggered(true);
          clearInterval(id);
          setTimeout(() => {
            setStep(0);
            setTriggered(false);
            setRouteIdx((r) => (r + 1) % ROUTES.length);
          }, 3800);
          return s;
        }
        return s + 1;
      });
    }, 700);
    return () => clearInterval(id);
  }, [triggered, routeIdx]);

  return { step, triggered, route: ROUTES[routeIdx] };
}

function PriceBar({ price, target = 99, isAlert, index, currentStep }) {
  const visible = index <= currentStep;
  const maxPrice = 200;
  const width = Math.round(((price - 60) / (maxPrice - 60)) * 100);
  const isDropping = isAlert && index === currentStep;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(-8px)",
        transition: `opacity 0.35s ${index * 0.06}s, transform 0.35s ${index * 0.06}s`,
        marginBottom: 5,
      }}
    >
      <span
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 11,
          color: isDropping ? "#4ade80" : "rgba(240,240,240,0.45)",
          minWidth: 32,
          textAlign: "right",
          fontWeight: isDropping ? 600 : 400,
          transition: "color 0.4s",
        }}
      >
        €{price}
      </span>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${width}%`,
            borderRadius: 3,
            background: isDropping
              ? "linear-gradient(90deg, #4ade80, #22c55e)"
              : price <= target
              ? "#4ade80"
              : "rgba(255,255,255,0.18)",
            transition: "background 0.4s, width 0.5s",
            boxShadow: isDropping ? "0 0 8px rgba(74,222,128,0.5)" : "none",
          }}
        />
      </div>
    </div>
  );
}

function AlertPulse({ triggered }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 20,
        border: triggered ? "1.5px solid #4ade80" : "1.5px solid rgba(255,255,255,0.07)",
        transition: "border-color 0.5s",
        pointerEvents: "none",
        boxShadow: triggered ? "0 0 24px rgba(74,222,128,0.12), inset 0 0 24px rgba(74,222,128,0.04)" : "none",
      }}
    />
  );
}

function AlertBadge({ triggered }) {
  return (
    <div
      style={{
        position: "absolute",
        top: -12,
        right: 24,
        background: triggered ? "#4ade80" : "rgba(255,255,255,0.07)",
        color: triggered ? "#0a0a0c" : "rgba(240,240,240,0.4)",
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 11,
        fontWeight: 700,
        padding: "4px 10px",
        borderRadius: 20,
        letterSpacing: "0.05em",
        transition: "all 0.4s",
        whiteSpace: "nowrap",
        boxShadow: triggered ? "0 2px 12px rgba(74,222,128,0.35)" : "none",
      }}
    >
      {triggered ? "🔔 PRICE ALERT!" : "MONITORING ACTIVE"}
    </div>
  );
}

function DemoCard() {
  const { step, triggered, route } = useCyclingAlert();
  const current = PRICE_SEQUENCE[step];

  return (
    <div
      style={{
        position: "relative",
        background: "rgba(255,255,255,0.03)",
        borderRadius: 20,
        padding: "28px 24px 24px",
        width: 320,
        backdropFilter: "blur(12px)",
      }}
    >
      <AlertPulse triggered={triggered} />
      <AlertBadge triggered={triggered} />

      <div style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: 13,
                color: "rgba(240,240,240,0.4)",
                letterSpacing: "0.08em",
                marginBottom: 2,
              }}
            >
              {route.from} → {route.to}
            </div>
            <div
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: 11,
                color: "rgba(240,240,240,0.25)",
              }}
            >
              {route.label}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: 26,
                fontWeight: 700,
                color: triggered ? "#4ade80" : "#f0f0f0",
                transition: "color 0.4s",
                lineHeight: 1,
              }}
            >
              €{current.price}
            </div>
            <div
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 10,
                color: "rgba(240,240,240,0.3)",
                marginTop: 2,
              }}
            >
              target: €99
            </div>
          </div>
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 14 }}>
        {PRICE_SEQUENCE.map((p, i) => (
          <PriceBar
            key={`${route.from}-${i}`}
            price={p.price}
            target={99}
            isAlert={p.drop}
            index={i}
            currentStep={step}
          />
        ))}
      </div>

      {triggered && (
        <div
          style={{
            marginTop: 14,
            background: "rgba(74,222,128,0.08)",
            border: "1px solid rgba(74,222,128,0.2)",
            borderRadius: 10,
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "rgba(74,222,128,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              flexShrink: 0,
            }}
          >
            ✉️
          </div>
          <div>
            <div
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 12,
                color: "#4ade80",
                fontWeight: 600,
              }}
            >
              Email sent!
            </div>
            <div
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 11,
                color: "rgba(240,240,240,0.4)",
              }}
            >
              Price dropped below €99
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 28,
          fontWeight: 700,
          color: "#f0f0f0",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 13,
          color: "rgba(240,240,240,0.4)",
          marginTop: 6,
        }}
      >
        {label}
      </div>
    </div>
  );
}

function AirlinePill({ name }) {
  return (
    <span
      style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 12,
        color: "rgba(240,240,240,0.35)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 100,
        padding: "4px 12px",
        whiteSpace: "nowrap",
      }}
    >
      {name}
    </span>
  );
}

export default function SkydropHome() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0c",
        color: "#f0f0f0",
        fontFamily: "'DM Sans', sans-serif",
        overflowX: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .nav-link {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: rgba(240,240,240,0.5);
          text-decoration: none;
          transition: color 0.2s;
          cursor: pointer;
        }
        .nav-link:hover { color: #f0f0f0; }

        .cta-primary {
          background: #4ade80;
          color: #0a0a0c;
          border: none;
          border-radius: 100px;
          padding: 14px 28px;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
          white-space: nowrap;
        }
        .cta-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(74,222,128,0.3);
          background: #6ee7a0;
        }
        .cta-primary:active { transform: scale(0.98); }

        .cta-secondary {
          background: transparent;
          color: rgba(240,240,240,0.6);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 100px;
          padding: 13px 24px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .cta-secondary:hover {
          color: #f0f0f0;
          border-color: rgba(255,255,255,0.25);
          background: rgba(255,255,255,0.04);
        }

        .feature-card {
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          padding: 28px;
          transition: border-color 0.3s, background 0.3s;
        }
        .feature-card:hover {
          border-color: rgba(74,222,128,0.2);
          background: rgba(74,222,128,0.03);
        }

        .ticker-wrapper {
          overflow: hidden;
          width: 100%;
          mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
        }
        .ticker-track {
          display: flex;
          gap: 10px;
          animation: ticker 28s linear infinite;
          width: max-content;
        }
        @keyframes ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up-1 { animation: fadeUp 0.7s 0.1s both; }
        .fade-up-2 { animation: fadeUp 0.7s 0.25s both; }
        .fade-up-3 { animation: fadeUp 0.7s 0.4s both; }
        .fade-up-4 { animation: fadeUp 0.7s 0.55s both; }
        .fade-up-5 { animation: fadeUp 0.7s 0.7s both; }

        @media (max-width: 768px) {
          .hero-grid { flex-direction: column !important; align-items: center !important; }
          .hero-text { text-align: center !important; align-items: center !important; }
          .hero-h1 { font-size: 40px !important; }
          .stats-row { gap: 28px !important; }
          .features-grid { grid-template-columns: 1fr !important; }
          .demo-card-wrap { transform: none !important; }
        }
      `}</style>

      {/* NAV */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: "0 32px",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: scrolled ? "rgba(10,10,12,0.9)" : "transparent",
          backdropFilter: scrolled ? "blur(16px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(255,255,255,0.05)" : "none",
          transition: "all 0.3s",
        }}
      >
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, letterSpacing: "-0.02em", color: "#f0f0f0" }}>
          Skydrop
        </span>

        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          {NAV_LINKS.map((l) => (
            <span key={l} className="nav-link" style={{ display: window.innerWidth < 600 ? "none" : undefined }}>
              {l}
            </span>
          ))}
          <button className="cta-primary" style={{ padding: "10px 20px", fontSize: 13 }}>
            Start free trial
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          padding: "80px 32px 60px",
          maxWidth: 1160,
          margin: "0 auto",
        }}
      >
        {/* BG glow */}
        <div
          style={{
            position: "fixed",
            top: "20%",
            left: "55%",
            width: 600,
            height: 600,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(74,222,128,0.05) 0%, transparent 70%)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
        <div
          style={{
            position: "fixed",
            top: "40%",
            left: "10%",
            width: 400,
            height: 400,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,255,255,0.02) 0%, transparent 70%)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />

        <div
          className="hero-grid"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 80,
            width: "100%",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* LEFT */}
          <div
            className="hero-text"
            style={{ flex: "1 1 480px", display: "flex", flexDirection: "column", gap: 24 }}
          >
            <div className="fade-up-1">
              <span
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 12,
                  color: "#4ade80",
                  letterSpacing: "0.12em",
                  fontWeight: 500,
                  border: "1px solid rgba(74,222,128,0.25)",
                  borderRadius: 100,
                  padding: "5px 14px",
                  display: "inline-block",
                }}
              >
                ✦ 7 DAYS FREE · NO CARD REQUIRED
              </span>
            </div>

            <h1
              className="hero-h1 fade-up-2"
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: 58,
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                color: "#f0f0f0",
              }}
            >
              Never miss the{" "}
              <span style={{ color: "#4ade80", display: "inline-block" }}>
                right price.
              </span>
            </h1>

            <p
              className="fade-up-3"
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 17,
                color: "rgba(240,240,240,0.55)",
                lineHeight: 1.65,
                maxWidth: 440,
              }}
            >
              Set your route and target price. Skydrop monitors 24/7 and sends an instant alert
              when your ticket becomes affordable — by email or SMS.
            </p>

            <div className="fade-up-4" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
              <button className="cta-primary">
                Start free trial →
              </button>
              <button className="cta-secondary">
                See how it works
              </button>
            </div>

            <div
              className="fade-up-5"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginTop: 4,
              }}
            >
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    border: "2px solid #0a0a0c",
                    background: `hsl(${i * 40 + 120}, 50%, 60%)`,
                    marginLeft: i > 1 ? -10 : 0,
                    fontSize: 11,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontWeight: 600,
                  }}
                >
                  {["A", "M", "C", "R"][i - 1]}
                </div>
              ))}
              <span
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                  color: "rgba(240,240,240,0.4)",
                  marginLeft: 6,
                }}
              >
                +2,400 active users
              </span>
            </div>
          </div>

          {/* RIGHT — DEMO CARD */}
          <div
            className="demo-card-wrap fade-up-3"
            style={{
              flex: "0 0 auto",
              transform: "perspective(900px) rotateY(-4deg) rotateX(2deg)",
            }}
          >
            <DemoCard />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section
        style={{
          borderTop: "1px solid rgba(255,255,255,0.05)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          padding: "40px 32px",
        }}
      >
        <div
          className="stats-row"
          style={{
            maxWidth: 800,
            margin: "0 auto",
            display: "flex",
            justifyContent: "center",
            gap: 64,
            flexWrap: "wrap",
          }}
        >
          <Stat value="47+" label="airlines integrated" />
          <Stat value="90 days" label="price history" />
          <Stat value="< 30s" label="alert time" />
          <Stat value="$20/mo" label="after trial" />
        </div>
      </section>

      {/* AIRLINES TICKER */}
      <section style={{ padding: "36px 0" }}>
        <div
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12,
            color: "rgba(240,240,240,0.2)",
            textAlign: "center",
            letterSpacing: "0.1em",
            marginBottom: 20,
          }}
        >
          INTEGRATED AIRLINES
        </div>
        <div className="ticker-wrapper">
          <div className="ticker-track">
            {[
              "Ryanair","Wizz Air","Tarom","Turkish Airlines","Lufthansa","easyJet",
              "SWISS","Austrian","KLM","Air France","Iberia","Vueling","Transavia",
              "Pegasus","SunExpress","LOT","Eurowings","Brussels Airlines","Finnair","TAP",
              "Ryanair","Wizz Air","Tarom","Turkish Airlines","Lufthansa","easyJet",
              "SWISS","Austrian","KLM","Air France","Iberia","Vueling","Transavia",
              "Pegasus","SunExpress","LOT","Eurowings","Brussels Airlines","Finnair","TAP",
            ].map((a, i) => (
              <AirlinePill key={i} name={a} />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding: "80px 32px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 12,
              color: "#4ade80",
              letterSpacing: "0.1em",
              marginBottom: 14,
            }}
          >
            CORE FEATURES
          </p>
          <h2
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#f0f0f0",
            }}
          >
            Everything you need, nothing you don't.
          </h2>
        </div>

        <div
          className="features-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {[
            {
              icon: "🔔",
              title: "Instant Alerts",
              desc: "Email or SMS the moment the price drops below your target. Under 30 seconds from detection.",
            },
            {
              icon: "📊",
              title: "90-Day History",
              desc: "Full price evolution chart. Understand the patterns and know exactly when to buy.",
            },
            {
              icon: "🔮",
              title: "Price Prediction",
              desc: "AI analyzes historical data and tells you whether the price will drop further or if now is the time.",
            },
            {
              icon: "📅",
              title: "Flexible Dates",
              desc: "Not sure exactly when you're leaving? Set a date range and we'll find the cheapest combination.",
            },
            {
              icon: "🌍",
              title: "47+ Airlines",
              desc: "Ryanair, Wizz, Tarom, Lufthansa and 43 more. All covered by a single alert.",
            },
            {
              icon: "⚡",
              title: "60-Second Setup",
              desc: "Route, target price, email. Done. Skydrop handles everything else around the clock.",
            },
          ].map((f) => (
            <div key={f.title} className="feature-card">
              <div style={{ fontSize: 28, marginBottom: 14 }}>{f.icon}</div>
              <div
                style={{
                  fontFamily: "'Syne', sans-serif",
                  fontSize: 16,
                  fontWeight: 600,
                  color: "#f0f0f0",
                  marginBottom: 8,
                }}
              >
                {f.title}
              </div>
              <div
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 14,
                  color: "rgba(240,240,240,0.45)",
                  lineHeight: 1.6,
                }}
              >
                {f.desc}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section
        style={{
          padding: "80px 32px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 500,
            height: 500,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(74,222,128,0.06) 0%, transparent 65%)",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "relative", zIndex: 1, maxWidth: 560, margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: 42,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "#f0f0f0",
              marginBottom: 16,
              lineHeight: 1.1,
            }}
          >
            7 days free.
            <br />
            <span style={{ color: "#4ade80" }}>No card needed.</span>
          </h2>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 16,
              color: "rgba(240,240,240,0.45)",
              marginBottom: 36,
              lineHeight: 1.6,
            }}
          >
            Try the platform fully. If you don't save money on flights,
            you pay nothing. Simple.
          </p>
          <button className="cta-primary" style={{ fontSize: 16, padding: "16px 36px" }}>
            Create free account →
          </button>
          <div
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 12,
              color: "rgba(240,240,240,0.25)",
              marginTop: 16,
            }}
          >
            Then $20/month · Cancel anytime
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: "1px solid rgba(255,255,255,0.05)",
          padding: "28px 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          maxWidth: 1160,
          margin: "0 auto",
        }}
      >
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: "rgba(240,240,240,0.6)" }}>
          Skydrop
        </span>
        <div
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            color: "rgba(240,240,240,0.2)",
          }}
        >
          © 2025 Skydrop · Terms · Privacy
        </div>
      </footer>
    </div>
  );
}
