# QuickMate Data Flow Diagram (DFD)

This document outlines the data flows within the QuickMate platform.

## Level 0 (Context Diagram)

The Context Diagram shows the system as a whole and its interactions with external entities.

```mermaid
flowchart TD
    Customer((Customer))
    Partner((Service Partner))
    Admin((System Admin))
    System{{"QuickMate System"}}
    GeminiAPI["Gemini API (External)"]
    
    Customer -- "Search queries, Booking Requests, Payments, Messages, Reviews" --> System
    System -- "Service Results, Booking Status, Notifications, Chat Replies" --> Customer
    
    Partner -- "Profile Data, Documents, Availability, Location Updates, Messages" --> System
    System -- "Booking Requests, Payments, Notifications, Verification Status" --> Partner
    
    Admin -- "Manage Users, View Analytics, Moderate Platform" --> System
    System -- "Platform Statistics, User Details, Dashboard Data" --> Admin
    
    System -- "Chatbot Prompts" --> GeminiAPI
    GeminiAPI -- "AI Responses" --> System
```

## Level 1 Data Flow Diagram

This breaks down the `QuickMate System` into major sub-processes and data stores.

```mermaid
flowchart TD
    %% External Entities
    Customer((Customer))
    Partner((Partner))
    Admin((System Admin))
    GeminiAPI["Gemini API"]

    %% Data Stores
    DB_Users[(D1: User & Partner DB)]
    DB_Bookings[(D2: Booking DB)]
    DB_Services[(D3: Service Categories DB)]
    DB_Chat[(D4: Chat/Messages)]

    %% Processes
    P1("1. Authentication & Profile Management")
    P2("2. Service Search & Ranking (AI)")
    P3("3. Booking Management")
    P4("4. Live Location & Tracking")
    P5("5. Chat & AI Support")
    P6("6. Payment & Reviews")
    P7("7. Platform Administration")

    %% Data Flows
    Customer -- "Auth Credentials, Profile Details" --> P1
    Partner -- "Auth Credentials, Profile, Documents" --> P1
    P1 -- "Read/Write Profiles" --> DB_Users

    Customer -- "Service Query, Location" --> P2
    P2 -- "Fetch Categories" --> DB_Services
    P2 -- "Fetch Nearby Partners" --> DB_Users
    P2 -- "Ranked Partners List" --> Customer

    Customer -- "Booking Request" --> P3
    P3 -- "Create Booking" --> DB_Bookings
    P3 -- "Dispatch Request" --> Partner
    Partner -- "Accept/Reject" --> P3
    P3 -- "Booking Status Update" --> Customer

    Partner -- "Live GPS Data" --> P4
    P4 -- "Update Location Table" --> DB_Bookings
    P4 -- "Live ETA / Map View" --> Customer

    Customer -- "Messages" --> P5
    Partner -- "Messages" --> P5
    P5 -- "Read/Write Messages" --> DB_Chat
    Customer -- "Support Query" --> P5
    P5 -- "Query" --> GeminiAPI
    GeminiAPI -- "AI Response" --> P5
    P5 -- "Chatbot Reply" --> Customer

    Customer -- "Payment Info, Feedback" --> P6
    P6 -- "Update Status" --> DB_Bookings
    P6 -- "Save Review" --> DB_Users
    P6 -- "Earnings Info" --> Partner

    Admin -- "Admin Auth, User Actions, Queries" --> P7
    P7 -- "Fetch/Update Users (Block/Verify)" --> DB_Users
    P7 -- "Fetch Booking Stats" --> DB_Bookings
    P7 -- "Dashboard Metrics & Reports" --> Admin
```
