FROM maven:3.9.6-eclipse-temurin-21 AS builder

COPY ./src/ /root/src
COPY ./pom.xml /root/

WORKDIR /root

RUN mvn package -DskipTests

FROM eclipse-temurin:21-jre

COPY --from=builder /root/target/simulator-0.0.1-SNAPSHOT.jar /app.jar

ENTRYPOINT ["java", "-jar", "/app.jar"]