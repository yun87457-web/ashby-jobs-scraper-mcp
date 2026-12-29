# n8n-nodes-rolesignal-ashby-jobs

n8n community node for detecting Ashby job boards, querying open roles with salaries and equity, teams, departments, and hiring signals via RapidAPI.

This is an n8n community node with native AI Agent tool support (`usableAsTool: true`) powered by RapidAPI.

## Installation

### n8n Cloud / Verified Community Nodes

Search for **Ashby Jobs & Teams (RoleSignal)** in the n8n nodes panel and click **Install**.

### Self-Hosted n8n

Go to **Settings → Community Nodes → Install** and enter `n8n-nodes-rolesignal-ashby-jobs`.

## Credentials

1. Subscribe to [Ashby Jobs & Teams (RoleSignal) on RapidAPI](https://rapidapi.com/HYunLe/api/ashby-jobs-scraper-global-careers-api) (a free trial plan is available).
2. Copy your RapidAPI key from the RapidAPI dashboard.
3. In n8n, create a **Ashby Jobs & Teams (RoleSignal) API** credential and paste your RapidAPI key.
4. Click **Save** — n8n verifies the key automatically against the live endpoint.

## Operations

| Operation | Endpoint | Description |
| :--- | :--- | :--- |
| **Detect Company Board** | `GET /detect` | Resolve a company domain or name to its ashby board slug |
| **Get Departments** | `GET /departments` | List departments on an Ashby board |
| **Get Teams** | `GET /teams` | List teams on an Ashby board |
| **Screen Companies** | `POST /screen` | Batch summarize open roles across up to 10 ashby companies |
| **Search Jobs** | `POST /jobs` | Fetch normalized ashby jobs with salary, remote, and tech filters |

## Worked Examples

### Example 1: Detect Company Board (`openai.com`)

Live API response (trimmed):

```json
{
  "input": "openai.com",
  "companyName": "OpenAI",
  "companyDomain": "openai.com",
  "platform": "ashby",
  "slug": "openai",
  "boardUrl": "https://jobs.ashbyhq.com/openai",
  "apiUrl": "https://api.ashbyhq.com/posting-api/job-board/openai?includeCompensation=true",
  "companyIndustry": "artificial intelligence",
  "companyEmployeeCount": 4500,
  "companyHqCountry": "US",
  "companyLinkedInUrl": "https://www.linkedin.com/company/openai",
  "companyWebsite": "https://openai.com/"
}
```

### Example 2: Search Jobs (`openai.com`)

Live API response (trimmed):

```json
{
  "count": 2,
  "items": [
    {
      "recordType": "job",
      "jobId": "ashby:openai:7f34040e-6963-42bc-be3b-c022e6e205b5",
      "nativeId": "7f34040e-6963-42bc-be3b-c022e6e205b5",
      "ats": "ashby",
      "companySlug": "openai",
      "companyName": "OpenAI",
      "companyDomain": "openai.com",
      "companyIndustry": "artificial intelligence",
      "companyEmployeeCount": 4500,
      "companyHqCountry": "US"
    }
  ]
}
```

Use n8n's **Split Out** node to iterate over individual records in `items`, `jobs`, `ads`, or `summaries`.

## Error Handling

- `401` / `403`: Verify your RapidAPI key and active subscription to Ashby Jobs & Teams (RoleSignal).
- `429`: RapidAPI rate limit or monthly quota reached. Wait briefly or upgrade your plan.
- Enable **Continue On Fail** in node settings to emit `{ "error": "..." }` instead of halting the workflow.

## AI Agent Support

`usableAsTool: true` is enabled so n8n AI Agent nodes can call this node directly as a tool.

## Compatibility

- n8n Nodes API Version: `1` (`strict: true`)
- Node Name: `ashbyJobs` (`Ashby Jobs & Teams (RoleSignal)`)
- Credential Name: `ashbyJobsApi` (`Ashby Jobs & Teams (RoleSignal) API`)
- Source Repository: [yun87457-web/ashby-jobs-scraper-mcp](https://github.com/yun87457-web/ashby-jobs-scraper-mcp)

## License

MIT
