FROM maven:3.8.5-openjdk-17 AS builder
COPY ./src/ /root/src
COPY ./pom.xml /root/
WORKDIR /root
RUN mvn package -DskipTests

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=builder /root/target/load-balancer-0.0.1-SNAPSHOT.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]