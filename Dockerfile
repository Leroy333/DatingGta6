FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/ ./
COPY public/ ./public/
USER node
EXPOSE 8080
CMD ["node", "index.js"]
