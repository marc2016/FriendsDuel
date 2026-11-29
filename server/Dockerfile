FROM eclipse-temurin:21.0.13.1_2-jdk-noble AS build
WORKDIR /build
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
RUN --mount=type=cache,target=/root/.m2/repository \
    ./mvnw -q -DskipTests package && cp target/friendsduel-server-*.jar friendsduel.jar

FROM eclipse-temurin:21.0.13.1_2-jre-noble
ENV FRIENDSDUEL_DATA_DIRECTORY=/data
RUN useradd --system --uid 10001 friendsduel && mkdir /data && chown friendsduel /data
USER friendsduel
COPY --from=build /build/friendsduel.jar /app/friendsduel.jar
EXPOSE 8080
VOLUME /data
HEALTHCHECK --interval=5s --start-period=60s CMD bash -c '</dev/tcp/localhost/8080'
ENTRYPOINT ["java", "-Dsun.net.inetaddr.ttl=0", "-jar", "/app/friendsduel.jar"]
