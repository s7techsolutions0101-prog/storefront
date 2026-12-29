# Stage 1: build the jar with Maven (nothing needs to be installed on your computer except Docker).
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml .
# Download dependencies first so they stay cached while only the source changes.
RUN mvn -q -B dependency:go-offline
COPY src src
RUN mvn -q -B -DskipTests package

# Stage 2: a small image with only Java and the jar, running as a non-root user.
FROM eclipse-temurin:17-jre
RUN useradd --system --create-home app
WORKDIR /app
RUN mkdir uploads && chown app:app uploads
COPY --from=build /build/target/*.jar app.jar
USER app
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
