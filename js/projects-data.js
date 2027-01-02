// written by tools/build.py from assets/maintenance/projects, edit the text files instead
export const books = [
  {
    "id": "fintech-and-trading",
    "title": "Fintech & Trading",
    "icon": "fintech",
    "cloth": "--bk-hue: 37.0; --bk-sat: 45.0%",
    "spine": 0,
    "count": "5 projects",
    "years": "2024-2026",
    "projects": [
      {
        "title": "Trade on Paper",
        "year": "2026",
        "image": "assets/maintenance/projects/fintech-and-trading/trade-on-paper.jpg",
        "blurb": "I designed this as a strategy testbed, a full paper-trading simulator for NSE/BSE equities and F&O, so I could practise without risking money.",
        "points": [
          "5x intraday leverage, margin tracking, stop loss / target and auto square-off at 3:20 PM",
          "Yahoo, Stooq and NSE data fallback chain so prices keep flowing when a source fails",
          "Black-Scholes option chain with delta, PCR and max pain for NIFTY, BANKNIFTY and FINNIFTY",
          "Automated scalping engine with RSI / volume confirmation, tick-based reversal detection and daily stop limits",
          "Momentum models (weighted 1W-6M score, regime classifier needing 3 of 5 signals) screen 50 F&O stocks, with dashboards for scans and P&L",
          "SQL databases to analyze 100+ simulated option trades, Excel trade-log export and Google Sign-In with per-user data"
        ],
        "tags": [
          "Flutter",
          "Dart",
          "Firebase",
          "SQL",
          "Quant"
        ],
        "links": []
      },
      {
        "title": "Pairs Trading Backtester",
        "year": "2026",
        "image": "assets/maintenance/projects/fintech-and-trading/pairs-trading-backtester.jpg",
        "blurb": "An open source contribution. I forked a Java backtesting engine that runs a Kalman filter pairs trading strategy on GLD vs GDX, got it running again and fixed two bugs in how it reported risk and returns.",
        "points": [
          "Fixed a max drawdown bug (the peak started at Double.MIN_VALUE) and a commission bug that overstated returns 2x (64.4% vs 32.9%)",
          "Added win rate, profit factor and Calmar ratio (489 trades, 67.3% win rate), plus a CSV loader for 10 years of GLD/GDX prices",
          "34 new JUnit tests validating the risk / return analytics; my pull request was merged upstream after maintainer review"
        ],
        "tags": [
          "Java",
          "Gradle",
          "JUnit",
          "Quant"
        ],
        "links": [
          {
            "label": "View on GitHub",
            "href": "https://github.com/AtulFranklin/trading-backtest"
          },
          {
            "label": "Merged pull request",
            "href": "https://github.com/lukstei/trading-backtest/pull/3"
          }
        ]
      },
      {
        "title": "Trade Order Matching Simulator",
        "year": "2025",
        "image": "assets/maintenance/projects/fintech-and-trading/order-matching-simulator.jpg",
        "blurb": "A tiny stock exchange core in plain Java. Buy and sell orders go in, trades come out, matched by price-time priority.",
        "points": [
          "Limit and market orders, partial fills, cancels, and trades at the resting order's price",
          "Each side of the book is a sorted array with the best order first; prices are int cents so there are no float errors",
          "60 plain-Java test checks covering FIFO priority, market sweeps and bad input"
        ],
        "tags": [
          "Java",
          "Order book",
          "Market microstructure"
        ],
        "links": [
          {
            "label": "View on GitHub",
            "href": "https://github.com/AtulFranklin/Trade-Order-Matching-Simulator"
          }
        ]
      },
      {
        "title": "Company Financial Analyzer",
        "year": "2024",
        "image": "assets/maintenance/projects/fintech-and-trading/company-financial-analyzer.jpg",
        "blurb": "Type a stock ticker and it pulls the last eight quarters of revenue and operating income from SEC EDGAR, works out growth and margins, and flags anything that looks wrong.",
        "points": [
          "QoQ and YoY growth, operating margin and margin change straight from official filings",
          "Works out Q4 from the annual 10-K, handles restatements and fiscal-quarter edge cases",
          "Data validation and anomaly detection that flag bad data and missing quarters",
          "FastAPI REST API with a PostgreSQL cache and SQL queries, covered by unit and integration tests",
          "No API key needed, CSV export and 78 unit tests on the CLI pipeline"
        ],
        "tags": [
          "Python",
          "FastAPI",
          "PostgreSQL",
          "SEC EDGAR"
        ],
        "links": [
          {
            "label": "View on GitHub",
            "href": "https://github.com/AtulFranklin/Company-Financial-Analyzer"
          }
        ]
      },
      {
        "title": "INVA Capital Markets",
        "year": "2024",
        "image": "assets/maintenance/projects/fintech-and-trading/inva-capital.jpg",
        "blurb": "I designed and built the website for INVA Capital Markets: services, vision, ethics and risk pages, and an enquiry form.",
        "points": [],
        "tags": [
          "Web",
          "HTML/CSS",
          "Responsive"
        ],
        "links": [
          {
            "label": "Visit site",
            "href": "https://www.invainvest.com/"
          }
        ]
      }
    ]
  },
  {
    "id": "mobile-apps",
    "title": "Mobile Apps",
    "icon": "apps",
    "cloth": "--bk-hue: 154.0; --bk-sat: 34.7%",
    "spine": 1,
    "count": "5 projects",
    "years": "2025-2026",
    "projects": [
      {
        "title": "Productivity Plus",
        "year": "2026",
        "image": "assets/maintenance/projects/mobile-apps/productivity-plus.jpg",
        "blurb": "I needed one app for everything I track, so I built eight: Kanban, day planner, habits, sleep, expenses, reminders, timelines and routines.",
        "points": [
          "Reusable widgets, light and dark themes, drag-and-drop Kanban, swipe-to-complete planner, haptics",
          "fl_chart analytics (line, bar, pie, scatter) for sleep, habits and expenses with selectable ranges",
          "Real OS-level notifications and full XML backup / restore; ported from Android to iOS"
        ],
        "tags": [
          "Flutter",
          "Kotlin",
          "iOS",
          "UI/UX"
        ],
        "links": [
          {
            "label": "Launch website",
            "href": "https://atulfranklin.github.io/Productivity-Plus-Demo/"
          }
        ]
      },
      {
        "title": "Bible+",
        "year": "2026",
        "image": "assets/maintenance/projects/mobile-apps/bible-plus.jpg",
        "blurb": "A fully offline Bible reader with 50+ translations, a swipe dial to switch between them, highlights, bookmarks and a verse-of-the-day home screen widget.",
        "points": [
          "Debounced full-text search across every verse with match highlighting",
          "Android home screen widget with a day-of-week rotating background",
          "120fps scrolling, haptics, persisted reading progress and font size"
        ],
        "tags": [
          "Flutter",
          "Offline-first",
          "Android widget"
        ],
        "links": []
      },
      {
        "title": "Reminders Plus",
        "year": "2025",
        "image": "assets/maintenance/projects/mobile-apps/reminders-plus.jpg",
        "blurb": "My first Flutter app: a reminder and task manager rebuilt from an HTML / Capacitor version into pure Flutter, with native notifications, sound and vibration.",
        "points": [
          "Gradient project cards, recurring reminders from 1 minute to 2 weeks, dark / light mode"
        ],
        "tags": [
          "Flutter",
          "Notifications"
        ],
        "links": []
      },
      {
        "title": "World Transit Sim",
        "year": "2026",
        "image": "assets/maintenance/projects/mobile-apps/world-transit-sim.jpg",
        "blurb": "An offline transport management strategy game. Draw routes on a tile map, buy a fleet, take contracts and run your HQ while a timed simulation ticks at 1x, 2x or 4x.",
        "points": [
          "Riverpod state, CustomPainter map with routes and vehicles, 3 save slots plus autosave"
        ],
        "tags": [
          "Flutter",
          "Riverpod",
          "Game"
        ],
        "links": []
      },
      {
        "title": "Grand Roulette",
        "year": "2025",
        "image": "assets/maintenance/projects/mobile-apps/grand-roulette.jpg",
        "blurb": "A roulette game that started as a single HTML file and went through several HTML versions before I rebuilt it in Flutter with a custom-painted board, sound and a dealer.",
        "points": [],
        "tags": [
          "Flutter",
          "CustomPainter",
          "Game"
        ],
        "links": []
      }
    ]
  },
  {
    "id": "tools-and-ai",
    "title": "Tools & AI",
    "icon": "tools",
    "cloth": "--bk-hue: 216.1; --bk-sat: 46.0%",
    "spine": 2,
    "count": "4 projects",
    "years": "2025-2026",
    "projects": [
      {
        "title": "Clean Spirit AI",
        "year": "2026",
        "image": "assets/maintenance/projects/tools-and-ai/clean-spirit-ai.jpg",
        "blurb": "A fully offline, privacy-first AI chat app for Android. The models run on the phone itself, so nothing you type leaves the device. No server, no account, no subscription.",
        "points": [
          "Gemma 4 E2B / E4B on GPU through Google LiteRT, Qwen3 4B on CPU through llama.cpp",
          "Dual-engine layer with automatic model selection (Auto mode), lazy loading and GPU-to-CPU fallback",
          "Image understanding from camera or gallery; PDF, DOCX and text attachments added as chat context",
          "Resumable downloads, incognito chats, markdown replies"
        ],
        "tags": [
          "Flutter",
          "On-device LLM",
          "LiteRT",
          "llama.cpp"
        ],
        "links": [
          {
            "label": "View on GitHub",
            "href": "https://github.com/Clean-Spirit-Studios/Clean-Spirit-AI"
          }
        ]
      },
      {
        "title": "CodeBot",
        "year": "2026",
        "image": "assets/maintenance/projects/tools-and-ai/codebot.jpg",
        "blurb": "An offline AI coding assistant. A Python desktop app that talks to a local Qwen2.5-Coder model through Ollama and can list, read, write and edit files in your project. No cloud, no subscription.",
        "points": [],
        "tags": [
          "Python",
          "Ollama",
          "LLM tools"
        ],
        "links": []
      },
      {
        "title": "My Job AutoFill",
        "year": "2026",
        "image": "assets/maintenance/projects/tools-and-ai/job-autofill.jpg",
        "blurb": "A browser extension that fills job applications from my own profile and a bank of saved answers. Everything is encrypted locally with AES-256-GCM and never leaves the browser.",
        "points": [
          "Reads a resume (PDF, .docx, .txt) in the browser with bundled PDF.js to prefill the profile",
          "Learns custom answers from pages you fill, matches similar questions later",
          "Green outline = filled, yellow = needs you. Never auto-submits"
        ],
        "tags": [
          "JavaScript",
          "Chrome extension",
          "Web Crypto"
        ],
        "links": [
          {
            "label": "View on GitHub",
            "href": "https://github.com/AtulFranklin/My-Job-AutoFill"
          }
        ]
      },
      {
        "title": "BOM Price Tracker",
        "year": "2025",
        "image": "assets/maintenance/projects/tools-and-ai/bom-automation.jpg",
        "blurb": "At Whirlpool I automated bill-of-materials tracking for component and material pricing with Google Apps Script, cutting monthly maintenance work by more than 50%.",
        "points": [],
        "tags": [
          "Apps Script",
          "Automation",
          "Whirlpool"
        ],
        "links": []
      }
    ]
  },
  {
    "id": "engineering",
    "title": "Engineering",
    "icon": "engineering",
    "cloth": "--bk-hue: 17.2; --bk-sat: 46.0%",
    "spine": 1,
    "count": "3 projects",
    "years": "2024",
    "projects": [
      {
        "title": "Polymer Composite Spur Gear",
        "year": "B.Tech",
        "image": "assets/maintenance/projects/engineering/spur-gear.jpg",
        "blurb": "My capstone at VIT. I led the design and evaluation of polymer composite spur gears, from concept to real-world implementation.",
        "points": [],
        "tags": [
          "Capstone",
          "Mechanical design",
          "Materials"
        ],
        "links": []
      },
      {
        "title": "Mechatronic Simulators",
        "year": "2024",
        "image": "assets/maintenance/projects/engineering/mechatronic-sims.jpg",
        "blurb": "Three interactive physics simulators in Python: an electric pump driving a hydraulic piston, a DC motor rotary actuator and a driven vehicle wheel, each with a live animated readout.",
        "points": [
          "Electrical to shaft to hydraulic power chain, flow rate, piston force and time to full stroke",
          "Motor equations (torque, back-EMF, current) integrated with the Euler method"
        ],
        "tags": [
          "Python",
          "matplotlib",
          "numpy",
          "Physics"
        ],
        "links": [
          {
            "label": "View on GitHub",
            "href": "https://github.com/AtulFranklin/Mechatronic-Simulators-using-Python"
          }
        ]
      },
      {
        "title": "Car Body Crash Test",
        "year": "B.Tech",
        "image": "assets/maintenance/projects/engineering/crash-fea.jpg",
        "blurb": "I modelled a car body in SOLIDWORKS and ran crash simulations in ANSYS Workbench to find failure zones, comparing stainless steel and aluminium.",
        "points": [],
        "tags": [
          "SOLIDWORKS",
          "ANSYS",
          "FEA"
        ],
        "links": []
      }
    ]
  }
];
