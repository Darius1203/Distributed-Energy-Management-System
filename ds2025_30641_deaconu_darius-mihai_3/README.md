# Proiect Sisteme Distribuite: Sistem de Management al Energiei

**Nume Repository (conform cerintelor):** `DS2025_30641_Deaconu_Darius-Mihai_3`

---

## 1. Arhitectura Proiectului

Solutia implementeaza un sistem de management al energiei folosind o arhitectura de microservicii distribuita, scalabila si containerizata. Sistemul a evoluat de la o simpla comunicare REST la o arhitectura bazata pe evenimente, load balancing custom si comunicare in timp real (WebSocket).

### Componente Core (Assignment 1)
* **API Gateway & Server Web (Traefik):** Punct unic de intrare (`localhost:80`) si reverse proxy care gestioneaza rutarea HTTP/WebSocket si securitatea.
* **Frontend (Client Web):** Aplicatie ReactJS servita prin Nginx, oferind dashboard-uri pentru Admin si Client.
* **Authentication Service:** Gestioneaza JWT si securitatea (`localhost:8081`).
* **User Management Service:** CRUD utilizatori (`localhost:8083`).
* **Device Management Service:** CRUD dispozitive (`localhost:8082`).

### Componente Asincrone & Procesare (Assignment 2)
* **Message Broker (RabbitMQ):** Middleware pentru decuplarea serviciilor. Gestioneaza cozi pentru sincronizare date si colectare masuratori de la senzori.
* **Monitoring Microservice (Backend de Procesare):**
    * Proceseaza datele de consum energetic.
    * Calculeaza consumul orar.
    * Verifica depasirea limitelor de consum (`maxConsumption`).
* **Device Data Simulator:** Aplicatie Desktop Java care genereaza valori de consum si le trimite in RabbitMQ.

### Componente Noi - Real Time & Scalabilitate (Assignment 3)
* **Chat & WebSocket Service:** Un nou microserviciu (`localhost:8084`) responsabil pentru:
    * **Chat 1-la-1:** Comunicare bidirectionala intre Admin si Clienti.
    * **Chatbot:** Sistem bazat pe reguli care raspunde automat la intrebari frecvente.
    * **Notificari Push:** Primeste alerte de supraconsum de la Monitoring (prin RabbitMQ) si le trimite instant in browser via WebSocket.

* **Load Balancing Service:** Un microserviciu dedicat (`localhost:8090`) care implementeaza logica de distribuire a traficului.
    * Consuma datele brute din coada principala (`sensor_data_queue`).
    * Aplica un algoritm **Round-Robin** pentru a decide destinatia.
    * Redirectioneaza mesajele catre cozi dedicate (`monitoring_queue_1`, `monitoring_queue_2`).

* **Monitoring Cluster:** Serviciul de monitorizare ruleaza acum in **2 instante distincte**, fiecare ascultand propria coada de ingestie populata de Load Balancer.

---

## 2. Tehnologii Folosite

* **Backend:** Java 21, Spring Boot 3, Spring AMQP (RabbitMQ), Spring WebSocket (STOMP).
* **Frontend:** ReactJS, Recharts, `stompjs` (pentru WebSocket).
* **Message Broker:** RabbitMQ (Management Plugin).
* **Baze de Date:** 4 instante PostgreSQL dedicate (Auth, User, Device, Monitoring).
* **Containerizare:** Docker & Docker Compose.

---

## 3. Instructiuni de Rulare (Build & Execution)

### A. Pornirea Infrastructurii (Docker)

Intreaga infrastructura se porneste cu o singura comanda din radacina proiectului:

1.  Deschideti un terminal in folderul proiectului.
2.  Rulati:
    ```bash
    docker-compose up --build -d
    ```
    *(Nota: Asteptati 20-30 secunde pentru ca RabbitMQ sa porneasca complet si serviciile sa se conecteze).*

### B. Rularea Simulatorului de Date

Simulatorul ruleaza local (Desktop App) pentru a putea porni instante multiple usor.

1.  **Configurare:**
    * Logati-va in aplicatia web (`localhost`) ca Admin.
    * Luati **ID-ul dispozitivului** (DevID) din lista de dispozitive.

2.  **Executie (Terminal):**
    ```bash
    cd simulator
    # Windows
    .\mvnw spring-boot:run "-Dspring-boot.run.arguments=--simulator.device-id=UUID_AICI"
    ```

---

## 4. Puncte de Acces

* **Aplicatie Web:** `http://localhost` (Port 80 prin Traefik)
* **RabbitMQ Dashboard:** `http://localhost:15672` (User: `guest`, Pass: `guest`)
* **Traefik Dashboard:** `http://localhost:8080/dashboard/`
* **Baze de Date (Porturi expuse local):**
    * User DB: 5433
    * Device DB: 5434
    * Auth DB: 5435
    * Monitoring DB: 5436

---

## 5. Diagrama Arhitecturala Simplificata

Aceasta diagrama prezinta interactiunea la nivel inalt dintre cele trei straturi principale ale aplicatiei.

```mermaid
graph LR
    %% Stiluri
    classDef container fill:#ffffff,stroke:#333,stroke-width:2px,rx:5,ry:5;
    classDef db fill:#e1e1e1,stroke:#333,stroke-width:2px;
    classDef actor fill:#333,stroke:#333,color:#fff;

    User((User / Admin)):::actor

    subgraph Docker_Environment [Docker System]
        direction TB
        
        Frontend["Frontend Application\n(ReactJS + Nginx)"]:::container
        
        Backend["Backend Ecosystem\n(API Gateway + Microservices + RabbitMQ)"]:::container
        
        Database[("Databases\nPostgreSQL Cluster")]:::db
    end

    %% Fluxuri
    User ==> |"Acces Browser (Port 80)"| Frontend
    User ==> |"API Calls / WebSocket"| Backend
    
    Frontend -.-> |"REST Requests"| Backend
    Backend <==> |"Persist Data / Read Data"| Database