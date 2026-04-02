FROM maven:3.9-eclipse-temurin-21 AS build

ENV TZ=UTC
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone
ENV CATALINA_OPTS="-Duser.timezone=UTC"

COPY ./pom.xml /app/pom.xml
WORKDIR /app
RUN mvn dependency:go-offline

COPY ./src/ /app/src
WORKDIR /app
RUN mvn clean install -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /app/target/authentication-service-0.0.1-SNAPSHOT.jar /app/authentication-service.jar

EXPOSE 8081

CMD ["java", "-jar", "authentication-service.jar"]