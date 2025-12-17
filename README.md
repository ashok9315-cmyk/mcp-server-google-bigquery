# MCP Server for Google BigQuery

A Model Context Protocol (MCP) server that provides tools to query Google BigQuery databases. This server enables AI assistants to interact with your BigQuery dataset containing customer, people, organization, lead, and product data.
## Demo

![Demo](demo.gif)

## 🚀 Transport Modes

This server supports two transport modes to work with different MCP clients:

- **Stdio (Standard Input/Output)** - For Claude Desktop and VS Code
  - Direct process communication
  - Simpler setup, no server process needed
  - Recommended for most use cases
  
- **HTTP/SSE (Server-Sent Events)** - For web clients and remote connections
  - Network-based communication
  - Supports multiple simultaneous clients
  - Requires running server separately

## Features

- **Query Multiple Tables**: Access data from CUSTOMERS, PEOPLE, ORGANIZATIONS, LEADS, and PRODUCTS tables
- **Flexible Filtering**: Use WHERE clauses to filter data
- **Custom Queries**: Execute custom SQL queries on the dataset
- **Schema Information**: Get table schema and column details
- **Configurable Limits**: Control the number of rows returned

## Prerequisites

- Node.js (v18 or higher)
- Google Cloud Platform account with BigQuery enabled
- Service account credentials with BigQuery access
- npm or yarn package manager

## Installation

1. Clone or navigate to this directory:
```bash
cd mcp-server-google-bigquery
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
copy .env.example .env
```

4. Update the `.env` file with your Google Cloud credentials:
```env
GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account-key.json
GOOGLE_CLOUD_PROJECT=your-gcp-project-id
DATASET=CUSTOMERS

# HTTP Server Configuration (optional, for HTTP/SSE mode)
PORT=3000
HOST=localhost
```

5. Build the TypeScript code:
```bash
npm run build
```

## Configuration

### Environment Variables

- `GOOGLE_APPLICATION_CREDENTIALS`: Path to your Google Cloud service account JSON key file
- `GOOGLE_CLOUD_PROJECT`: Your Google Cloud project ID
- `DATASET`: The BigQuery dataset name containing your tables

### Service Account Permissions

Ensure your service account has the following permissions:
- `bigquery.jobs.create`
- `bigquery.tables.getData`
- `bigquery.tables.get`

## Usage

### Option 1: VS Code (Recommended)

VS Code uses stdio transport with a `.vscode/mcp.json` configuration file.

**Step 1:** Create `.vscode/mcp.json` in your workspace:
```json
{
  "servers": {
    "bigquery": {
      "command": "node",
      "args": ["build/index.js"],
      "env": {
        "GOOGLE_APPLICATION_CREDENTIALS": "C:\\Users\\YourName\\path\\to\\service-account-key.json",
        "GOOGLE_CLOUD_PROJECT": "your-gcp-project-id",
        "DATASET": "CUSTOMERS"
      }
    }
  },
  "inputs": []
}
```

**Step 2:** Build the project:
```bash
npm run build
```

**Step 3:** Reload VS Code window (`Ctrl+Shift+P` → "Developer: Reload Window")

**Step 4:** Open GitHub Copilot Chat and ask: "What MCP servers are available?"

### Option 2: Claude Desktop

Add this configuration to your Claude Desktop config file:

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`  
**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`  
**Linux**: `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "bigquery": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server-google-bigquery/build/index.js"],
      "env": {
        "GOOGLE_APPLICATION_CREDENTIALS": "/path/to/your/service-account-key.json",
        "GOOGLE_CLOUD_PROJECT": "your-gcp-project-id",
        "DATASET": "CUSTOMERS"
      }
    }
  }
}
```

**Note:** Use absolute paths and double backslashes on Windows.

### Option 3: HTTP/SSE Mode (Web Clients)

For web-based clients or remote connections:

**Step 1:** Start the HTTP server:
```bash
npm run start:http
```

**Step 2:** Server will be available at `http://localhost:3000/sse`

**Health Check:**
```bash
curl http://localhost:3000/health
```

**Response:**
```json
{
  "status": "ok",
  "name": "mcp-server-google-bigquery",
  "version": "1.0.0"
}
```

## Available Tools

All 7 tools are available in both stdio and HTTP/SSE modes:

### 1. `query_customers`
Query the CUSTOMERS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause for filtering
- `columns` (string, optional): Comma-separated column names (default: *)

**Examples:**
```
"Get 10 customers from USA"
"Query customers where City = 'New York' limit 20"
"Show me all customers with columns: First_Name, Last_Name, Email"
```

### 2. `query_people`
Query the PEOPLE table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Examples:**
```
"Find all people with job title containing 'Manager'"
"Get people where Sex = 'Female' and Job_Title LIKE '%Engineer%'"
"Show first 50 people"
```

### 3. `query_organizations`
Query the ORGANIZATIONS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Examples:**
```
"Get organizations in the Technology industry"
"Find organizations where Country = 'USA' and Number_of_employees > 100"
"List all organizations founded after 2010"
```

### 4. `query_leads`
Query the LEADS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Examples:**
```
"Find qualified leads from the website source"
"Get leads where Deal_Stage = 'Proposal' limit 25"
"Show all leads assigned to John Smith"
```

### 5. `query_products`
Query the PRODUCTS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Examples:**
```
"Get products in Electronics category under $1000"
"Find products where Brand = 'Sony' and Availability = 'In Stock'"
"Show me all products with Price > 500"
```

### 6. `execute_custom_query`
Execute a custom SQL query on the dataset for complex analytics.

**Parameters:**
- `query` (string, required): The complete SQL query to execute

**Examples:**
```sql
-- Count customers by country
SELECT Country, COUNT(*) as total 
FROM `your-gcp-project-id.CUSTOMERS.CUSTOMERS` 
GROUP BY Country 
ORDER BY total DESC 
LIMIT 10
```

```sql
-- Analyze lead conversion by source
SELECT Source, Deal_Stage, COUNT(*) as count 
FROM `your-gcp-project-id.CUSTOMERS.LEADS` 
GROUP BY Source, Deal_Stage
ORDER BY count DESC
```

```sql
-- Product revenue analysis
SELECT Category, 
       COUNT(*) as product_count, 
       AVG(Price) as avg_price,
       SUM(Stock) as total_stock
FROM `your-gcp-project-id.CUSTOMERS.PRODUCTS` 
GROUP BY Category
```

### 7. `get_table_schema`
Get schema information and column details for any table.

**Parameters:**
- `tableName` (string, required): One of: CUSTOMERS, PEOPLE, ORGANIZATIONS, LEADS, PRODUCTS

**Examples:**
```
"Show me the schema for CUSTOMERS table"
"What columns are in the LEADS table?"
"Get table schema for PRODUCTS"
```

## Table Schemas

### CUSTOMERS
- Index
- Customer_Id
- First_Name
- Last_Name
- Company
- City
- Country
- Phone_1
- Phone_2
- Email
- Subscription_Date
- Website

### PEOPLE
- Index
- User_Id
- First_Name
- Last_Name
- Sex
- Email
- Phone
- Date_of_birth
- Job_Title

### ORGANIZATIONS
- Index
- Organization_Id
- Name
- Website
- Country
- Description
- Founded
- Industry
- Number_of_employees

### LEADS
- Index
- Account_Id
- Lead_Owner
- First_Name
- Last_Name
- Company
- Phone_1
- Phone_2
- Email_1
- Email_2
- Website
- Source
- Deal_Stage
- Notes

### PRODUCTS
- Index
- Name
- Description
- Brand
- Category
- Price
- Currency
- Stock
- EAN
- Color
- Size
- Availability
- Internal_ID

## Example Queries

### Natural Language Queries (in Chat)

Once the MCP server is connected, you can ask questions naturally:

**Customer Analysis:**
- "How many customers do we have in the USA?"
- "Show me the top 10 customers by subscription date"
- "Find all customers from New York with Gmail addresses"

**People & HR Queries:**
- "List all managers in the database"
- "How many people were born after 1990?"
- "Show me all software engineers"

**Organization Insights:**
- "Which industries have the most organizations?"
- "Find tech companies with more than 500 employees"
- "List all organizations founded in the last 5 years"

**Lead Management:**
- "Show me all qualified leads from the website"
- "How many leads are in each deal stage?"
- "Find leads assigned to specific sales reps"

**Product Queries:**
- "What's the average price of products in each category?"
- "Show me out-of-stock products"
- "List all Sony products under $500"

### Direct SQL Queries

**Analytics - Customer Distribution:**
```sql
SELECT Country, COUNT(*) as customer_count
FROM `your-gcp-project-id.CUSTOMERS.CUSTOMERS`
GROUP BY Country
ORDER BY customer_count DESC
LIMIT 10
```

**Analytics - Lead Conversion Funnel:**
```sql
SELECT Deal_Stage, COUNT(*) as count,
       ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 2) as percentage
FROM `your-gcp-project-id.CUSTOMERS.LEADS`
GROUP BY Deal_Stage
ORDER BY count DESC
```

**Analytics - Product Inventory Value:**
```sql
SELECT Category, 
       SUM(Stock * Price) as inventory_value,
       COUNT(*) as product_count
FROM `your-gcp-project-id.CUSTOMERS.PRODUCTS`
GROUP BY Category
ORDER BY inventory_value DESC
```

**Analytics - Organization Size Distribution:**
```sql
SELECT 
  CASE 
    WHEN Number_of_employees < 50 THEN 'Small (1-49)'
    WHEN Number_of_employees < 250 THEN 'Medium (50-249)'
    ELSE 'Large (250+)'
  END as company_size,
  COUNT(*) as count
FROM `your-gcp-project-id.CUSTOMERS.ORGANIZATIONS`
GROUP BY company_size
```

## Development

### Project Structure
```
mcp-server-google-bigquery/
├── src/
│   ├── index.ts          # Stdio transport (Claude Desktop)
│   └── index-http.ts     # HTTP/SSE transport (VS Code/Visual Studio)
├── build/                # Compiled JavaScript output
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
├── .env.example          # Environment variable template
├── .env                  # Your environment variables
└── README.md            # This file
```

### Building
```bash
npm run build
```

### Development Mode (with auto-rebuild)
```bash
npm run dev
```

## Troubleshooting

### VS Code Issues

**Server not appearing in Copilot Chat:**
1. Ensure `.vscode/mcp.json` exists in your workspace root
2. Run `npm run build` to compile TypeScript
3. Reload VS Code window (`Ctrl+Shift+P` → "Developer: Reload Window")
4. Check the Output panel (`View` → `Output`) and select "MCP" from the dropdown
5. Verify paths in mcp.json are correct (use absolute paths on Windows with double backslashes)

**"Waiting for server to respond to initialize request":**
- The build folder might be missing - run `npm run build`
- Check that Node.js is in your system PATH
- Verify environment variables in mcp.json are correct
- Look for errors in VS Code's Output panel (MCP section)

**Environment variables not loading:**
- Environment variables must be in the `env` object in `.vscode/mcp.json`
- Don't rely on the `.env` file for VS Code - it won't be loaded automatically
- Use absolute paths with proper escaping (Windows: `C:\\Users\\...`)

### Claude Desktop Issues

**Server not connecting:**
1. Verify the config file path is correct for your OS
2. Use absolute paths in the configuration
3. Windows users: Use double backslashes in paths: `C:\\Users\\...`
4. Restart Claude Desktop after configuration changes
5. Check Claude Desktop logs for error messages

### Authentication Errors

**"Could not load credentials":**
- Verify that `GOOGLE_APPLICATION_CREDENTIALS` points to a valid JSON key file
- Ensure the file path is absolute, not relative
- Check that the service account key file hasn't been deleted or moved
- Windows: Use double backslashes or forward slashes in paths

**"Permission denied" errors:**
- Ensure the service account has BigQuery permissions:
  - `bigquery.jobs.create`
  - `bigquery.tables.getData`
  - `bigquery.tables.get`
- Check that the project ID matches your GCP project
- Verify billing is enabled for your GCP project

### Query Errors

**"Table not found":**
- Verify table names are correct: CUSTOMERS, PEOPLE, ORGANIZATIONS, LEADS, PRODUCTS
- Check that tables exist in your BigQuery dataset
- Ensure the dataset name in environment variables matches your BigQuery dataset

**"Invalid syntax" errors:**
- Column names with spaces should use underscores: `First_Name` not `First Name`
- Use proper SQL syntax in WHERE clauses
- String values must be in single quotes: `Country = 'USA'`
- For LIKE queries, use wildcards: `Job_Title LIKE '%Manager%'`

### Connection Issues

**BigQuery API errors:**
- Confirm that BigQuery API is enabled in your GCP project
- Check network connectivity to Google Cloud services
- Verify billing is enabled for your GCP project
- Check for service outages at [Google Cloud Status](https://status.cloud.google.com/)

**HTTP Mode Issues:**
- Ensure port 3000 is not in use: `netstat -ano | findstr :3000` (Windows)
- Check firewall settings allow localhost connections
- The HTTP server must be running: `npm run start:http`
- Verify the server is responding: `curl http://localhost:3000/health`

### Debugging Tips

**Enable verbose logging:**
1. Check VS Code Output panel (`View` → `Output` → Select "MCP")
2. For HTTP mode, check console output where server is running
3. Look for error messages in the terminal

**Test BigQuery connection independently:**
```bash
# Test with gcloud CLI
gcloud auth application-default login
gcloud bigquery query --use_legacy_sql=false "SELECT 1"
```

**Verify your setup:**
```bash
# Check Node version (should be 18+)
node --version

# Check if build exists
ls build/index.js

# Test environment variables
echo %GOOGLE_CLOUD_PROJECT%  # Windows
echo $GOOGLE_CLOUD_PROJECT   # Linux/Mac
```

## Transport Modes

### Stdio Transport (Recommended)
- **Used by:** Claude Desktop, VS Code
- **How it works:** Spawns server as a child process
- **Pros:** 
  - Simple configuration
  - No separate server process needed
  - Automatic lifecycle management
  - Direct, secure communication
- **Cons:** 
  - One client per server instance
  - Local only
- **Start with:** Automatic (spawned by client)
- **Configuration:** `.vscode/mcp.json` or Claude config

### HTTP/SSE Transport
- **Used by:** Web clients, remote connections, custom integrations
- **How it works:** Server runs as standalone HTTP service
- **Pros:** 
  - Multiple simultaneous clients
  - Works across network
  - Can be deployed remotely
  - RESTful health check endpoint
- **Cons:** 
  - Requires manual server management
  - Additional network layer
  - Need to handle CORS for web clients
- **Start with:** `npm run start:http`
- **Endpoint:** `http://localhost:3000/sse`

## NPM Scripts

```bash
# Build TypeScript to JavaScript
npm run build

# Run in stdio mode (for testing manually)
npm start

# Run in HTTP/SSE mode
npm run start:http

# Development mode with auto-rebuild
npm run dev
```

## Security Notes

### Critical Security Practices

**DO NOT commit sensitive files:**
```bash
# Already in .gitignore:
.env                    # Contains your credentials
.vscode/mcp.json       # May contain credentials
```

**Credential Management:**
- Never commit your `.env` file or service account JSON to version control
- Never hardcode credentials in source code
- Keep your `GOOGLE_APPLICATION_CREDENTIALS` file in a secure location
- Use service accounts with minimal required permissions
- Rotate credentials regularly (every 90 days recommended)
- Consider using Google Cloud Secret Manager for production

**Service Account Permissions (Principle of Least Privilege):**
```
Minimum required roles:
- roles/bigquery.dataViewer (to read table data)
- roles/bigquery.jobUser (to run queries)

OR these specific permissions:
- bigquery.jobs.create
- bigquery.tables.getData
- bigquery.tables.get
```

**Network Security (HTTP Mode):**
- Default configuration binds to `localhost` only
- For production, use HTTPS with valid certificates
- Implement authentication/authorization for HTTP endpoints
- Use environment-specific `.env` files
- Consider using a reverse proxy (nginx, Apache) for production

**Code Security:**
- Review WHERE clauses to prevent SQL injection
- Sanitize user inputs in custom queries
- Limit query result sizes to prevent data exfiltration
- Monitor BigQuery audit logs for suspicious activity
- Set up alerts for unusual query patterns

**Production Checklist:**
- [ ] Service account uses minimal permissions
- [ ] Credentials are in Secret Manager or similar
- [ ] HTTPS is enabled for HTTP mode
- [ ] Authentication is required for API access
- [ ] Rate limiting is configured
- [ ] Audit logging is enabled
- [ ] Sensitive data is properly masked/encrypted
- [ ] Regular security audits are scheduled

## Support

### Resources
- [Model Context Protocol Documentation](https://modelcontextprotocol.io)
- [Google BigQuery Documentation](https://cloud.google.com/bigquery/docs)
- [BigQuery Node.js Client Documentation](https://googleapis.dev/nodejs/bigquery/latest/)
- [MCP Specification](https://spec.modelcontextprotocol.io/)

### Common Use Cases

**Business Intelligence:**
- Customer segmentation analysis
- Sales pipeline reporting
- Product inventory management
- Lead conversion tracking

**Data Exploration:**
- Quick data quality checks
- Ad-hoc analysis through natural language
- Schema discovery
- Sample data inspection

**Reporting Automation:**
- Generate reports through chat interface
- Export data for external tools
- Monitor KPIs in real-time
- Automate routine data queries

### Performance Tips

**Query Optimization:**
- Use column selection instead of `SELECT *` when possible
- Add appropriate WHERE clauses to filter data early
- Use LIMIT to restrict result set size
- Consider partitioning strategies for large tables

**Cost Management:**
- BigQuery charges for data scanned
- Use column selection to reduce scan size
- Cache frequently used queries
- Monitor query costs in GCP Console
- Set up billing alerts

### Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for:
- Bug fixes
- New features
- Documentation improvements
- Performance optimizations
- Additional table support
- Enhanced error handling

## Changelog

### Version 1.0.0 (Initial Release)
- ✅ Stdio transport support (Claude Desktop, VS Code)
- ✅ HTTP/SSE transport support (web clients)
- ✅ 7 BigQuery query tools
- ✅ Support for 5 tables (CUSTOMERS, PEOPLE, ORGANIZATIONS, LEADS, PRODUCTS)
- ✅ Custom SQL query execution
- ✅ Table schema inspection
- ✅ Environment-based configuration
- ✅ TypeScript implementation
- ✅ Comprehensive error handling

## License

MIT License - see LICENSE file for details

---

**Note:** This is an unofficial tool and is not affiliated with or endorsed by Google Cloud or Anthropic.
