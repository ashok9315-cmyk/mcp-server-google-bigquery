#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { BigQuery } from "@google-cloud/bigquery";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";

// Load environment variables
dotenv.config();

// Server configuration
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const HOST = process.env.HOST || "localhost";

// BigQuery configuration
const projectId = process.env.GOOGLE_CLOUD_PROJECT || "your-gcp-project-id";
const dataset = process.env.DATASET || "CUSTOMERS";
const credentials = process.env.GOOGLE_APPLICATION_CREDENTIALS;

// Initialize BigQuery client
const bigquery = new BigQuery({
  projectId,
  keyFilename: credentials,
});

// Define table schemas for validation
const tableSchemas = {
  CUSTOMERS: [
    "Index", "Customer_Id", "First_Name", "Last_Name", "Company", 
    "City", "Country", "Phone_1", "Phone_2", "Email", 
    "Subscription_Date", "Website"
  ],
  PEOPLE: [
    "Index", "User_Id", "First_Name", "Last_Name", "Sex", 
    "Email", "Phone", "Date_of_birth", "Job_Title"
  ],
  ORGANIZATIONS: [
    "Index", "Organization_Id", "Name", "Website", "Country", 
    "Description", "Founded", "Industry", "Number_of_employees"
  ],
  LEADS: [
    "Index", "Account_Id", "Lead_Owner", "First_Name", "Last_Name", 
    "Company", "Phone_1", "Phone_2", "Email_1", "Email_2", 
    "Website", "Source", "Deal_Stage", "Notes"
  ],
  PRODUCTS: [
    "Index", "Name", "Description", "Brand", "Category", 
    "Price", "Currency", "Stock", "EAN", "Color", 
    "Size", "Availability", "Internal_ID"
  ]
};

// Define available tools
const tools: Tool[] = [
  {
    name: "query_customers",
    description: "Query the CUSTOMERS table with optional filters and limit",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum number of rows to return (default: 100)",
          default: 100
        },
        whereClause: {
          type: "string",
          description: "Optional SQL WHERE clause (e.g., \"Country = 'USA' AND City = 'New York'\")"
        },
        columns: {
          type: "string",
          description: "Comma-separated list of columns to select (default: *)"
        }
      }
    }
  },
  {
    name: "query_people",
    description: "Query the PEOPLE table with optional filters and limit",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum number of rows to return (default: 100)",
          default: 100
        },
        whereClause: {
          type: "string",
          description: "Optional SQL WHERE clause (e.g., \"Sex = 'Male' AND Job_Title LIKE '%Manager%'\")"
        },
        columns: {
          type: "string",
          description: "Comma-separated list of columns to select (default: *)"
        }
      }
    }
  },
  {
    name: "query_organizations",
    description: "Query the ORGANIZATIONS table with optional filters and limit",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum number of rows to return (default: 100)",
          default: 100
        },
        whereClause: {
          type: "string",
          description: "Optional SQL WHERE clause (e.g., \"Industry = 'Technology' AND Country = 'USA'\")"
        },
        columns: {
          type: "string",
          description: "Comma-separated list of columns to select (default: *)"
        }
      }
    }
  },
  {
    name: "query_leads",
    description: "Query the LEADS table with optional filters and limit",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum number of rows to return (default: 100)",
          default: 100
        },
        whereClause: {
          type: "string",
          description: "Optional SQL WHERE clause (e.g., \"Deal_Stage = 'Qualified' AND Source = 'Website'\")"
        },
        columns: {
          type: "string",
          description: "Comma-separated list of columns to select (default: *)"
        }
      }
    }
  },
  {
    name: "query_products",
    description: "Query the PRODUCTS table with optional filters and limit",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Maximum number of rows to return (default: 100)",
          default: 100
        },
        whereClause: {
          type: "string",
          description: "Optional SQL WHERE clause (e.g., \"Category = 'Electronics' AND Price < 1000\")"
        },
        columns: {
          type: "string",
          description: "Comma-separated list of columns to select (default: *)"
        }
      }
    }
  },
  {
    name: "execute_custom_query",
    description: "Execute a custom SQL query on the BigQuery dataset",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The SQL query to execute"
        }
      },
      required: ["query"]
    }
  },
  {
    name: "get_table_schema",
    description: "Get the schema/column information for a specific table",
    inputSchema: {
      type: "object",
      properties: {
        tableName: {
          type: "string",
          description: "Name of the table (CUSTOMERS, PEOPLE, ORGANIZATIONS, LEADS, or PRODUCTS)",
          enum: ["CUSTOMERS", "PEOPLE", "ORGANIZATIONS", "LEADS", "PRODUCTS"]
        }
      },
      required: ["tableName"]
    }
  }
];

// Helper function to execute BigQuery queries
async function executeQuery(query: string): Promise<any[]> {
  try {
    const [rows] = await bigquery.query({
      query,
      location: "US",
    });
    return rows;
  } catch (error) {
    throw new Error(`BigQuery error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Helper function to build SQL query
function buildQuery(
  tableName: string,
  columns: string = "*",
  whereClause?: string,
  limit: number = 100
): string {
  let query = `SELECT ${columns} FROM \`${projectId}.${dataset}.${tableName}\``;
  
  if (whereClause) {
    query += ` WHERE ${whereClause}`;
  }
  
  query += ` LIMIT ${limit}`;
  
  return query;
}

// Create server instance
const server = new Server(
  {
    name: "mcp-server-google-bigquery",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools,
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "query_customers": {
        const { limit = 100, whereClause, columns = "*" } = args as any;
        const query = buildQuery("CUSTOMERS", columns, whereClause, limit);
        const rows = await executeQuery(query);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(rows, null, 2),
            },
          ],
        };
      }

      case "query_people": {
        const { limit = 100, whereClause, columns = "*" } = args as any;
        const query = buildQuery("PEOPLE", columns, whereClause, limit);
        const rows = await executeQuery(query);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(rows, null, 2),
            },
          ],
        };
      }

      case "query_organizations": {
        const { limit = 100, whereClause, columns = "*" } = args as any;
        const query = buildQuery("ORGANIZATIONS", columns, whereClause, limit);
        const rows = await executeQuery(query);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(rows, null, 2),
            },
          ],
        };
      }

      case "query_leads": {
        const { limit = 100, whereClause, columns = "*" } = args as any;
        const query = buildQuery("LEADS", columns, whereClause, limit);
        const rows = await executeQuery(query);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(rows, null, 2),
            },
          ],
        };
      }

      case "query_products": {
        const { limit = 100, whereClause, columns = "*" } = args as any;
        const query = buildQuery("PRODUCTS", columns, whereClause, limit);
        const rows = await executeQuery(query);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(rows, null, 2),
            },
          ],
        };
      }

      case "execute_custom_query": {
        const { query } = args as any;
        if (!query) {
          throw new Error("Query parameter is required");
        }
        const rows = await executeQuery(query);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(rows, null, 2),
            },
          ],
        };
      }

      case "get_table_schema": {
        const { tableName } = args as any;
        if (!tableName || !tableSchemas[tableName as keyof typeof tableSchemas]) {
          throw new Error("Invalid table name");
        }
        const schema = tableSchemas[tableName as keyof typeof tableSchemas];
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                table: tableName,
                columns: schema,
                columnCount: schema.length
              }, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the HTTP/SSE server
async function main() {
  const app = express();
  
  // Enable CORS for all origins (adjust for production)
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  app.use(express.json());

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', name: 'mcp-server-google-bigquery', version: '1.0.0' });
  });

  // SSE endpoint for MCP
  app.get('/sse', async (req, res) => {
    console.error('SSE connection established');
    
    const transport = new SSEServerTransport('/message', res);
    await server.connect(transport);
    
    // Handle connection close
    req.on('close', () => {
      console.error('SSE connection closed');
    });
  });

  // Message endpoint for MCP
  app.post('/message', async (req, res) => {
    // The SSE transport handles this
    res.status(200).end();
  });

  app.listen(PORT, HOST, () => {
    console.error(`MCP BigQuery Server (HTTP/SSE) running on http://${HOST}:${PORT}`);
    console.error(`SSE endpoint: http://${HOST}:${PORT}/sse`);
    console.error(`Health check: http://${HOST}:${PORT}/health`);
  });
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
