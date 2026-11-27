# StockPulse

### Stock Market Learning and Analysis Application

StockPulse is a full-stack stock market learning and analysis application built with **Python, FastAPI, React and Vite**.

It brings stock-market exploration, historical performance analysis, trend analysis, instrument comparison, watchlist management, downloadable reports and learning resources together in one application.

The backend retrieves approximately one year of daily historical market data through the `yfinance` Python library. Historical market data is stored in a CSV file. Local JSON files are used to persist watchlists, report history and Learning Hub progress.

> **Note:** StockPulse is an educational project. It does not provide live-market trading services or financial and investment advice.

---

## Features

1. **Stock Explorer** — Explore supported market instruments, categories, currencies and historical OHLCV data.
2. **Performance Analyzer** — Review starting and ending prices, highest and lowest prices, average price, price change and percentage return for a selected date range.
3. **Trend Analyzer** — Classify the observed price movement as an uptrend, downtrend or sideways trend using historical price information.
4. **Stock Comparator** — Compare instruments and examine their percentage returns.
5. **Watchlist Management** — Create and manage multiple named watchlists, switch between them, and add or remove instruments.
6. **Report Generator** — Generate stock analysis reports containing performance and trend information.
7. **PDF and CSV Downloads** — Export generated analysis reports in PDF and CSV formats.
8. **Report History** — Save and retrieve previously generated analysis reports.
9. **Historical Data Management** — Download and locally store historical market data for supported instruments.
10. **Learning Hub** — Use lessons, quizzes and flashcards, and track learning activity.
11. **Learning Progress Persistence** — Save and retrieve lesson completion, quiz scores and flashcard review progress.
12. **Dashboard Search** — Search supported market instruments and navigate to the relevant Stock Explorer selection.
13. **Frontend–Backend Integration** — Use the React frontend with the FastAPI backend through API requests.
14. **Local and Tunnel Access** — Run the application on localhost or access it through VS Code Port Forwarding with the corresponding API configuration.

## Supported Market Instruments

StockPulse currently supports these seven instruments:

| Instrument | Symbol |
|---|---|
| Reliance Industries | `RELIANCE.NS` |
| Tata Consultancy Services | `TCS.NS` |
| Infosys | `INFY.NS` |
| HDFC Bank | `HDFCBANK.NS` |
| NIFTY 50 | `^NSEI` |
| Gold Futures (COMEX) | `GC=F` |
| Silver Futures (COMEX) | `SI=F` |

---

## Technology Stack

### Backend

- **Python** — Core programming language and application logic.
- **FastAPI** — Framework for the backend API.
- **Uvicorn** — ASGI server used to run the FastAPI application.
- **yfinance** — Retrieves historical market data.
- **Pandas** — Processes historical market data.
- **ReportLab** — Generates PDF reports.
- **CSV** — Stores historical market data and supports CSV report exports.
- **JSON** — Stores local watchlist information, report history and Learning Hub progress.

### Frontend

- **React** — Builds the user interface.
- **Vite** — Frontend development server and build tool.
- **JavaScript** — Frontend application logic.
- **Axios** — Handles communication with the backend API.

### Development Tools

- **Visual Studio Code** — Development environment.
- **Git and GitHub** — Version control and source-code hosting.
- **VS Code Port Forwarding** — Provides access to the locally running application through tunnel URLs.

---

## System Architecture

StockPulse uses a frontend–backend architecture:

```text
                  USER
                    |
                    v
           REACT + VITE FRONTEND
                (Port 5173)
                    |
                    | HTTP API Requests
                    v
              FASTAPI BACKEND
                 (Port 8000)
                    |
          +---------+----------+
          |         |          |
          v         v          v
       Python      CSV        JSON
       Modules     Data      Storage
          |
          v
      API Response
          |
          v
    Frontend Display
```

The React frontend communicates with the FastAPI backend using Axios. The backend processes requests, retrieves stored historical data, performs calculations and returns responses to the frontend.

Separate Python modules handle data retrieval, performance analysis, trend analysis, comparison, watchlist operations and report generation.

---

## Installation and Setup

Follow these steps to run StockPulse locally.

### Prerequisites

Install the following before starting:

- Python
- Node.js and npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

Replace `YOUR_GITHUB_REPOSITORY_URL` with the URL of your GitHub repository.

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project Directory

```bash
cd StockPulse
```

Open the root `StockPulse` directory in VS Code.

### 3. Create a Python Virtual Environment

Run this command from the project root:

```bash
python -m venv .venv
```

### 4. Activate the Virtual Environment

For Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

### 5. Install Backend Dependencies

```bash
python -m pip install -r requirements.txt
```

### 6. Download Historical Market Data

Run this command from the project root:

```bash
python -c "from modules.data_fetcher import refresh_stock_data; refresh_stock_data()"
```

This downloads approximately one year of daily historical data for the seven supported instruments and saves it in `data/stocks.csv`.

Run the command again whenever you want to manually refresh the historical dataset.

### 7. Start the Backend

From the project root:

```bash
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend is available locally at:

```text
http://127.0.0.1:8000
```

### 8. Install Frontend Dependencies

Open a **second terminal** in VS Code and navigate to the frontend directory:

```bash
cd frontend
```

Install the frontend packages:

```bash
npm install
```

### 9. Start the Frontend

```bash
npm run dev -- --host 0.0.0.0
```

The frontend is available locally at:

```text
http://localhost:5173
```

### 10. Open the Application

Open the frontend URL in your browser:

```text
http://localhost:5173
```

The interactive backend API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

**Keep both backend and frontend terminals running** while using the application.

---

## Localhost and VS Code Port Forwarding

StockPulse can be accessed in two ways:

1. Locally through localhost.
2. Through VS Code Port Forwarding.

The frontend API configuration is maintained in:

```text
frontend/src/api.js
```

The configuration selects the backend URL based on the hostname used to access the frontend. The local configuration uses `http://127.0.0.1:8000`. For tunnel access, the backend tunnel URL must match the URL configured in `api.js`.

### VS Code Port Forwarding Setup

1. Start the FastAPI backend on port `8000`.
2. Start the React frontend on port `5173`.
3. Open the **Ports** tab in VS Code.
4. Forward ports `8000` and `5173` if they are not already forwarded.
5. Set the forwarded ports to **Public** only if public access is required.
6. Open the forwarded frontend URL.

### Configure the Backend Tunnel URL

If you are using your own VS Code tunnels, update the backend tunnel URL in `frontend/src/api.js`. For example:

```javascript
const API_BASE_URL = window.location.hostname.endsWith(".devtunnels.ms")
  ? "https://YOUR-BACKEND-TUNNEL-URL"
  : "http://127.0.0.1:8000";
```

Also update the allowed frontend origin in the CORS configuration in `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://YOUR-FRONTEND-TUNNEL-URL",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Replace the example tunnel values with your own forwarded URLs. If VS Code assigns new URLs, update both configurations accordingly.

> **Important:** VS Code Port Forwarding exposes a locally running application; it is not a permanent cloud deployment. Your computer and both development servers must remain running. Tunnel URLs and access permissions may change. Only make a port public when you intend to allow external access.

---

## Project Structure

The main project structure is shown below. The frontend contains additional components, stylesheets and assets.

```text
StockPulse/
│
├── data/
│   └── stocks.csv
│
├── modules/
│   ├── __init__.py
│   ├── data_fetcher.py
│   ├── performance_analyzer.py
│   ├── report_generator.py
│   ├── report_exporter.py
│   ├── stock_comparator.py
│   ├── trend_analyzer.py
│   └── watchlist_manager.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── main.py
├── requirements.txt
├── .gitignore
└── README.md
```

The application creates or updates local JSON files for watchlist information, report history and Learning Hub progress as needed. These locally generated files are excluded from the Git repository.

---

## API Endpoints

The following endpoints are provided by the FastAPI backend.

### General and Stock Data

| Feature | Method | Endpoint |
|---|---|---|
| Home | GET | `/` |
| View available stocks | GET | `/stocks` |
| Search stock | GET | `/stocks/{symbol}` |
| View stock history | GET | `/stocks/{symbol}/history` |

### Performance and Trend Analysis

| Feature | Method | Endpoint |
|---|---|---|
| Performance analysis | GET | `/stocks/{symbol}/performance` |
| Trend analysis | GET | `/stocks/{symbol}/trend` |
| Compare two stocks | GET | `/compare/{symbol1}/{symbol2}` |

### Watchlist Management

| Feature | Method | Endpoint |
|---|---|---|
| View default watchlist | GET | `/watchlist` |
| Add to default watchlist | POST | `/watchlist/{symbol}` |
| Remove from default watchlist | DELETE | `/watchlist/{symbol}` |
| View all watchlists | GET | `/watchlists` |
| Create a watchlist | POST | `/watchlists` |
| View a specific watchlist | GET | `/watchlists/{watchlist_id}` |
| Set active watchlist | PUT | `/watchlists/{watchlist_id}/active` |
| Delete a watchlist | DELETE | `/watchlists/{watchlist_id}` |
| Add stock to a watchlist | POST | `/watchlists/{watchlist_id}/stocks/{symbol}` |
| Remove stock from a watchlist | DELETE | `/watchlists/{watchlist_id}/stocks/{symbol}` |

### Report Management

| Feature | Method | Endpoint |
|---|---|---|
| Generate analysis report | POST | `/reports/{symbol}` |
| View report history | GET | `/reports/history` |
| Download PDF report | GET | `/reports/{symbol}/download?format=pdf` |
| Download CSV report | GET | `/reports/{symbol}/download?format=csv` |

### Learning Hub Progress

| Feature | Method | Endpoint |
|---|---|---|
| Retrieve learning progress | GET | `/learning-progress` |
| Save or update learning progress | PUT | `/learning-progress` |

Interactive API documentation is available at `/docs` while the backend is running.

---

## Testing and Validation

The backend was tested using FastAPI's interactive Swagger UI at `/docs`.

### Backend Test Cases

| No. | Test case | Result |
|---:|---|---|
| 1 | Download historical market data for all seven instruments | Passed |
| 2 | View all available instruments | Passed |
| 3 | Search for Reliance Industries | Passed |
| 4 | View Reliance historical data | Passed |
| 5 | Analyze Reliance performance | Passed |
| 6 | Analyze Reliance trend | Passed |
| 7 | Compare instruments | Passed |
| 8 | Add an instrument to a watchlist | Passed |
| 9 | Create and switch between watchlists | Passed |
| 10 | View saved watchlists | Passed |
| 11 | Remove an instrument from a watchlist | Passed |
| 12 | Generate an analysis report | Passed |
| 13 | Download a PDF report | Passed |
| 14 | Download a CSV report | Passed |
| 15 | View report history | Passed |
| 16 | Retain saved data after restarting the application | Passed |
| 17 | Handle unknown or blank stock symbols | Passed |
| 18 | Retrieve Learning Hub progress | Passed |
| 19 | Update lesson completion status | Passed |
| 20 | Save quiz scores | Passed |
| 21 | Update flashcard review progress | Passed |
| 22 | Reset Learning Hub progress | Passed |

### Frontend and Connectivity Verification

- Local frontend access through `http://localhost:5173` was verified.
- Public frontend access through VS Code Port Forwarding was verified.
- Backend connectivity through the local API was verified.
- Frontend API configuration was updated to select the local or tunnel backend URL based on the frontend hostname.
- Frontend linting completed successfully using `npm run lint`.
- The production frontend build completed successfully using `npm run build`.

---

## Limitations

- Historical market data is retrieved using the `yfinance` Python library; the application does not provide a continuously updating live-market feed.
- The current dataset covers approximately one year of daily records for the seven supported instruments.
- Historical data must be refreshed manually using the data fetcher module.
- Data availability depends on the external provider and the `yfinance` library.
- Gold and Silver Futures data represents international COMEX futures quoted in USD, while NIFTY 50 is measured in index points.
- Trend analysis uses a simplified comparison of historical starting and ending prices.
- VS Code Port Forwarding depends on the local development environment and is not a permanent production deployment.
- StockPulse is an educational project and does not provide financial or investment advice.

---

## Future Improvements

Potential future improvements include:

- Integrating a reliable live-market data source.
- Improving trend and volatility analysis with additional analytical methods.
- Expanding historical data coverage and supporting additional stocks, indices and commodities.
- Enhancing reports with more detailed visual summaries.
- Adding further educational resources and Learning Hub features.
- Exploring permanent cloud deployment for wider access.

---

## GitHub and Project Maintenance

The repository should contain the application source code, essential project files and sample datasets required for development and testing.

The following local or generated files should remain excluded from version control:

- Python virtual environments.
- Node.js dependencies such as `node_modules/`.
- Environment files containing local configuration or secrets.
- Python cache files and generated build files.
- Personal local JSON data and generated private reports.
- IDE-specific and operating-system files.
- Local screenshots that are not intended for publication.

The frontend source code and the required sample dataset should be included so that the complete application can be cloned and run.

---

## AI Assistance

AI tools were used during development for concept explanations, programming guidance, debugging assistance and documentation preparation.

The application was developed and tested through practical implementation, with the aim of understanding the Python concepts, technologies and functionality used in the project.
