export interface TableSchema {
  name: string;
  category: string;
  rowCount: string;
  sizeMb: string;
  indexes: string[];
  columns: { name: string; type: string; nullable: boolean; isPrimaryKey?: boolean; description: string }[];
  sampleRows: Record<string, any>[];
}

export interface EtlPipeline {
  id: string;
  name: string;
  source: string;
  destination: string;
  schedule: string;
  status: 'active' | 'idle' | 'running' | 'failed';
  lastRun: string;
  successRate: string;
  recordsProcessed: number;
  steps: string[];
}

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
  authRequired: boolean;
  rateLimit: string;
  sampleResponse: any;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Data Engineer' | 'Analyst' | 'Executive' | 'Viewer';
  department: string;
  lastActive: string;
  status: 'active' | 'suspended';
}

export const POSTGRES_TABLES: TableSchema[] = [
  {
    name: 'analytics_events',
    category: 'Core Telemetry',
    rowCount: '24,850,120',
    sizeMb: '4,120 MB',
    indexes: ['idx_event_timestamp', 'idx_user_id', 'idx_event_type'],
    columns: [
      { name: 'id', type: 'BIGSERIAL', nullable: false, isPrimaryKey: true, description: 'Unique event identifier' },
      { name: 'user_id', type: 'UUID', nullable: true, description: 'Reference to auth user' },
      { name: 'event_type', type: 'VARCHAR(128)', nullable: false, description: 'Category of telemetry event' },
      { name: 'properties', type: 'JSONB', nullable: true, description: 'Flexible metadata payload' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, description: 'Event ingestion timestamp' }
    ],
    sampleRows: [
      { id: 104921, user_id: 'a1b2c3d4-e5f6', event_type: 'subscription_renewed', properties: { plan: 'enterprise', amount: 1200 }, created_at: '2026-11-28 01:14:22' },
      { id: 104922, user_id: 'b2c3d4e5-f6a1', event_type: 'api_query_executed', properties: { endpoint: '/api/v1/query', ms: 34 }, created_at: '2026-11-28 01:15:01' },
      { id: 104923, user_id: 'c3d4e5f6-a1b2', event_type: 'pipeline_triggered', properties: { pipeline: 'salesforce_sync' }, created_at: '2026-11-28 01:16:45' }
    ]
  },
  {
    name: 'dim_customers',
    category: 'Business Ledger',
    rowCount: '1,420',
    sizeMb: '18.4 MB',
    indexes: ['idx_cust_email', 'idx_cust_tier', 'idx_region'],
    columns: [
      { name: 'customer_id', type: 'UUID', nullable: false, isPrimaryKey: true, description: 'Primary customer UUID' },
      { name: 'company_name', type: 'VARCHAR(255)', nullable: false, description: 'Enterprise organization name' },
      { name: 'tier', type: 'VARCHAR(32)', nullable: false, description: 'Subscription tier (Enterprise, Pro, Starter)' },
      { name: 'mrr', type: 'NUMERIC(10,2)', nullable: false, description: 'Monthly recurring revenue' },
      { name: 'joined_date', type: 'DATE', nullable: false, description: 'Onboarding date' }
    ],
    sampleRows: [
      { customer_id: 'cust_9910', company_name: 'Acme Global Logistics', tier: 'Enterprise', mrr: 4500.00, joined_date: '2024-03-12' },
      { customer_id: 'cust_9911', company_name: 'Starlight Financial', tier: 'Enterprise', mrr: 8900.00, joined_date: '2024-05-19' },
      { customer_id: 'cust_9912', company_name: 'Quantum Health Tech', tier: 'Pro', mrr: 1250.00, joined_date: '2025-01-08' }
    ]
  },
  {
    name: 'etl_pipeline_runs',
    category: 'Data Engineering',
    rowCount: '14,890',
    sizeMb: '142.0 MB',
    indexes: ['idx_pipeline_status', 'idx_started_at'],
    columns: [
      { name: 'run_id', type: 'UUID', nullable: false, isPrimaryKey: true, description: 'Unique pipeline execution ID' },
      { name: 'pipeline_name', type: 'VARCHAR(128)', nullable: false, description: 'Name of ETL job' },
      { name: 'status', type: 'VARCHAR(32)', nullable: false, description: 'completed, failed, running' },
      { name: 'records_processed', type: 'INTEGER', nullable: false, description: 'Total records ingested/transformed' },
      { name: 'duration_seconds', type: 'NUMERIC(6,2)', nullable: false, description: 'Execution time in seconds' }
    ],
    sampleRows: [
      { run_id: 'run_a1092', pipeline_name: 'Salesforce CRM Sync', status: 'completed', records_processed: 14280, duration_seconds: 3.42 },
      { run_id: 'run_a1093', pipeline_name: 'Stripe Billing Ingestion', status: 'completed', records_processed: 8910, duration_seconds: 1.84 },
      { run_id: 'run_a1094', pipeline_name: 'Google Analytics 4 Loader', status: 'completed', records_processed: 45120, duration_seconds: 5.12 }
    ]
  },
  {
    name: 'api_access_logs',
    category: 'Security & Access',
    rowCount: '89,420,100',
    sizeMb: '6,410 MB',
    indexes: ['idx_api_ip', 'idx_status_code', 'idx_timestamp'],
    columns: [
      { name: 'log_id', type: 'BIGSERIAL', nullable: false, isPrimaryKey: true, description: 'Log serial ID' },
      { name: 'endpoint', type: 'VARCHAR(255)', nullable: false, description: 'Requested API URI' },
      { name: 'method', type: 'VARCHAR(10)', nullable: false, description: 'HTTP method' },
      { name: 'status_code', type: 'INTEGER', nullable: false, description: 'HTTP response status (200, 401, 500)' },
      { name: 'latency_ms', type: 'INTEGER', nullable: false, description: 'Request processing latency' }
    ],
    sampleRows: [
      { log_id: 8912040, endpoint: '/api/v1/metrics/summary', method: 'GET', status_code: 200, latency_ms: 18 },
      { log_id: 8912041, endpoint: '/api/v1/etl/trigger', method: 'POST', status_code: 200, latency_ms: 45 },
      { log_id: 8912042, endpoint: '/api/v1/warehouse/query', method: 'POST', status_code: 200, latency_ms: 12 }
    ]
  }
];

export const ETL_PIPELINES: EtlPipeline[] = [
  {
    id: 'pipe_01',
    name: 'Salesforce CRM Sync',
    source: 'Salesforce REST API v60',
    destination: 'PostgreSQL dw_production.dim_customers',
    schedule: 'Every 15 minutes',
    status: 'active',
    lastRun: '4 mins ago',
    successRate: '99.8%',
    recordsProcessed: 14280,
    steps: ['Extract Leads & Contacts', 'Validate Schema Types', 'Deduplicate Records', 'Upsert into PostgreSQL']
  },
  {
    id: 'pipe_02',
    name: 'Stripe Billing & Invoices',
    source: 'Stripe Webhooks / Events API',
    destination: 'PostgreSQL dw_production.fact_billing',
    schedule: 'Real-time (Stream)',
    status: 'active',
    lastRun: '1 min ago',
    successRate: '100%',
    recordsProcessed: 8910,
    steps: ['Capture Webhook Payload', 'Signature Verification', 'Currency Normalization', 'Ledger Settlement']
  },
  {
    id: 'pipe_03',
    name: 'Google Analytics 4 Loader',
    source: 'GA4 Data API v1',
    destination: 'PostgreSQL dw_production.analytics_events',
    schedule: 'Hourly',
    status: 'active',
    lastRun: '32 mins ago',
    successRate: '99.4%',
    recordsProcessed: 45120,
    steps: ['Fetch Session Batches', 'Transform User UTMs', 'Batch Insert 5k chunks', 'Optimize Indexes']
  },
  {
    id: 'pipe_04',
    name: 'Shopify Global Orders',
    source: 'Shopify Admin GraphQL API',
    destination: 'PostgreSQL dw_production.fact_orders',
    schedule: 'Every 30 minutes',
    status: 'idle',
    lastRun: '21 mins ago',
    successRate: '98.9%',
    recordsProcessed: 6240,
    steps: ['Query GraphQL Orders', 'Extract Line Items', 'Calculate Tax & Discount', 'Commit Warehouse Transaction']
  },
  {
    id: 'pipe_05',
    name: 'PostgreSQL Warehouse Backup & Vacuum',
    source: 'Primary DB Instance',
    destination: 'AWS S3 Cold Storage & Replica',
    schedule: 'Daily at 02:00 UTC',
    status: 'active',
    lastRun: '11 hours ago',
    successRate: '100%',
    recordsProcessed: 1250000,
    steps: ['Run VACUUM ANALYZE', 'pg_dump Compressed Snapshot', 'Upload to S3 Glacier', 'Verify Checksums']
  }
];

export const REST_ENDPOINTS: ApiEndpoint[] = [
  {
    method: 'GET',
    path: '/api/v1/analytics/kpis',
    description: 'Retrieve real-time executive KPIs including MRR, ARR, DAU, and Pipeline Health.',
    authRequired: true,
    rateLimit: '1000 req/min',
    sampleResponse: { status: 'success', mrr: 142850, dau: 12450, uptime: '99.99%' }
  },
  {
    method: 'POST',
    path: '/api/v1/warehouse/query',
    description: 'Execute read-only SQL queries against the normalized PostgreSQL data warehouse.',
    authRequired: true,
    rateLimit: '100 req/min',
    sampleResponse: { success: true, rowCount: 5, executionTimeMs: 12, rows: [] }
  },
  {
    method: 'POST',
    path: '/api/v1/etl/trigger',
    description: 'Manually trigger an automated ETL ingestion pipeline run.',
    authRequired: true,
    rateLimit: '20 req/min',
    sampleResponse: { success: true, runId: 'run_9941', status: 'completed', recordsProcessed: 4500 }
  },
  {
    method: 'GET',
    path: '/api/v1/pipelines',
    description: 'List all registered ETL pipelines, status, and health metrics.',
    authRequired: true,
    rateLimit: '500 req/min',
    sampleResponse: { count: 5, pipelines: [{ id: 'pipe_01', status: 'active' }] }
  },
  {
    method: 'GET',
    path: '/api/v1/users',
    description: 'Retrieve paginated list of platform users with RBAC roles.',
    authRequired: true,
    rateLimit: '200 req/min',
    sampleResponse: { totalUsers: 214, page: 1, users: [{ id: 'u_1', role: 'Admin' }] }
  }
];

export const PLATFORM_USERS: PlatformUser[] = [
  { id: 'u_101', name: 'Piyush Nagbansi', email: 'piyush.n@datapulse.io', role: 'Admin', department: 'Executive Engineering', lastActive: 'Just now', status: 'active' },
  { id: 'u_102', name: 'Sarah Jenkins', email: 'sarah.j@datapulse.io', role: 'Data Engineer', department: 'ETL Infrastructure', lastActive: '5 mins ago', status: 'active' },
  { id: 'u_103', name: 'Marcus Vance', email: 'marcus.v@datapulse.io', role: 'Analyst', department: 'Business Intelligence', lastActive: '12 mins ago', status: 'active' },
  { id: 'u_104', name: 'Elena Rostova', email: 'elena.r@datapulse.io', role: 'Executive', department: 'Chief Data Office', lastActive: '1 hour ago', status: 'active' },
  { id: 'u_105', name: 'David Kim', email: 'david.k@datapulse.io', role: 'Viewer', department: 'Product Marketing', lastActive: '3 hours ago', status: 'active' },
  { id: 'u_106', name: 'Amara Okafor', email: 'amara.o@datapulse.io', role: 'Data Engineer', department: 'Pipeline Operations', lastActive: 'Yesterday', status: 'active' }
];

export const CHART_DATA_REVENUE = [
  { month: 'Jan', mrr: 98000, arr: 1176000, queries: 1.2 },
  { month: 'Feb', mrr: 105000, arr: 1260000, queries: 1.5 },
  { month: 'Mar', mrr: 112000, arr: 1344000, queries: 1.8 },
  { month: 'Apr', mrr: 118000, arr: 1416000, queries: 2.1 },
  { month: 'May', mrr: 125000, arr: 1500000, queries: 2.4 },
  { month: 'Jun', mrr: 131000, arr: 1572000, queries: 2.8 },
  { month: 'Jul', mrr: 136000, arr: 1632000, queries: 3.2 },
  { month: 'Aug', mrr: 139000, arr: 1668000, queries: 3.5 },
  { month: 'Sep', mrr: 141000, arr: 1692000, queries: 3.9 },
  { month: 'Oct', mrr: 142000, arr: 1704000, queries: 4.2 },
  { month: 'Nov', mrr: 142850, arr: 1714200, queries: 4.8 }
];

export const CHART_DATA_PERFORMANCE = [
  { time: '00:00', latencyMs: 14, throughput: 1200 },
  { time: '04:00', latencyMs: 12, throughput: 950 },
  { time: '08:00', latencyMs: 24, throughput: 3400 },
  { time: '12:00', latencyMs: 38, throughput: 5600 },
  { time: '16:00', latencyMs: 29, throughput: 4800 },
  { time: '20:00', latencyMs: 16, throughput: 2100 }
];
