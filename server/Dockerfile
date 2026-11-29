FROM eclipse-temurin:21-jdk AS build
WORKDIR /build
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
RUN ./mvnw -q -DskipTests package && cp target/friendsduel-server-*.jar friendsduel.jar

FROM eclipse-temurin:21-jre
ENV FRIENDSDUEL_DATA_DIRECTORY=/data
RUN useradd --system friendsduel && mkdir /data && chown friendsduel /data
USER friendsduel
COPY --from=build /build/friendsduel.jar /app/friendsduel.jar
EXPOSE 8080
VOLUME /data
HEALTHCHECK --interval=5s --start-period=60s CMD bash -c '</dev/tcp/localhost/8080'
ENTRYPOINT ["java", "-jar", "/app/friendsduel.jar"]
