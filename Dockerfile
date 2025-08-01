FROM node:24-alpine

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port (though this app doesn't serve HTTP, it's good practice)
EXPOSE 8080

# Start the application
CMD ["node", "index.js"]
