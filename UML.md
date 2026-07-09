# QuickMate UML Class Diagram

This diagram represents the core data entities and their relationships within the QuickMate system.

```mermaid
classDiagram
    class Admin {
        +String id [PK]
        +String email
        +String password
        +String name
        +Boolean is_active
        +DateTime created_at
        +DateTime updated_at
    }

    class Customer {
        +String id [PK]
        +String email
        +String password
        +String phone
        +String name
        +String avatar
        +String default_address
        +Float default_lat
        +Float default_lng
        +String city
        +String state
        +String pincode
        +Boolean is_active
        +DateTime created_at
        +DateTime updated_at
    }

    class Partner {
        +String id [PK]
        +String email
        +String password
        +String phone
        +String name
        +String avatar
        +String bio
        +String service_category
        +String skills
        +Integer experience_years
        +Boolean is_available
        +Boolean is_verified
        +Boolean is_active
        +Float rating
        +Integer total_reviews
        +Integer total_jobs
        +Float current_lat
        +Float current_lng
        +String city
        +String state
        +String pincode
        +String bank_account
        +String ifsc_code
        +String gender
        +String date_of_birth
        +String address
        +String service_radius
        +String service_charges
        +String languages
        +DateTime created_at
        +DateTime updated_at
    }

    class ServiceCategory {
        +String id [PK]
        +String name
        +String description
        +String icon
        +Boolean is_active
        +DateTime created_at
    }

    class Booking {
        +String id [PK]
        +String customer_id [FK]
        +String partner_id [FK]
        +String service_category_id [FK]
        +String status
        +DateTime scheduled_at
        +String address
        +Float lat
        +Float lng
        +Float amount
        +String payment_status
        +String notes
        +Float user_lat
        +Float user_lng
        +Float partner_lat
        +Float partner_lng
        +DateTime partner_updated_at
        +String start_otp
        +String complete_otp
        +DateTime created_at
        +DateTime updated_at
    }

    class Review {
        +String id [PK]
        +String booking_id [FK, Unique]
        +String customer_id [FK]
        +String partner_id [FK]
        +Integer rating
        +String comment
        +DateTime created_at
    }

    class PartnerDocument {
        +String id [PK]
        +String partner_id [FK]
        +String document_type
        +String file_url
        +String verification_status
        +String rejection_reason
        +DateTime created_at
        +DateTime updated_at
    }

    class LocationUpdate {
        +Integer id [PK]
        +String booking_id [FK]
        +String partner_id [FK]
        +Float lat
        +Float lng
        +DateTime created_at
    }

    class Message {
        +String id [PK]
        +String booking_id [FK]
        +String sender_id
        +String sender_role
        +String body
        +DateTime created_at
    }

    %% Relationships
    Customer "1" -- "0..*" Booking : makes
    Partner "1" -- "0..*" Booking : fulfills
    ServiceCategory "1" -- "0..*" Booking : categorizes
    
    Booking "1" -- "0..1" Review : receives
    Customer "1" -- "0..*" Review : writes
    Partner "1" -- "0..*" Review : receives

    Partner "1" -- "0..*" PartnerDocument : submits
    
    Booking "1" -- "0..*" LocationUpdate : tracks
    Partner "1" -- "0..*" LocationUpdate : updates

    Booking "1" -- "0..*" Message : contains
```
