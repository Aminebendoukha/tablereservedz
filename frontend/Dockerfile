# Multi-stage build for React Native/Expo frontend
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Install Expo CLI globally
RUN npm install -g @expo/cli

# Development image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=development

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodejs

# Copy the application
COPY --from=builder /app ./
COPY --from=builder /app/node_modules ./node_modules

# Install Expo CLI globally
RUN npm install -g @expo/cli

# Create necessary directories
RUN mkdir -p .expo && chown -R nodejs:nodejs .expo

USER nodejs

EXPOSE 19000 19001 19002

# Start the Expo development server
CMD ["npm", "start"]
