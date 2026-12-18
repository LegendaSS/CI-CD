FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --no-cache


FROM node:22-alpine AS runner

WORKDIR /app

RUN addgroup -S react && adduser -S reactUser -G react

COPY --from=builder --chown=reactUser:react /app/node_modules ./node_modules
COPY --chown=reactUser:react . .

USER reactUser

CMD ["npm", "run", "dev"]
