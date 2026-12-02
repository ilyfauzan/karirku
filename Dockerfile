FROM node:20-slim

# Install Chromium & dependencies for Puppeteer scraping (Glints & Jobstreet)
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    fonts-liberation \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

ENV CHROME_PATH=/usr/bin/chromium
ENV NODE_ENV=production

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Run as non-root user (node) with writable data dir
RUN chown -R node:node /app
USER node

EXPOSE 3000
CMD ["node", "server.js"]
