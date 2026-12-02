FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=/api/hf
ENV VITE_API_URL=${VITE_API_URL}
ARG GIT_COMMIT=
ARG BUILT_AT=
ENV GIT_COMMIT=${GIT_COMMIT} BUILT_AT=${BUILT_AT}
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
