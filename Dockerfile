# Use Node.js 18 LTS
FROM node:18

# Set working directory inside container
WORKDIR /app

# Copy package files from the server folder
COPY server/package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy the entire server folder
COPY server .

# Expose Cloud Run port
EXPOSE 8080

# Start your backend server
CMD ["node", "index.js"]
