# Proiect Sisteme Distribuite: Sistem de Management al Energiei

**Nume Repository (conform cerintelor):** `DS2025_30641_Deaconu_Darius-Mihai_1`

---

## 1. Arhitectura Proiectului

Solutia implementeaza un sistem de management al energiei folosind o arhitectura de microservicii 100% containerizata. Sistemul este compus din urmatoarele elemente:

* **API Gateway & Server Web (Traefik):** Actioneaza ca punct unic de intrare pentru **intreaga** aplicatie (frontend si backend) pe portul `localhost:9080`.
    * Serveste aplicatia web statica React (construita si gazduita intr-un container Nginx).
    * Actioneaza ca un reverse proxy pentru API, aplicand politici de securitate (validare token JWT) folosind modelul **Forward Authentication**.
* **Frontend (Client Web):** O aplicatie ReactJS, construita si servita dintr-un container **Nginx**, care ofera interfata bazata pe roluri (Admin/Client).
* **Authentication Service:** Un microserviciu Spring Boot (`localhost:8081`) responsabil cu inregistrarea, login-ul si generarea de token-uri JWT. De asemenea, expune endpoint-ul securizat (`/api/auth/authorize`) pe care API Gateway-ul il foloseste pentru a valida token-urile si permisiunile (rolurile).
* **User Management Service:** Un microserviciu Spring Boot (`localhost:8083`) care gestioneaza operatiile CRUD pentru profilurile utilizatorilor (nume, adresa, varsta etc.).
* **Device Management Service:** Un microserviciu Spring Boot (`localhost:8082`) care gestioneaza operatiile CRUD pentru dispozitive si maparea acestora catre utilizatori.
* **Baze de Date:** Trei instante PostgreSQL separate si izolate, cate una pentru fiecare microserviciu (Auth, User, Device), pentru a asigura o decuplare completa.

---

## 2. Tehnologii Folosite

* **Backend:** Java 21, Spring Boot 3
* **Frontend:** ReactJS (servit prin Nginx)
* **Baza de Date:** PostgreSQL
* **Securitate:** Spring Security, JWT (Java Web Tokens)
* **API Gateway / Reverse Proxy:** Traefik
* **Containerizare & Orchestrare:** Docker & Docker Compose

---

## 3. Instructiuni de Rulare (Build & Execution)

### Cerinte Preliminare

* Docker Desktop instalat si pornit.

### Pornirea Aplicatiei

Intreaga aplicatie (frontend, 3 microservicii backend, 3 baze de date si API Gateway-ul) este complet containerizata si poate fi construita si pornita folosind **o singura comanda**.

1.  Deschideti un terminal (PowerShell sau CMD) in folderul radacina al proiectului (acolo unde se afla fisierul `docker-compose.yml`).
2.  Rulati urmatoarea comanda:

    ```bash
    docker-compose up --build -d
    ```
    * `--build` va forta reconstruirea tuturor imaginilor Docker (inclusiv frontend-ul) pentru a include orice modificari de cod.
    * `-d` va rula containerele in modul "detached" (in fundal).

**Nota:** Nu mai este necesar sa rulati `npm start` intr-un terminal separat.

---

## 4. Puncte de Acces (Access Points)

Dupa ce totul a pornit (acordati-i 1-2 minute), intregul sistem este accesibil la urmatoarele adrese:

* **Aplicatia Web (Frontend) si API Gateway:**
    * `http://localhost:9080`
      *(Aceasta este adresa unica pentru a accesa aplicatia web in browser si pentru a trimite cereri API din Postman.)*

* **Dashboard Traefik (Monitorizare Gateway):**
    * `http://localhost:8088/dashboard/`

### Documentatie API (Swagger)

Documentatia Swagger ramane disponibila accesand porturile *interne* ale fiecarui microserviciu:

* **Auth Service:** `http://localhost:8081/swagger-ui.html`
* **Device Service:** `http://localhost:8082/swagger-ui.html`
* **User Service:** `http://localhost:8083/swagger-ui.html`

---

## 5. Diagrama de Deployment

```mermaid
graph TD
    %% 1. Actorii
    User_Browser["Utilizator (Browser)"]
    User_Postman["Utilizator (Postman)"]
    
    %% 2. Docker Host-ul si Containerele
    subgraph Docker Host
        direction LR

        %% 2.1. Gateway (Traefik)
        subgraph traefik_node [Container traefik]
            traefik_artifact("Artifact: Traefik v3.0")
            traefik_ports("Port Host: 9080 (Web/API)")
            traefik_ports_db("Port Host: 8088 (Dashboard)")
        end

        %% 2.2. Frontend (Nginx + React)
        subgraph frontend_node [Container frontend]
            frontend_artifact("Artifact: Nginx + React Build")
            frontend_ports("Port Intern: 80")
        end

        %% 2.3. Microserviciile Backend
        subgraph auth_node [Container auth]
            auth_artifact("Artifact: authentication-service.jar")
            auth_ports("Port Host: 8081")
        end

        subgraph user_node [Container user-service]
            user_artifact("Artifact: user-service.jar")
            user_ports("Port Host: 8083")
        end

        subgraph device_node [Container device-service]
            device_artifact("Artifact: device-service.jar")
            device_ports("Port Host: 8082")
        end

        %% 2.4. Bazele de Date
        subgraph auth_db [Container db-auth]
            auth_db_artifact("Artifact: PostgreSQL Credential DB")
            auth_db_ports("Port Host: 5435")
        end

        subgraph user_db [Container db]
            user_db_artifact("Artifact: PostgreSQL User DB")
            user_db_ports("Port Host: 5433")
        end

        subgraph device_db [Container db-device]
            device_db_artifact("Artifact: PostgreSQL Device DB")
            device_db_ports("Port Host: 5434")
        end
    end

    %% 3. Conexiuni
    
    %% Conexiuni externe (Utilizator -> Traefik)
    User_Browser -- "HTTP: 9080 (acceseaza tot)" --> traefik_node
    User_Postman -- "HTTP: 9080 (doar API)" --> traefik_node
    
    %% Conexiuni interne (Traefik -> Servicii)
    traefik_node -- "api auth (Prioritate 10)" --> auth_node
    traefik_node -- "api users (Prioritate 10)" --> user_node
    traefik_node -- "api devices (Prioritate 10)" --> device_node
    traefik_node -- "/ (Prioritate 1)" --> frontend_node
    
    %% Conexiuni interne (Servicii -> Baze de date)
    auth_node -- "JDBC" --> auth_db
    user_node -- "JDBC" --> user_db
    device_node -- "JDBC" --> device_db