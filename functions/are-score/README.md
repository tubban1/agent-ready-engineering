# Historical ARE preflight archive
No new scoring, claims, retests, evidence uploads or publication are supported. New assessments use https://are.world2.co/mcp and its assigned evidence profile. Historical records are never rescored.

Only existing archive access remains: GET /v2/health, /v2/overview, /v2/report; existing verified owners can retrieve private history via POST /v2/history and withdraw public visibility via POST /v2/publish with public=false. No provider network calls. Retired writes return HTTP 410 before database access. Retaining owner withdrawal is privacy protection, not a legacy assessment adapter.
