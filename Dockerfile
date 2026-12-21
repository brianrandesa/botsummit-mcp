# botsummit-mcp: zero-dependency stdio bridge to https://botsummit.ai/api/mcp
FROM node:20-alpine
WORKDIR /app
COPY package.json index.mjs ./
ENTRYPOINT ["node", "index.mjs"]
