# Built from the root of the repository: the message types of the web come from the Java records
# of the server.
FROM --platform=$BUILDPLATFORM eclipse-temurin:21.0.13.1_2-jdk-noble@sha256:94b1944cddd1829ecf6adec6f7b0dd9eb8727320d91309cf053ee9429baf5630 AS messages
WORKDIR /src/server
COPY server/.mvn .mvn
COPY server/mvnw server/pom.xml ./
COPY server/src src
RUN --mount=type=cache,target=/root/.m2/repository \
    ./mvnw -q compile typescript-generator:generate

FROM --platform=$BUILDPLATFORM node:22.24.0-bookworm-slim@sha256:c88745c2d38bc82ba20d2bdfdb18423b1d2b8968dbcfc6dbae140044ed14b31e AS build
WORKDIR /src/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
COPY --from=messages /src/web/src/generated src/generated
# The prebuild script would generate the message types with Maven, which this stage lacks; the
# messages stage has generated them already.
RUN npm run build --ignore-scripts

# The 3D show, see stage3d/README.md. The result is the same for every platform.
FROM --platform=$BUILDPLATFORM node:22.24.0-bookworm-slim@sha256:c88745c2d38bc82ba20d2bdfdb18423b1d2b8968dbcfc6dbae140044ed14b31e AS stage3d
WORKDIR /src
COPY stage3d/ stage3d/
RUN node stage3d/tools/build.mjs --out /src/export --gzip

FROM nginxinc/nginx-unprivileged:1.31.2-alpine3.23@sha256:6320020c7da8714feab524e02c08c5a1958675c4e68700e93a2fd8970b065786
# At the start the entrypoint of the image writes the number of proxies into the template.
ENV FRIENDSDUEL_PROXIES_IN_FRONT=0 NGINX_ENVSUBST_FILTER=^FRIENDSDUEL_
COPY web/nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /src/web/dist /usr/share/nginx/html
COPY --from=stage3d /src/export /usr/share/nginx/html/stage3d
HEALTHCHECK --interval=5s CMD wget -q --spider http://127.0.0.1:8080/
