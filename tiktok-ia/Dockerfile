# Une seule image pour les 2 services Railway : le site (npm start) et le worker (npm run worker).
FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Ces 2 variables sont gravées dans la page au moment du build : Railway les passe grâce à ARG.
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
RUN npm run build
ENV NODE_ENV=production
CMD ["npm", "start"]
