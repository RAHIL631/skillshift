FROM node:20-slim

# Install OpenSSL for Prisma
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN echo 'DATABASE_URL="postgresql://dummy:dummy@localhost/dummy"' > .env
RUN npm install
RUN npx prisma generate

COPY . .

RUN npm run build

EXPOSE 8007

CMD ["npm", "start"]
