# Proiect Sisteme Distribuite: Sistem de Management al Energiei

**Nume Repository (conform cerintelor):** `DS2025_30641_Deaconu_Darius-Mihai_2`

---

## 1. Arhitectura Proiectului

Solutia implementeaza un sistem de management al energiei folosind o arhitectura de microservicii hibrida (comunicare sincrona REST si asincrona prin cozi de mesaje), 100% containerizata (cu exceptia simulatorului). Sistemul este compus din urmatoarele elemente:

### Componente Core (Assignment 1)
* **API Gateway & Server Web (Traefik):** Actioneaza ca punct unic de intrare (`localhost:9080`) si reverse proxy, gestionand rutarea si securitatea (Forward Auth).
* **Frontend (Client Web):** Aplicatie ReactJS servita prin Nginx, oferind vizualizare de date si interfata de administrare.
* **Authentication Service:** Gestioneaza JWT si securitatea (`localhost:8081`).
* **User Management Service:** CRUD utilizatori (`localhost:8083`). Trimite evenimente de sincronizare la crearea unui utilizator.
* **Device Management Service:** CRUD dispozitive (`localhost:8082`). Trimite evenimente de sincronizare la crearea unui dispozitiv si consuma evenimente despre utilizatori noi.

### Componente Noi (Assignment 2)
* **Message Broker (RabbitMQ):** Middleware care decupleaza producatorii de date de consumatori. Gestioneaza cozile pentru:
    * **Sincronizare:** `user_sync_queue`, `device_sync_queue` (asigura consistenta datelor intre servicii).
    * **Colectare Date:** `sensor_data_queue` (preia datele de la simulator).
* **Monitoring Microservice:** Un serviciu nou (`localhost:8084`) care:
    * Asculta coada `sensor_data_queue` pentru masuratori.
    * Asculta coada `device_sync_queue` pentru a sti de existenta dispozitivelor noi.
    * Stocheaza datele de consum in baza sa de date dedicata.
    * Expune un API REST (`/api/monitoring`) pentru ca Frontend-ul sa preia istoricul de consum.
* **Device Data Simulator:** O aplicatie **Desktop Standalone** (Java Console) care genereaza date sintetice de consum pentru un senzor specific si le trimite catre RabbitMQ.
* **Baze de Date:** S-a adaugat o a 4-a instanta PostgreSQL (`monitoring_db`) pentru serviciul de monitorizare.

---

## 2. Tehnologii Folosite

* **Backend:** Java 21, Spring Boot 3, Spring AMQP (RabbitMQ)
* **Frontend:** ReactJS, **Recharts** (pentru vizualizare grafice)
* **Message Broker:** RabbitMQ (Management Plugin activat)
* **Baza de Date:** PostgreSQL
* **Containerizare:** Docker & Docker Compose

---

## 3. Instructiuni de Rulare (Build & Execution)

### A. Pornirea Infrastructurii (Docker)

Intreaga infrastructura (servicii, baze de date, broker) se porneste cu o singura comanda din radacina proiectului:

1.  Deschideti un terminal in folderul proiectului.
2.  Rulati:
    ```bash
    docker-compose up --build -d
    ```

### B. Rularea Simulatorului de Date

Simulatorul este o aplicatie desktop si **NU** ruleaza in containerul Docker. Acesta trebuie rulat local.

1.  **Configurare:**
    * Logati-va in aplicatia web (`localhost:9080`) ca Admin si creati un dispozitiv.
    * Obtineti ID-ul dispozitivului (UUID) din lista de dispozitive (inspectand request-ul din browser sau log-urile `device-service`).
    * Deschideti fisierul `simulator/src/main/resources/application.properties`.
    * Modificati linia: `simulator.device-id=ID-UL_TAU_AICI`.

2.  **Executie:**
    * Deschideti proiectul `simulator` in IDE (IntelliJ/Eclipse) sau folositi Maven:
        ```bash
        cd simulator
        mvn spring-boot:run
        ```
    * Simulatorul va incepe sa trimita date catre `localhost:5672` (portul expus de containerul RabbitMQ).

---

## 4. Puncte de Acces

* **Aplicatie Web:** `http://localhost:9080`
* **RabbitMQ Dashboard:** `http://localhost:15672` (User: `guest`, Parola: `guest`)
* **Traefik Dashboard:** `http://localhost:8088/dashboard/`

---

## 5. Diagrama de Deployment

```mermaid
%%{init: {'themeVariables': { 'fontSize': '14px', 'fontFamily': 'arial'}, 'flowchart': {'nodeSpacing': 50, 'rankSpacing': 50}}}%%
graph LR
    %% --- 1. Actorii Externi (Stanga) ---
    subgraph External [Actori Externi]
        direction TB
        User_Browser["Utilizator (Browser)"]
        Simulator_App["Device Data Simulator<br>(Desktop App)"]
    end

    %% --- 2. Docker Host (Centru-Dreapta) ---
    subgraph DockerHost [Docker Host Environment]
        
        %% Infrastructura de Intrare
        subgraph infra_layer [Strat Infrastructura & Routing]
            direction TB
            traefik_node("Traefik Gateway<br>(Port 9080)")
            frontend_node("Frontend (Nginx)")
            rabbitmq_node("RabbitMQ Broker<br>(Port 5672/15672)")
        end

        %% Microservicii Backend
        subgraph backend_layer [Strat Microservicii Backend]
            direction TB
            auth_node("Auth Service")
            user_node("User Service")
            device_node("Device Service")
            monitoring_node("Monitoring Service")
        end

        %% Persistenta Date
        subgraph data_layer [Strat Baze de Date]
            direction TB
            auth_db[("Auth DB")]
            user_db[("User DB")]
            device_db[("Device DB")]
            monitoring_db[("Monitoring DB")]
        end
    end

    %% ================= CONEXIUNI =================

    %% --- Fluxuri HTTP (Linie continua grosa) ---
    User_Browser ===> |"HTTP REST"| traefik_node
    traefik_node --> |"Route /"| frontend_node
    
    traefik_node --> |"Route /api/auth"| auth_node
    traefik_node --> |"Route /api/users"| user_node
    traefik_node --> |"Route /api/devices"| device_node
    traefik_node --> |"Route /api/monitoring"| monitoring_node

    %% --- Conexiuni Baze de Date ---
    auth_node --> auth_db
    user_node --> user_db
    device_node --> device_db
    monitoring_node --> monitoring_db

    %% --- Fluxuri Asincrone RabbitMQ (Linii punctate) ---
    
    %% 1. Data Collection Flow
    Simulator_App -.-> |"AMQP Publish<br>(Sensor Data)"| rabbitmq_node
    rabbitmq_node -.-> |"AMQP Consume<br>(Sensor Data)"| monitoring_node
    
    %% 2. Synchronization Flows (Producers)
    user_node -.-> |"Publish User Sync"| rabbitmq_node
    device_node -.-> |"Publish Device Sync"| rabbitmq_node
    
    %% 3. Synchronization Flows (Consumers)
    rabbitmq_node -.-> |"Consume User Sync"| device_node
    rabbitmq_node -.-> |"Consume Device Sync"| monitoring_node

    %% Stiluri specifice pentru claritate
    classDef container fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    class DockerHost container;
    linkStyle default stroke-width:2px,fill:none,stroke:black;