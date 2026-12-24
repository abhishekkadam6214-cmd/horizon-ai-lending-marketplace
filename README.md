Horizon | AI Lending Marketplace
Can a small manufacturer afford a ₹45 lakh moulding machine loan? Horizon uses a year of Tally records to help the owner plan repayments and a credit officer evaluate the same application. The owner controls which financial details the lender can see.

This single-case prototype uses the fictional Shree Ganesh Polymers dataset from the Horizon Product Challenge. It runs locally without an API key.

Quick start · Demo walkthrough · Architecture · Financial analysis · Tests
Quick start
Use Python 3.11 or 3.12, Node.js 22 or 24 and npm. Open two terminals in the repository root, where requirements.txt and frontend/ are located. The first installation needs internet access.

Terminal 1 · Windows PowerShell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
Terminal 1 · macOS or Linux
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
Terminal 2 · All platforms
cd frontend
npm ci
npm run dev
Open Horizon. The health endpoint should return {"status":"ok","vouchers":761}. Explore the API in FastAPI Docs.

If the dashboard cannot load, check that the backend is running on port 8000. Vite forwards requests under /api to that port. If the backend fails during startup, check that the XML file is in the location shown below.
Demo walkthrough
Step	Action	Expected result
1	Open Owner → Overview	See sales, unpaid invoices, book cash and existing debt. Sunrise Agro Equipment ranks first for collection follow-up.
2	Change the loan rate or tenure	Monthly payment, remaining cash and estimated coverage update.
3	Ask Why did sales drop in June and July?	The answer compares both months with May and explains the limits of the evidence. Expand the source for the method and sample records.
4	Switch to Lender and ask Show individual invoices	The assistant denies access under the default permissions.
5	In Data sharing, request customer identities and individual invoices	Switch to Owner and grant both requests. Leave receivables enabled.
6	Switch back to Lender and open Overview	The invoice table is now visible. Revoke either permission as Owner, then return to Lender and repeat the question to confirm the restriction.
7	Review the credit decision	Record a draft assessment. The selection lasts only while the lender view is mounted.
The role switch simulates two people in one local session. Refresh after changes made in another tab. Restarting the API resets permissions and requests.
Architecture
Current implementation
The backend reads the XML snapshot at startup. Both dashboards and the assistant use the same Python calculations. A shared permission check determines which fields and source references a lender receives.
```mermaid
<img width="1880" height="2210" alt="image" src="https://github.com/user-attachments/assets/9cea7bf0-d92f-4d25-88ac-60fd8fba83bd" />

flowchart TD
    XML["Tally XML snapshot"] --> PARSE["ElementTree parser"]
    PARSE --> STORE["In-memory ledgers, vouchers and bill allocations"]
    STORE --> INDEX["Party, product and settlement indexes"]
    STORE --> FIN["Python financial tools using Decimal"]
    UI["React and Vite"] --> API["FastAPI"]
    API -->|Dashboard or calculator| POLICY["Role and consent checks"]
    API -->|Question| ROUTER["Local intent router"]
    ROUTER -. Unrecognised phrasing .-> MODEL["Optional Gemini classifier"]
    MODEL -->|Allowed intent only| POLICY
    ROUTER -->|Recognised intent| POLICY
    API -->|Owner grants or revokes| STATE["In-memory sharing settings"]
    STATE --> POLICY
    POLICY -->|Allowed| FIN
    POLICY -->|Denied| DENY["Restricted response"]
    FIN --> RESULT["Permitted metrics or answer with evidence"]
    RESULT --> UI
    DENY --> UI
```
Component	Responsibility
[React interface](frontend/src/main.jsx)	Switches roles and renders the overview, assistant and sharing views.
[API](backend/main.py)	Validates requests, selects permitted fields and handles access requests.
[XML parser](backend/xml_parser.py)	Reads ledger and stock masters, vouchers, inventory lines and bill allocations. Rejects duplicate voucher numbers and DTD/entity declarations.
[Relationship index](backend/knowledge_graph.py)	Links parties and products to vouchers, and invoice references to settlements.
[Financial engine](backend/financial_analysis.py)	Calculates sales, collection priorities, outstanding debt, cash flow and loan scenarios.
[Assistant](backend/ai_agent.py)	Routes supported questions to calculations and formats answers with sources.
[Permissions](backend/permissions.py)	Tracks sharing choices and pending lender requests in memory.
How an answer is produced
For Who owes me money?, the router selects the collections tool. The server checks receivables access, subtracts matched receipts from gross invoice amounts and ranks parties by the balance older than 60 days. Only permitted users receive customer names. The answer includes the reporting period and calculation method. Any displayed voucher IDs are illustrative samples of the source records.

The local router recognises common English questions and selected Hindi and Marathi keywords. Responses are in English. Unsupported questions prompt the user to rephrase. The assistant uses the default loan scenario. Use the calculator to explore custom terms.
Optional Gemini configuration
To classify questions the local router cannot recognise, copy .env.example to .env in the repository root. Set the following values locally.
ENABLE_GEMINI=true
GEMINI_API_KEY=your_private_key
GEMINI_MODEL=gemini-2.5-flash
Restart the backend with --env-file .env appended to the Uvicorn command. Keep the key on the server and exclude .env from Git. If the classifier fails or returns an unsupported label, the assistant falls back to its unsupported-question response.

Privacy: Enabling Gemini sends unmatched question text to the model provider. This can include information typed by the user. The integration sends no ledger attachments. Python calculates the financial values and formats the final response.
Sharing rules
Data	Default lender access	Additional requirement
Revenue and aggregate top-three share	Shared	Revenue permission
Cash, debt and affordability	Shared	Cash and debt permission
Receivables ageing and payables	Shared	Receivables permission
Customer names and balances	Private	Customer identities plus the relevant financial category
Individual sales invoices	Private	Receivables, customer identities and invoices together
Product sales breakdown	Private	Revenue and product sales permissions
A request never grants access by itself. Revocation affects future responses. Previously viewed information cannot be recalled.
Local demo only. The API trusts the client-supplied X-Demo-Role header. Anyone with access can select the owner role. Use the supplied fictional data and keep the server local.

Proposed production architecture
A deployed version would authenticate both users, scope queries to the borrower and lender, and persist grants, expiry dates and access logs in PostgreSQL. Each tool would check consent before retrieval and again before returning evidence. Revocation would invalidate cached results. The current prototype uses in-memory data and simulated identities.
Financial analysis
The [sample XML](data/shree_ganesh_polymers_tally.xml) contains 264 sales, 230 receipts, 96 purchases and 171 payments. The reporting period runs from 1 December 2025 through 30 November 2026. One lakh equals ₹1,00,000.
Metric	Result	Calculation
Revenue excluding GST	₹655.78 lakh	Sum of sales inventory lines
Receivables	₹105.77 lakh	Gross sales invoices less matched receipts
Supplier payables	₹35.12 lakh	Gross purchase invoices less matched payments
Closing book cash	₹67.39 lakh	Opening bank and cash balances plus net movements
Existing loan principal	₹14.80 lakh	₹28.00 lakh opening less ₹13.20 lakh repaid
Top three customers	47.92%	Combined net sales divided by annual net sales
Receivables aged over 60 days	₹12.36 lakh	Open invoice balances by age at 30 November 2026
Collection priority. Sunrise Agro Equipment owes ₹21.07 lakh, including ₹10.27 lakh on invoices older than 60 days. Due dates are absent, so the export cannot establish whether payment terms were breached.

Revenue trend. Sales fell from ₹53.28 lakh in May to ₹46.77 lakh in June. July sales of ₹47.51 lakh were 1.59% higher than June and still 10.82% below May. August reached ₹54.14 lakh. The vouchers establish the change in sales but leave its business cause unresolved.
Machine loan scenario
The example assumes ₹45 lakh at 12% annual interest over 60 months. These terms are illustrative.
Monthly interest r = 0.12 / 12
Monthly payment    = principal × r / (1 - (1 + r)^(-60))
                   = ₹1,00,100.01

Annual net cash after existing repayments       ₹42.41 lakh
Recorded principal and interest paid            ₹15.72 lakh
Estimated cash before debt payments              ₹58.13 lakh
Annual payments on the proposed loan             ₹12.01 lakh
Combined historical coverage                     2.10×
Coverage with 20% less cash before debt          1.68×
Average monthly cash after the proposed EMI      ₹2.53 lakh
Coverage divides historical cash before debt payments by existing and proposed annual payments. Four months had negative net cash movement. The ratio is a historical estimate. A lender would need verified bank statements, tax liabilities, loan schedules, invoice terms and projected cash flows to assess future repayment capacity.
API reference
All endpoints except health require X-Demo-Role: owner or X-Demo-Role: lender. POST requests use JSON.
Method	Endpoint	Role	Example request body
GET	/api/health	Public	None
GET	/api/dashboard	Both	None
POST	/api/ask	Both	"{""question"":""Who owes me money?""}"
POST	/api/loan	Both, with cash access	"{""amount"":4500000,""rate"":12,""years"":5}"
POST	/api/request	Lender	"{""category"":""customers""}"
POST	/api/consent	Owner	"{""shared"":{""customers"":true}}"
Tests
From the repository root, use the Python environment created during setup.
# Windows PowerShell
.\.venv\Scripts\python.exe -m unittest discover -v
# macOS or Linux with the virtual environment active
python -m unittest discover -v
Run the frontend build from frontend/ with npm run build.

The [financial tests](tests/test_finance.py) cover voucher counts, invoice reconciliation, ageing, cash, debt, EMI, rounding and relationship indexes. The [permission tests](tests/test_permissions.py) cover role checks, requests, grants, revocation and restricted assistant responses. The 19 automated tests exercise the local backend. Browser interactions and live Gemini classification require separate checks.
Repository layout
.
├── backend/          FastAPI routes, financial tools and assistant
├── data/             Fictional Tally XML export
├── frontend/
│   ├── src/          React dashboards and shared components
│   └── package.json  Development and build scripts
├── tests/            Financial and permission checks
├── .env.example      Optional model configuration
├── requirements.txt  Python dependencies
└── README.md
