# MCP Server for Google BigQuery

A Model Context Protocol (MCP) server that provides tools to query Google BigQuery databases. This server enables AI assistants to interact with your BigQuery dataset containing customer, people, organization, lead, and product data.

**Supports both transport modes:**
- **Stdio** - For Claude Desktop
- **HTTP/SSE** - For VS Code, Visual Studio, and web clients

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

### Running the Server

**Stdio Mode (for Claude Desktop):**
```bash
npm start
```

**HTTP/SSE Mode (for VS Code/Visual Studio):**
```bash
npm run start:http
```

Or for development with auto-rebuild:
```bash
npm run dev
```

### Using with Claude Desktop (Stdio Mode)

Add this configuration to your Claude Desktop config file:

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "bigquery": {
      "command": "node",
      "args": ["/path/to/mcp-server-google-bigquery/build/index.js"],
      "env": {
        "GOOGLE_APPLICATION_CREDENTIALS": "/path/to/your/service-account-key.json",
        "GOOGLE_CLOUD_PROJECT": "your-gcp-project-id",
        "DATASET": "CUSTOMERS"
      }
    }
  }
}
```

### Using with VS Code (HTTP/SSE Mode)

1. Start the HTTP server:
```bash
npm run start:http
```

2. Configure in VS Code settings (`Ctrl+Shift+P` → "Preferences: Open User Settings (JSON)"):

```json
{
  "github.copilot.chat.mcp.servers": {
    "bigquery": {
      "url": "http://localhost:3000/sse"
    }
  }
}
```

3. Reload VS Code (`Ctrl+Shift+P` → "Developer: Reload Window")

### Using with Visual Studio (HTTP/SSE Mode)

1. Start the HTTP server:
```bash
npm run start:http
```

2. In Visual Studio, configure GitHub Copilot settings to use the MCP server at:
```
http://localhost:3000/sse
```

3. The server will be available in GitHub Copilot Chat in Visual Studio

### Testing the HTTP Server

Check if the server is running:
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "name": "mcp-server-google-bigquery",
  "version": "1.0.0"
}
```

## Available Tools

### 1. query_customers
Query the CUSTOMERS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Example:**
```
Query customers from USA with limit 10
```

### 2. query_people
Query the PEOPLE table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Example:**
```
Find all people with job title containing 'Manager'
```

### 3. query_organizations
Query the ORGANIZATIONS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Example:**
```
Get organizations in the Technology industry
```

### 4. query_leads
Query the LEADS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Example:**
```
Find qualified leads from the website source
```

### 5. query_products
Query the PRODUCTS table with optional filters.

**Parameters:**
- `limit` (number, optional): Maximum rows to return (default: 100)
- `whereClause` (string, optional): SQL WHERE clause
- `columns` (string, optional): Comma-separated column names (default: *)

**Example:**
```
Get products in Electronics category under $1000
```

### 6. execute_custom_query
Execute a custom SQL query on the dataset.

**Parameters:**
- `query` (string, required): The SQL query to execute

**Example:**
```sql
SELECT COUNT(*) as total_customers, Country 
FROM `your-gcp-project-id.CUSTOMERS.CUSTOMERS` 
GROUP BY Country 
ORDER BY total_customers DESC 
LIMIT 10
```

### 7. get_table_schema
Get schema information for a specific table.

**Parameters:**
- `tableName` (string, required): Table name (CUSTOMERS, PEOPLE, ORGANIZATIONS, LEADS, or PRODUCTS)

**Example:**
```
Get schema for CUSTOMERS table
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

### Query Customers from a Specific Country
```
Use the query_customers tool with whereClause: "Country = 'USA'" and limit: 50
```

### Find Products by Category
```
Use the query_products tool with whereClause: "Category = 'Electronics'" and limit: 20
```

### Get Organizations Founded After 2000
```
Use the query_organizations tool with whereClause: "Founded > 2000"
```

### Custom Analytics Query
```
Use execute_custom_query with:
SELECT Deal_Stage, COUNT(*) as count 
FROM `your-gcp-project-id.CUSTOMERS.LEADS` 
GROUP BY Deal_Stage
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

### Authentication Errors
- Verify that `GOOGLE_APPLICATION_CREDENTIALS` points to a valid JSON key file
- Ensure the service account has BigQuery permissions
- Check that the project ID matches your GCP project

### Query Errors
- Verify table names are correct and exist in your dataset
- Check that WHERE clauses use valid SQL syntax
- Ensure column names match the table schema (use underscores, not spaces)

### Connection Issues
- Confirm that BigQuery API is enabled in your GCP project
- Check network connectivity to Google Cloud services
- Verify billing is enabled for your GCP project
- **For HTTP mode**: Ensure port 3000 is not in use by another application
- **For HTTP mode**: Check firewall settings allow localhost connections

## Transport Modes

### Stdio Transport
- Used by: Claude Desktop
- Pros: Simple, direct communication
- Cons: Only works with stdio-based clients
- Start with: `npm start`

### HTTP/SSE Transport
- Used by: VS Code, Visual Studio, web clients
- Pros: Works across network, multiple clients
- Cons: Requires server to be running separately
- Start with: `npm run start:http`
- Endpoint: `http://localhost:3000/sse`

## Security Notes

- Never commit your `.env` file or service account credentials to version control
- Keep your `GOOGLE_APPLICATION_CREDENTIALS` file secure
- Use service accounts with minimal required permissions
- Rotate credentials regularly

## License

MIT

## Support

For issues or questions, please check:
- [Model Context Protocol Documentation](https://modelcontextprotocol.io)
- [Google BigQuery Documentation](https://cloud.google.com/bigquery/docs)
- [BigQuery Node.js Client Documentation](https://googleapis.dev/nodejs/bigquery/latest/)
