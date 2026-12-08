# Dockerfile — neotechlab lead-bridge
FROM node:20-alpine

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev

COPY index.js ./

# Pas de root dans le conteneur (defense en profondeur sur le VPS)
USER node

EXPOSE 7180
CMD ["node", "index.js"]
