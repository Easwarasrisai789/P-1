# Use Node.js 18 LTS
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy main package files (root level)
COPY package*.json ./

# Install dependencies for root if needed (optional)
RUN npm install --omit=dev || true

# Copy everything
COPY . .

# Change directory to server folder for starting app
WORKDIR /app/server

# Install dependencies of server if separate
RUN npm install --omit=dev

# Cloud Run requires app to listen on port 8080
ENV PORT=8080

# Expose the same port
EXPOSE 8080

# Start your backend
CMD ["node", "index.js"]
