FROM maven:3.8.5-openjdk-17 AS builder

COPY ./src/ /root/src
COPY ./pom.xml /root/

WORKDIR /root

RUN mvn package -DskipTests

FROM eclipse-temurin:17-jre

COPY --from=builder /root/target/chat-0.0.1-SNAPSHOT.jar /app.jar

ENTRYPOINT ["java", "-jar", "/app.jar"]