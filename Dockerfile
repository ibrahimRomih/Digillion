FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY apps ./apps
COPY packages ./packages
COPY tsconfig.json ./
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/activity/dist ./apps/activity/dist
COPY --from=build /app/apps/api ./apps/api
COPY --from=build /app/packages ./packages
COPY package.json ./
USER node
EXPOSE 3001
CMD ["npm","start"]
