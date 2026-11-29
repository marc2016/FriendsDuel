# Built from the root of the repository: the message types of the web come from the Java records
# of the server.
FROM eclipse-temurin:21-jdk AS messages
WORKDIR /src/server
COPY server/.mvn .mvn
COPY server/mvnw server/pom.xml ./
COPY server/src src
RUN ./mvnw -q compile typescript-generator:generate

FROM node:22-slim AS build
WORKDIR /src/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
COPY --from=messages /src/web/src/generated src/generated
RUN npm run build --ignore-scripts

FROM nginx:1.29-alpine
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/web/dist /usr/share/nginx/html
HEALTHCHECK --interval=5s CMD wget -q --spider http://localhost/
