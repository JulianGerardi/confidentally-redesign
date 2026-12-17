# Patient portal screenshots

Captured 2026-12-15 from https://juliangerardi.github.io/patient-portal/#/ (the public demo; source ~/Desktop/Claude/patient-portal, read-only).
Viewport 390x844, deviceScaleFactor 3, so every PNG is 1170x2532. Playwright, mobile + touch. Demo session opened by setting `sessionStorage['pp-sesion']='1'` (the app's own demo flag), so no credentials were typed. Demo patient: Liseth Roman, clinic "Red Dental Studio".

| File | Route | What it shows |
|---|---|---|
| portal-home.png | `#/` | Overview. "Hi, Liseth!" header, patient card (P87350035), a "Needs your attention · 6" block with two proposed appointments (Confirm/Cancel) and "Document awaiting your signature", and the start of Questionnaire. Bottom tab bar: Home, Documents, Patient, Questionnaires, Plans. Note: the patient card's top edge sits under the blue band, which is how the app renders it. |
| portal-appointments.png | `#/appointments` | Upcoming (6) / Past (2) tabs. Date-chip list: Implant consultation (Proposed), Routine cleaning, Crown preparation #19, Implant placement (Proposed), Periodontal maintenance, Post-op check (Booked). Clean, no year shown. |
| portal-documents.png | `#/documents` | Search, then "To sign · 2" (Medical History Update, Clinical Note · Comprehensive exam), "Signed · 3" (Periodontal Consent, HIPAA Acknowledgement, Financial Policy), and "Expired and rejected · 2" with status pills. |
| portal-document-detail.png | `#/documents/d1` | Clinical Note · Comprehensive exam, "Pending Signature" pill, a "Read the whole document before signing." banner, the clinic letterhead and the note (Medical History, medications, allergies). Sticky Reject / Sign document bar. |
| portal-sign.png | `#/documents/d2` + "Sign document" | Signing bottom sheet over the blurred document. "Type" tab with "Liseth Roman" rendered as a script signature, consent checkbox checked ("I agree to sign this document electronically, with the same value as my handwritten signature."), Sign button enabled. |
| portal-treatment-plans.png | `#/treatments` | "Waiting for your decision · 1 plan to review" banner. Two plan cards: Implant restoration (Dr. Elena Martinez, Presented, $4,500) and Periodontal maintenance (Dr. Emily Chen, In progress, 50%, $520). |
| portal-treatment-options.png | `#/treatments/p1` | Implant restoration options. "Implant and crown on #19" (Recommended, selected, your portion $2,250, 3 visits) vs "Three-unit bridge #18–#20" (Alternative, $1,650, 2 visits, "$600 less · 1 fewer visit"). Summary card and an "Accept · $2,250" / Discard bar. |
| portal-questionnaires.png | `#/questionnaires` | "4 questionnaires to complete" banner. Encounter (Chief Complaint, Triage: In Progress) and Patient History (Family History: Completed; Oral, Social: Pending), each with a progress bar. |
| portal-patient-info.png | `#/more/patient` | Patient information: name with an Active pill, then General (gender, DOB, language) and Contact (phone, email, address). Plain and least distinctive. |

## Best 2 for the landing (two pastel cards with a phone cut off at the bottom)

1. **portal-sign.png**: "Patients sign from their phone". This one says the most at a glance. It shows a real signature, the e-sign consent sentence and the blue Sign button, and it ties into the site's main story (signed, defensible records). The sheet sits in the lower half, so for the cut-off-phone crop, either show the full phone or anchor the crop low.
2. **portal-treatment-options.png**: "Review and accept treatment plans". It reads well in the top 60% of the screen, which suits the cut-off framing: option cards, Recommended badge, cost per option and the comparison line.

Alternates: portal-documents.png (to sign / signed / expired lists; works well cropped at the top) and portal-home.png (best "this is the whole portal" shot, but it's busy and the patient card looks clipped). portal-appointments.png is the cleanest one for a small thumbnail.

## Copy facts visible in the portal (truthful claims only)
Patients can: confirm or cancel proposed appointments, see upcoming and past appointments, read documents and sign them (drawn or typed signature, with e-sign consent) or reject them, review treatment plans with options and costs and accept one, fill out questionnaires (chief complaint, triage, family/oral/social history), see their patient info and medical history (medication, surgeries, conditions, allergies), get notifications, and switch between family members ("Switch patient"). It also has an accessibility button in the header.

## Dates
The sample data uses 2026–2027 dates (for example "Dec 9, 2026", "Nov 19, 2026"). None of them look broken, but Dec 9 is listed under Upcoming even though it is already past as of 2026-12-15. The two recommended shots show no dates in the main area (portal-sign shows none; portal-treatment-options only has "Presented Nov 19, 2026" in small header text).
