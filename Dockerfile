FROM node:24 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm ci --prefix frontend && npm run build --prefix frontend
RUN npm run build

# Keep the full build available for one-off migration tooling.
FROM build AS migration

FROM node:24 AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev --omit=optional
COPY --from=build /app/dist ./dist
COPY --from=build /app/frontend/dist ./frontend/dist
COPY --from=build /app/certs ./certs
EXPOSE 3000 443
CMD ["npm", "run", "start:prod"]

