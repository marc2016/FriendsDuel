FROM --platform=$BUILDPLATFORM eclipse-temurin:21.0.13.1_2-jdk-noble@sha256:94b1944cddd1829ecf6adec6f7b0dd9eb8727320d91309cf053ee9429baf5630 AS build
WORKDIR /build
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
RUN --mount=type=cache,target=/root/.m2/repository \
    ./mvnw -q -DskipTests package && cp target/friendsduel-server-*.jar friendsduel.jar

FROM eclipse-temurin:21.0.13.1_2-jre-noble@sha256:24993b031606539deb2743c4623a63285995177fcabbf8f99378a241dddab5f7
RUN useradd --system --uid 10001 friendsduel
USER friendsduel
ARG VERSION=""
ENV FRIENDSDUEL_VERSION=$VERSION
COPY --from=build /build/friendsduel.jar /app/friendsduel.jar
EXPOSE 8080
HEALTHCHECK --interval=5s --start-period=60s CMD bash -c '</dev/tcp/localhost/8080'
ENTRYPOINT ["java", "-Dsun.net.inetaddr.ttl=0", "-jar", "/app/friendsduel.jar"]
