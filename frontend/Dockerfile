# ---------- build stage ----------
FROM node:25-alpine AS build
WORKDIR /app

COPY package*.json ./
# Uses the lockfile when present (reproducible); falls back to install on a fresh checkout.
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .
RUN npm run build

# ---------- runtime stage ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
