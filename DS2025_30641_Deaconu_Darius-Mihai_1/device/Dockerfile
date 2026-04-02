FROM maven:3.9 AS build

ENV TZ=UTC
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone
ENV CATALINA_OPTS="-Duser.timezone=UTC"

COPY ./pom.xml /app/pom.xml
WORKDIR /app
RUN mvn dependency:go-offline
COPY ./src/ /app/src
WORKDIR /app
RUN mvn clean install -Dmaven.test.skip=true

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /app/target/device-service-0.0.1-SNAPSHOT.jar /app/device-service.jar
EXPOSE 8082
CMD ["java", "-jar", "device-service.jar"]