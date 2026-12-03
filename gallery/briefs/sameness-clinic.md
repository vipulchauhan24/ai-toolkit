# Sameness brief 3: clinic scheduling

| Field | Value |
| ----- | ----- |
| Used for | The sameness test of plan section 2.3 (see `sameness-finance.md`) |
| Fiction | Slotwell and everything in it is invented. Nothing here is a real clinic, patient or person |
| Field | clinic scheduling |
| Kind of product | `smb-admin` with `workspace` traits (taste-skill) |
| Written | 2026-12-03, in Phase 0 |

## Product

Slotwell is appointment scheduling for small clinics of 3 to 12 staff (physiotherapy, dental, optometry). It shows
each clinician's day, books and moves appointments, sends reminders, and shows who did not turn up. Patients book
and cancel through a link; staff work in the app. It holds appointment times and names, not clinical notes.

## People

*   **Front-desk coordinator** (lives in the day view from 8 to 6, books and moves appointments by phone). **Clinicians**
    (look at their own day). **Practice manager** (reads no-shows and utilisation weekly).
*   Used on a desktop at the front desk, on a tablet in treatment rooms, on a phone by clinicians.

## The overview screen (the one compared)

*   Its one question: is today's schedule full, and what needs a decision?
*   Shows: today's appointments by clinician as a day grid (08:00 to 17:00), the gaps that can still be filled, 3
    appointments waiting for confirmation, 2 cancellations since yesterday, and the first free slot this week.
*   The most frequent job: book a patient into a gap.

## Data

*   Clinic: Marlow Road Physio (invented), Tuesday 1 December 2026, 5 clinicians, 31 appointments today.
*   Clinicians: Amara Obi, Lukas Brandt, Noor Haddad, Sabine Fournier, Kofi Mensah.
*   A 30-minute gap for Noor at 11:30 and a 60-minute gap for Lukas at 14:00. One cancellation: a 09:00 with Amara.
*   Patients appear by first name and initial only ("Dina K."), because the front desk screen faces the waiting room.

## Other screens in this brief (not built for the sameness test)

Booking form, patient record, week calendar, reminders, settings.

## Tone

Warm but brisk. The coordinator is on the phone while using it.
