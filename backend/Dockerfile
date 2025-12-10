FROM node:18-alpine As development

WORKDIR /usr/src/app

# Install native deps for Sharp (if needed) and Tesseract (if using binary wrapper)
# For tesseract.js (WASM), this is less critical but Sharp needs it.
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

CMD ["npm", "run", "start:dev"]

FROM node:18-alpine As production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install --only=production

COPY . .

COPY --from=development /usr/src/app/dist ./dist

CMD ["node", "dist/main"]
