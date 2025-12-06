#!/bin/bash

# Vercel API Token
VERCEL_TOKEN="vck_2tq5tCGwlAZzSiTSkkWgAQfjqxK3H2rRaPtir7ZjT9I6Rq0eSv1JKY2i"
PROJECT_NAME="dream-meditation"

# Create deployment payload
FILES_PAYLOAD=$(cat << JSONEOF
{
  "name": "$PROJECT_NAME",
  "files": [
    {
      "file": "index.html",
      "data": "$(base64 -i index.html)"
    },
    {
      "file": "meditation-player.js", 
      "data": "$(base64 -i meditation-player.js)"
    }
  ],
  "projectSettings": {
    "framework": null
  }
}
JSONEOF
)

# Deploy to Vercel
curl -X POST "https://api.vercel.com/v13/deployments" \
  -H "Authorization: Bearer $VERCEL_TOKEN" \
  -H "Content-Type: application/json" \
  -d "$FILES_PAYLOAD"
