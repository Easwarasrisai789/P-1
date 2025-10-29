# Use Node.js 18
FROM node:18

# Create working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy rest of the app
COPY . .

# Expose port 8080 for Cloud Run
EXPOSE 8080

# Start the server
CMD ["node", "index.js"]
