# Security Specification for Smart Health Center Platform

This document outlines the data invariants, threat model (Dirty Dozen Payloads), and security test scenarios for the Smart Health platform's Firebase Firestore database.

## 1. Data Invariants

* **Identity & Access Management:**
  * No user profile can exist in the `/users/{userId}` collection without corresponding authentication in Firebase Auth.
  * Privilege level (`role`) must be either `Admin` or `PHC User`. 
  * Users cannot elevate their own role from `PHC User` to `Admin`.
  * Users can only read/write their own user profile, except for `Admin` who has elevated rights.

* **Health Center Facility Management:**
  * Health centers are publicly/authenticated read-only for general staff.
  * Only `Admin` users can create or delete health center documents.
  * A `PHC User` can update ONLY operational reporting metrics (`paracetamol_stock`, `available_beds`, `doctor_present`, `daily_footfall`, `vaccine_vials`, `anti_venom`, `remarks`, `staff_attendance`). They are strictly blocked from editing core fields like `name`, `type`, `address`, `latitude`, `longitude`, `email`, etc.

---

## 2. The "Dirty Dozen" Attack Payloads

The following payloads attempt to break the platform's security and must be blocked with `PERMISSION_DENIED`.

### Attack 1: Self-Privilege Escalation on Signup
* **Target:** `/users/hacker_uid`
* **Payload:** `{ "fullName": "Hacker", "email": "hacker@test.com", "role": "Admin", "createdAt": "2026-07-07T12:00:00Z" }`
* **Vulnerability Attempted:** Registering as an Admin directly without verification.

### Attack 2: Modifying Someone Else's User Profile
* **Target:** `/users/victim_uid`
* **Payload:** `{ "fullName": "Victim Updated", "email": "victim@test.com", "role": "PHC User", "createdAt": "2026-07-07T12:00:00Z" }`
* **Vulnerability Attempted:** Tampering with another user's profile metadata.

### Attack 3: Self-Assigned Role Elevation (Update)
* **Target:** `/users/phc_user_uid`
* **Payload:** `{ "fullName": "PHC User", "email": "phc@test.com", "role": "Admin", "createdAt": "2026-07-07T12:00:00Z" }`
* **Vulnerability Attempted:** Changing role from `PHC User` to `Admin` on existing profile.

### Attack 4: Shadow Fields / Extra Keys Injection on Register
* **Target:** `/users/new_user_uid`
* **Payload:** `{ "fullName": "New User", "email": "new@test.com", "role": "PHC User", "createdAt": "2026-07-07T12:00:00Z", "ghostField": "maliciousValue" }`
* **Vulnerability Attempted:** Injecting unexpected fields to bypass schema validation.

### Attack 5: Unauthenticated Health Center Creation
* **Target:** `/health_centres/new_facility`
* **Payload:** `{ "name": "Fake Facility", "type": "Hospital", "address": "123 Fake St" }`
* **Vulnerability Attempted:** Adding facilities without signing in.

### Attack 6: Facility Creation by PHC User
* **Target:** `/health_centres/new_facility`
* **Payload:** `{ "name": "Unauthorized PHC", "type": "Clinic", "address": "456 Village Rd" }`
* **Vulnerability Attempted:** General staff attempting to create a new health center document.

### Attack 7: Facility Deletion by PHC User
* **Target:** `/health_centres/facility_abc`
* **Payload:** `DELETE /health_centres/facility_abc`
* **Vulnerability Attempted:** General staff attempting to remove clinical records.

### Attack 8: Core Field Poisoning by PHC User (Shadow Update)
* **Target:** `/health_centres/facility_abc`
* **Payload:** `{ "name": "Hacked Name", "address": "New Ransom Address", "paracetamol_stock": 250 }`
* **Vulnerability Attempted:** General staff updating core credentials under the guise of an operational report.

### Attack 9: Rating Hijack / Artificial Rating Boost
* **Target:** `/health_centres/facility_abc`
* **Payload:** `{ "rating": 5.0 }` (sent by standard user or non-Admin)
* **Vulnerability Attempted:** Standard user manually boosting a facility rating.

### Attack 10: Value Type Poisoning / Denial of Wallet
* **Target:** `/health_centres/facility_abc`
* **Payload:** `{ "paracetamol_stock": "A LOT OF STOCK" }` (String instead of Number)
* **Vulnerability Attempted:** Injecting malformed types to crash parsing/sorting routines.

### Attack 11: Oversized Remark Injection
* **Target:** `/health_centres/facility_abc`
* **Payload:** `{ "remarks": "[Very long string over 50KB]" }`
* **Vulnerability Attempted:** Resource exhaustion and database size bloat.

### Attack 12: Timestamp Spoofing
* **Target:** `/health_centres/facility_abc`
* **Payload:** `{ "updatedAt": "1999-01-01T00:00:00Z" }`
* **Vulnerability Attempted:** Setting ancient dates to confuse update sequencing.

---

## 3. Test Runner Scenario Design

We will write and deploy the rules defined below to guarantee these attacks are strictly blocked.
