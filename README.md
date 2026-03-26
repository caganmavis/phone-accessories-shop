# Phone Accessories Shop

Overview
This is a full-stack web application for managing and purchasing phone accessories.

# Features
 Add products
 Delete products
 Search products
 Buy products (PayPal Sandbox simulation)
 View order history

# Technologies
 Node.js
 Express.js
 MongoDB Atlas
 HTML, CSS, JavaScript
 Docker

## Run Locally

```bash
npm install
npm run dev

# Docker

docker build -t shop-app .
docker run -p 5000:5000 shop-app