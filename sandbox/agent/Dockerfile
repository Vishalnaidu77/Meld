FROM node:20-bullseye

# Install native build dependencies required by node-pty
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
EXPOSE 8000

RUN mkdir /workspace

CMD [ "npm", "run", "dev" ]