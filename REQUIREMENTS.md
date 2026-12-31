# REQUIREMENTS.md

# Real Estate CRM — Business Requirements

## 1. Project Overview
Build a professional CRM application for real estate companies to manage customer inquiries, leads, properties, sales executives, follow-ups, site visits, bookings and customer relationships through a centralized platform. The application should support the complete sales lifecycle, from initial customer inquiry to property booking and customer conversion.

## 2. User Roles & Permission Matrix
Roles: Super Admin, Admin, Sales Manager, Sales Executive.

### Permission Matrix
| Module / Operation | View | Create | Edit | Delete | Assign | Approve | Export |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| User & Role Management | All (SA) | All (SA) | All (SA) | All (SA) | All (SA) | All (SA) | All (SA) |
| Master Configurations | All (SA, A) | All (SA, A) | All (SA, A) | All (SA, A) | N/A | N/A | All (SA, A) |
| Lead Management | Team (SM) / Own (SE) | All (SM) / Own (SE) | Team (SM) / Own (SE) | Admin Only | All (SM) | N/A | Team (SM) / Own (SE) |
| Customer Management | Team (SM) / Own (SE) | All (SM) / Own (SE) | Team (SM) / Own (SE) | Admin Only | All (SM) | N/A | Team (SM) / Own (SE) |
| Property Management | All | Admin Only | Admin Only | Admin Only | N/A | N/A | All |
| Follow-up Management | Team (SM) / Own (SE) | Team (SM) / Own (SE) | Team (SM) / Own (SE) | Admin Only | Team (SM) | N/A | Team (SM) / Own (SE) |
| Site Visit Management | Team (SM) / Own (SE) | Team (SM) / Own (SE) | Team (SM) / Own (SE) | Admin Only | Team (SM) | N/A | Team (SM) / Own (SE) |
| Booking Management | Team (SM) / Own (SE) | Team (SM) / Own (SE) | Team (SM) / Own (SE) | Admin Only | Team (SM) | SM / Admin | Team (SM) / Own (SE) |

*Key: SA = Super Admin, A = Admin, SM = Sales Manager, SE = Sales Executive.*

## 3. User Roles & Permission Management
- [[REQ-ROLE-001]] Super Admin: Complete system access, role definition, and permission configuration.
- [[REQ-ROLE-002]] Admin: Manage business modules, employees, properties, and configurations.
- [[REQ-ROLE-003]] Sales Manager: Manage sales teams, assign leads, monitor performance, approve bookings.
- [[REQ-ROLE-004]] Sales Executive: Manage assigned leads, customer interactions, follow-ups, site visits, and bookings.
- [[REQ-USR-001]] Secure Authentication: Login/Logout, Forgot/Reset Password, Change Password.
- [[REQ-USR-002]] Profile Management: View and edit personal user details.
- [[REQ-USR-003]] User Lifecycle: Create, edit, activate, deactivate, assign roles and teams.
- [[REQ-USR-004]] Authorization & Sessions: JWT session management, RBAC enforcement.

## 4. Dashboard Module
- [[REQ-DSH-001]] Role-based dashboards displaying:
  - Total, New, Assigned, Qualified, Converted, and Lost leads.
  - Lead conversion rate (% converted / total qualified).
  - Monthly booking statistics and total sales revenue.
  - Pending, overdue, and upcoming follow-ups.
  - Scheduled, completed, and cancelled site visits.
  - Property availability status breakdown.
- [[REQ-DSH-002]] Filters: Date-range, sales team, individual sales executive, lead source.

## 5. Master Configuration Module
- [[REQ-MST-001]] Configurable masters: Lead sources, statuses, property types, amenities, locations, follow-up types, booking statuses, lost lead reasons, cancellation reasons.
- [[REQ-MST-002]] Reference Integrity: Prevent deletion of master records referenced by active entities.

## 6. Lead Management Module
- [[REQ-LEA-001]] Record capture: Customer name, email, phone, location, budget, preferred property type, requirements, source, priority.
- [[REQ-LEA-002]] Status Transitions:
  - `New` → `Assigned` (Condition: Executive mapped)
  - `Assigned` → `Contacted` (Condition: Logged initial interaction)
  - `Contacted` → `Qualified` (Condition: Budget & property preference matched)
  - `Qualified` → `Site Visit` (Condition: Visit scheduled)
  - `Site Visit` → `Negotiation` (Condition: Visit marked completed & interest logged)
  - `Negotiation` → `Converted` (Condition: Booking request created)
  - `Any Active` → `Lost` (Condition: Mandatory lost lead reason provided)
- [[REQ-LEA-003]] Features: Individual and bulk assignment, duplicate detection by email/phone, notes, document attachments, activity log.
- [[REQ-LEA-004]] Data Listing: Server-side pagination, multi-column sorting, searching, and filtering.

## 7. Customer Management Module
- [[REQ-CUS-001]] Customer creation via lead conversion or direct entry.
- [[REQ-CUS-002]] Record details: Contact info, communication logs, preference history, documents, associated bookings/visits.
- [[REQ-CUS-003]] Data Listing: Server-side pagination, searching, sorting, and filtering.

## 8. Property Management Module
- [[REQ-PRO-001]] Property Hierarchy: Project → Building/Tower → Individual Unit.
- [[REQ-PRO-002]] Status Transitions:
  - `Available` → `Reserved` (Condition: Temporary block request)
  - `Reserved` → `Booked` (Condition: Booking request approved)
  - `Booked` → `Sold` (Condition: Booking marked completed & full payment recorded)
  - `Reserved/Booked` → `Available` (Condition: Booking rejected or cancelled)
- [[REQ-PRO-003]] Business Rules: Strict concurrency lock preventing multi-booking of the same unit.
- [[REQ-PRO-004]] Data Listing: Server-side pagination, filter by location, price, type, availability.

## 9. Follow-up Management Module
- [[REQ-FOL-001]] Types: Calls, Emails, Meetings, Site Visit Follow-ups.
- [[REQ-FOL-002]] Features: Schedule, assign, log notes/outcome, reschedule with history tracking, mark completed, cancel with reason.
- [[REQ-FOL-003]] Overdue Logic: Automatically mark follow-up as `Overdue` if past scheduled date/time and status is `Pending`.
- [[REQ-FOL-004]] Data Listing: Server-side pagination, filter by status, executive, date, follow-up type.

## 10. Site Visit Management Module
- [[REQ-VIS-001]] Scheduling: Link property unit, customer, executive, date, time.
- [[REQ-VIS-002]] Statuses: `Scheduled`, `Completed`, `Cancelled`, `No-show`.
- [[REQ-VIS-003]] Post-visit: Mandatory post-visit feedback and customer interest rating (High/Medium/Low).
- [[REQ-VIS-004]] Data Listing: Server-side pagination, filter by date, executive, property, status.

## 11. Booking Management Module
- [[REQ-BOK-001]] Workflow & Conditions:
  - `Pending Approval`: Created by Executive with agreed price, booking amount, payment ref, uploaded docs.
  - `Approved`: Authorized by Sales Manager / Admin.
  - `Confirmed`: Payment reference verified.
  - `Completed`: Final sale settlement done.
  - `Rejected`: Sales Manager rejects request with mandatory reason → Unit released back to `Available`.
  - `Cancelled`: Approved booking cancelled with reason → Unit released back to `Available`.
- [[REQ-BOK-002]] Document Generation: Downloadable booking confirmation PDF containing booking reference ID, customer details, property unit details, and payment summary.
- [[REQ-BOK-003]] Data Listing: Server-side pagination, filter by booking status, customer, executive, date-range.

## 12. Employee & Sales Team Management
- [[REQ-EMP-001]] Structure: Employee profiles, team creation, Manager-to-Executive reporting structure.
- [[REQ-EMP-002]] Inactivity Rule: Deactivating an employee triggers a prompt to reassign active leads, follow-ups, and site visits to another executive.

## 13. Reports and Analytics
- [[REQ-REP-001]] Standard Reports: Lead Status, Lead Source, Conversion Rates, Employee Performance, Follow-ups, Site Visits, Property Status, Sales & Cancellations.
- [[REQ-REP-002]] Controls: Date-range picker, server-side data processing, CSV and Excel export.

## 14. Notification Module
- [[REQ-NOT-001]] Trigger Events: Lead assignment, overdue follow-up, upcoming visit, booking approval/rejection/cancellation.
- [[REQ-NOT-002]] Features: In-application notification center, unread count badge, mark individual or all as read, notification deep-linking to relevant records.

## 15. Audit and Activity History
- [[REQ-AUD-001]] Audit Trail: Capture user, timestamp, IP address, module, entity ID, action (Create/Update/Delete/Status Change), and old vs new values.
- [[REQ-AUD-002]] Access: Restricted exclusively to Super Admin and Admin roles.

## 16. Common Functional & Performance Requirements
- [[REQ-GEN-001]] UI/UX: Modern, responsive Angular interface, standardized tables, reusable form controls, confirmation modals.
- [[REQ-GEN-002]] Server-Side Standard: Server-side pagination, multi-field searching, multi-column sorting, and complex filtering mandatory across all major list endpoints.
- [[REQ-GEN-003]] Soft Delete & Uploads: Standardized soft delete (`isDeleted` flag); file upload validation (max size, allowed MIME types).

## 17. Non-Functional Requirements
- [[REQ-NFR-001]] Security: JWT auth, RBAC, input sanitization, rate limiting, HTTPS enforcement.
- [[REQ-NFR-002]] Maintainability & Scalability: Clean layered backend architecture, modular frontend structure, documented endpoints.

## 18. Acceptance Criteria (Module-Wise)
- **Authentication:** Users cannot access protected routes without valid JWT; invalid credentials return proper error messages.
- **Leads:** Lead duplicate detection blocks identical phone/email entry; status transitions strictly follow configured rules.
- **Properties:** Dual booking of the same unit concurrently is impossible; unit state updates immediately upon booking approval.
- **Follow-ups:** Scheduled follow-ups past deadline cleanly transition to overdue status; completion requires outcome notes.
- **Bookings:** PDF confirmation generates correctly with valid reference ID; rejecting/cancelling a booking releases property unit to `Available`.
- **Notifications:** Notifications are generated instantly upon trigger events and reflect correct read/unread status upon user action.

## 19. Out of Scope
- Full accounting/financial ERP.
- Online payment gateway integration (manual payment reference only).
- Loan and mortgage processing.
- External messaging channels (WhatsApp, SMS, Email integration).
- AI-based lead scoring.
- Mobile native apps.
- Multi-tenant SaaS architecture.
- Microservices architecture.

## 20. Open Questions & Unresolved Business Decisions
1. **Soft Delete Visibility:** Should soft-deleted records be viewable by Admins via an "Archived" view, or completely hidden from all UI components?
2. **File Size/Type Constraints:** What are the exact size limits (e.g., 5MB per document) and allowed MIME types (e.g., PDF, PNG, JPG) for property and booking attachments?
3. **Grace Period for Reserved Units:** How many hours should a unit remain in `Reserved` status before automatically reverting to `Available` if no booking request is submitted?
