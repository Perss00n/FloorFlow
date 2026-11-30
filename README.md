# FloorFlow 2.0

A lightweight flooring order management demo with an AI assistant that answers
questions about customers, orders and sales using PostgreSQL data.

## Technology Stack

- HTML, CSS and vanilla JavaScript
- Node.js 24 LTS
- Express
- PostgreSQL 18
- Azure OpenAI via Microsoft Foundry
- Docker Compose for local database development

## Features

- Customer directory and details with email addresses, phone numbers and order history.
- Public order numbers and status badges for Pending, Completed and Cancelled orders.
- Order details with article names and numbers, units such as m², pcs and hours,
  decimal quantities, unit prices, line totals and order totals.
- Restored FloorFlow design across the three pages, with responsive layouts, shared
  navigation and the original favicon.
- AI answers based on database results, with expandable generated SQL.

PostgreSQL calculates each line total as quantity × unit price and sums the
line totals to get the order total. The browser formats the amounts for display
in SEK excluding VAT.

## Project Structure

```text
FloorFlow2.0/
├── .github/workflows/deploy.yml
├── public/
│   ├── index.html
│   ├── index.js
│   ├── customer.html
│   ├── customer.js
│   ├── order.html
│   ├── order.js
│   ├── assistant.js
│   ├── styles.css
│   └── favicon.svg
├── server.js
├── schema.sql
├── seed.sql
├── permissions.sql
├── compose.yaml
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Local Development

### Prerequisites

- Node.js 24 LTS
- Docker with Docker Compose
- An Azure OpenAI model deployment

### Install Dependencies

```sh
npm ci
```

### Start PostgreSQL

```sh
docker compose up -d
```

### Initialize the Database

Once PostgreSQL is ready, run these commands in PowerShell from the project
directory. The UTF-8 settings preserve characters such as `m²` when PowerShell
pipes the SQL into Docker.

```powershell
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)

Get-Content -Raw -Encoding UTF8 -LiteralPath schema.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U floorflow -d floorflow
Get-Content -Raw -Encoding UTF8 -LiteralPath seed.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U floorflow -d floorflow
Get-Content -Raw -Encoding UTF8 -LiteralPath permissions.sql | docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U floorflow -d floorflow
```

Run the scripts once, in this order, on a fresh PostgreSQL instance. They
create tables and roles and insert the initial data, so repeated imports can
fail or duplicate data.

The fictional seed contains 5 customers, 10 articles, 10 orders and 37 order
items. The orders include 6 Completed, 3 Pending and 1 Cancelled.

### Environment Variables

Create a `.env` file in the project root. Replace the local password
placeholders with the role passwords from `permissions.sql` and supply your
own Azure and demo credentials.

```dotenv
DATABASE_URL=postgresql://floorflow_app:LOCAL_APP_PASSWORD@127.0.0.1:5433/floorflow
AI_DATABASE_URL=postgresql://floorflow_ai:LOCAL_AI_PASSWORD@127.0.0.1:5433/floorflow

AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_API_KEY=your-api-key
AZURE_OPENAI_DEPLOYMENT=your-deployment-name

DEMO_USERNAME=floorflow
DEMO_PASSWORD=your-strong-password

PORT=3000
```

Use the local database credentials only for development. Use separate
credentials for deployed environments and keep `.env` out of version control.
`PORT` is optional and defaults to `3000`.

### Start the Application

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and enter the configured demo
credentials.

## Azure Deployment

FloorFlow 2.0 runs at [app-floorflow-demo-6e9587.azurewebsites.net](https://app-floorflow-demo-6e9587.azurewebsites.net).
The deployment reused the existing Azure infrastructure and required no new
resources or paid App Service tier.

| Component | Verified configuration |
|---|---|
| Region and resource group | Sweden Central, `rg-floorflow-demo` |
| App Service and plan | `app-floorflow-demo-6e9587` on `asp-floorflow-demo`, Free F1, Linux |
| Node.js runtime and startup | Node.js 24 LTS (24.22.3 verified), `npm start` |
| PostgreSQL | `pg-floorflow-demo-6e9587`, PostgreSQL 18.6, database `floorflow_v2` |
| Azure OpenAI | `oai-floorflow-demo-6e9587`, GPT-5-mini, deployment `floorflow-sql` |

### Database Configuration

The Azure database was initialized manually with `schema.sql` and `seed.sql`.
The Azure roles and grants were configured manually. The local
`permissions.sql` targets a different database and different roles.

| Role | Purpose |
|---|---|
| `floorflow_admin` | Administration only |
| `floorflow_v2_app` | Application database access |
| `floorflow_v2_ai` | Execution of AI-generated SQL |

Both runtime roles have `CONNECT` on `floorflow_v2`, `USAGE` on the application
schema, and `SELECT` on `customers`, `articles`, `orders` and `order_items`.
Permission checks confirmed that neither role could insert, update, delete or
truncate data, create application database objects, or create temporary tables.
Those checks covered application database isolation. PostgreSQL system
databases and catalogs have their own access rules.

Both Node.js database connections reached `floorflow_v2` using their respective
connection strings and negotiated TLS 1.3. The AI connection reported `5s` as
its statement timeout. This role setting is a configurable default, so its
value can change.

### App Service Settings

| Required setting | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string for `floorflow_v2_app` |
| `AI_DATABASE_URL` | PostgreSQL connection string for `floorflow_v2_ai` |
| `AZURE_OPENAI_ENDPOINT` | Azure OpenAI resource base URL |
| `AZURE_OPENAI_API_KEY` | Azure OpenAI API key |
| `AZURE_OPENAI_DEPLOYMENT` | `floorflow-sql` |
| `DEMO_USERNAME` | Shared demo username |
| `DEMO_PASSWORD` | Shared demo password |

Additional settings are `NODE_ENV=production`, `ENABLE_ORYX_BUILD=true` and
`SCM_DO_BUILD_DURING_DEPLOYMENT=true`. Azure supplies the application port.

Both database connection strings use `sslmode=verify-full`. URL-encode reserved
URI characters in database passwords. Set `AZURE_OPENAI_ENDPOINT` to the
resource base URL. Omit `/openai/v1/` and any trailing slash because the
application appends `/openai/v1/chat/completions`.

Oryx installs the npm dependencies in Azure for both deployment paths.
[App Service Node.js build automation](https://learn.microsoft.com/en-us/azure/app-service/configure-language-nodejs#customize-build-automation)

### GitHub Actions Deployment

[Deploy FloorFlow to Azure](.github/workflows/deploy.yml) runs on pushes to
`main` and can be started manually from the Actions tab using `workflow_dispatch`.
The deployment job runs only for `main`. The `floorflow-deployment` concurrency
group prevents overlapping workflow runs and lets an active run finish.

On `ubuntu-latest` with Node.js 24, the job runs `npm ci`, checks `server.js`
and `public/*.js` with `node --check`, and audits production dependencies
with `npm audit --omit=dev --audit-level=high`. It packages the same files as
the manual deployment with `git archive`, lists the ZIP contents, signs in to
Azure using OIDC with `azure/login@v3`, and deploys the ZIP with `az webapp deploy`.

The workflow reuses the user-assigned managed identity
`id-floorflow-github-deploy` with the Website Contributor role scoped to the
App Service. Its `github-v2-main` federated credential is restricted to the
FloorFlow2.0 repository and its `main` branch. The previous FloorFlow 1.0
federated credential was removed.

The required GitHub repository secrets are `AZURE_CLIENT_ID`,
`AZURE_TENANT_ID`, and `AZURE_SUBSCRIPTION_ID`. Production application
credentials stay exclusively in Azure App Service settings.

Syntax checks and dependency auditing provide limited coverage. Continue
to verify application behavior manually after deployment. Automatic rollback,
database migrations and seeding are outside the workflow.

### Manual Azure CLI Deployment

Use this fallback when needed. From the committed project root, create the
deployment archive in PowerShell.

```powershell
git archive --format=zip --output="$env:USERPROFILE\Desktop\FloorFlow2.0-deploy.zip" HEAD public server.js schema.sql package.json package-lock.json
```

Inspect the archive and confirm the application files are at its root.

```powershell
tar.exe -tf "$env:USERPROFILE\Desktop\FloorFlow2.0-deploy.zip"
```

Deploy with Azure CLI.

```powershell
az webapp deploy `
    --resource-group rg-floorflow-demo `
    --name app-floorflow-demo-6e9587 `
    --src-path "$env:USERPROFILE\Desktop\FloorFlow2.0-deploy.zip" `
    --type zip `
    --clean true `
    --restart true
```

### Troubleshooting

Windows PowerShell `Compress-Archive` produced ZIP entries with incompatible
directory separators and deployment failed with rsync errors. `git archive`
produced a working ZIP. The `--clean true` deployment left some FloorFlow 1.0
files on the server. Those files were inspected and removed manually.

Azure CLI continued reporting that the site was starting after deployment logs
and instance diagnostics confirmed a successful startup. Check deployment and
runtime logs before retrying a deployment.

```powershell
az webapp log deployment show --resource-group rg-floorflow-demo --name app-floorflow-demo-6e9587
az webapp list-instances --resource-group rg-floorflow-demo --name app-floorflow-demo-6e9587 --output table
az webapp log tail --resource-group rg-floorflow-demo --name app-floorflow-demo-6e9587
```

If log streaming is unavailable on Linux, check **Log stream** in the Azure
portal or use Kudu's diagnostic dump.
[App Service diagnostic logs](https://learn.microsoft.com/en-us/azure/app-service/troubleshoot-diagnostic-logs)

### Azure Security and Limitations

- App Service enforces HTTPS. HTTP redirects to HTTPS, and Express requires
  HTTP Basic Authentication for static files and API endpoints. Express serves
  static content from `public/`, which excludes backend files.
- PostgreSQL and Azure OpenAI use public endpoints with IP-based firewall
  rules. Final verification found all 13 App Service outbound IPv4 addresses
  covered by both services' rules. Azure OpenAI uses a default-deny network
  ACL. PostgreSQL's option to allow access from all Azure services is off.
- App Service outbound IPs may be shared with other apps and can change.
  [App Service IP addresses](https://learn.microsoft.com/en-us/azure/app-service/overview-inbound-outbound-ips)
- The SCM/Kudu endpoint is publicly reachable at the network level and requires
  Azure authentication. SCM IP restrictions and disabling publishing
  credentials were deferred.
- Basic Authentication uses shared demo credentials without individual user
  management. Free F1 has limited resources and no Always On support. FloorFlow
  is a restricted demo with fictional data and is unsuitable for multi-tenant
  production use.

### Verification and Decommissioning

- Azure contained 5 customers, 10 articles, 10 orders and 37 order items. The
  six completed orders totaled 259,862.00 SEK excluding VAT.
- UTF-8 rendering, including `m²`, passed. Authentication, customer and order
  navigation, AI answers and generated SQL display all worked.
- HTTP-to-HTTPS redirection and unauthorized API checks passed. Requests for
  sensitive files returned HTTP 404 after authentication.
- FloorFlow 1.0 was decommissioned in Azure. Legacy application files and
  environment variables, the old `floorflow` database, and the old
  `floorflow_app` and `floorflow_ai` roles were removed. Regression checks passed
  after cleanup. The original FloorFlow 1.0 repository remains preserved
  separately.

The Azure environment is temporary and should be removed when it is no longer
needed. The resource group's `cleanupBy` tag is informational and does not
automatically delete resources.

## API Endpoints

All endpoints require HTTP Basic Authentication. IDs are numbers, order dates
are date-only strings in `YYYY-MM-DD` format, and quantities and monetary values
are decimal strings. PostgreSQL results such as `order_total` and `line_total`
can have four decimal places.

| Method | Endpoint | Successful response |
|---|---|---|
| GET | `/api/customers` | Array of customers with `id`, `name`, `email` and `phone`, sorted by name |
| GET | `/api/customers/:id` | One customer with the same fields |
| GET | `/api/customers/:id/orders` | Array of orders with `id`, `order_number`, `order_date`, `status` and `order_total`, newest first |
| GET | `/api/orders/:id` | One order with customer contact details and an `items` array |
| POST | `/api/assistant/chat` | Object with the natural-language `answer` and generated `sql` |

The seed response for `GET /api/orders/9` is shown below with the first of its
four line items.

```json
{
    "id": 9,
    "customer_id": 2,
    "order_number": "FF-2026-009",
    "order_date": "2026-04-01",
    "status": "Pending",
    "customer_name": "Emma Carter",
    "email": "emma.carter@example.com",
    "phone": "+46 70 000 00 02",
    "order_total": "31908.0000",
    "items": [
        {
            "article_name": "Engineered oak flooring, 14 mm",
            "article_number": "OAK-ENG-14",
            "unit": "m²",
            "quantity": "32.50",
            "unit_price": "590.00",
            "line_total": "19175.0000"
        }
    ]
}
```

### AI Request Example

Send JSON to `POST /api/assistant/chat`.

```json
{
    "question": "How much have we sold in total?"
}
```

### AI Response Example

The six completed seed orders total 259,862.00 SEK excluding VAT. A generated
answer and query for that result could look like this.

```json
{
    "answer": "Completed orders total 259,862.00 SEK excluding VAT.",
    "sql": "SELECT SUM(oi.quantity * oi.unit_price) AS total_sales FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'Completed';"
}
```

## AI Workflow

1. The server sends the question and the contents of `schema.sql` to the model.
   The system prompt asks for one PostgreSQL `SELECT` query from the English
   question and defines sales as completed orders unless the question specifies
   otherwise.
2. The server checks the generated SQL and executes it with the restricted AI
   database user.
3. A second model call receives the original question and the query rows as JSON.
   The system prompt directs the model to answer using only the provided database
   result, avoid inventing information, use natural language and express
   monetary amounts in SEK excluding VAT.
4. The server returns the answer and generated SQL. The browser keeps the
   questions and replies on the page, and the server processes each question
   independently without sending conversation history.

## Security

- HTTP Basic Authentication protects pages and API endpoints using one shared
  username and password. Use HTTPS in deployed environments.
- The app and AI connect as separate database users with `SELECT` access to the
  four application tables. The regular API uses parameters for user-supplied IDs.
- The AI SQL check requires the trimmed query to start with the `SELECT`
  keyword, ignoring case. The query runs in a read-only transaction using
  PostgreSQL's extended query protocol, which allows one statement per
  execution. The AI role has a five-second statement timeout.
- The app rejects AI results exceeding 100 rows or 50,000 bytes of UTF-8 JSON
  after PostgreSQL executes the query and returns the rows.
- The JSON request body limit is 10 KB. An assistant question must contain
  non-whitespace text and be at most 1,000 characters. Each model call has a
  30-second timeout.
- A server process accepts one assistant request at a time and at most five
  requests per rolling minute. Requests rejected by either limit receive HTTP
  429. An admitted request counts toward the limit even if it later fails.
- At startup the server checks that its required database, Azure and demo
  authentication environment variables are nonblank. Centralized error
  handling returns JSON and uses a generic message for unexpected errors.

## Scope and Limitations

FloorFlow is a restricted demonstration with fictional data. It is unsuitable
for unrestricted public access.

The SQL check is lightweight and does not parse SQL. The AI role can still
access PostgreSQL system metadata and certain functions. Result limits apply
after execution and cannot prevent all resource-intensive queries.

AI-generated SQL and answers can be incorrect. Inspect the generated SQL when
accuracy matters. Rate limits are stored in memory per server process, apply
to all users on that process and reset on restart.
