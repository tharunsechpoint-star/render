FROM node:22 as builder
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build:qa
FROM caddy:latest
RUN apk add --no-cache curl
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=builder /app/dist /usr/share/caddy/dist/


caddy 
steps following 
which repo 
unnecessary images 
