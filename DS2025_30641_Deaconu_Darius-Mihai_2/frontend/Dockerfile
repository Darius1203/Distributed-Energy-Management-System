FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./

RUN rm -rf node_modules && \
    npm install && \
    npm install jwt-decode


COPY . .
RUN npm run build [cite: 2]

FROM nginx:stable-alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]