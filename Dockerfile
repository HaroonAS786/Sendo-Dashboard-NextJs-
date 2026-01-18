# 1. Base image
FROM node:20-alpine AS base

# 2. Builder stage: Install deps and build
FROM base AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# This builds the app in standalone mode
RUN npm run build

# 3. Runner stage: Create the final small image
FROM base AS runner
WORKDIR /app

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the standalone build artifacts
# We specifically copy only what is needed for production
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Switch to non-root user
USER nextjs

# Expose Next.js port
EXPOSE 3000

# Start the server
CMD ["node", "server.js"]