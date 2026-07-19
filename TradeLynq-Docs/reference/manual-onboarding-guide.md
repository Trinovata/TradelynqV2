# TradeLynq Manual Onboarding Guide

**Purpose:** internal SOP for onboarding customers and professionals when TradeLynq staff create or assist profiles on their behalf.

---

## Operating Rules

1. Do not publish a professional profile from a phone call alone if identity, contact details, or service claims are materially uncertain.
2. Do not mark anyone as business-verified without proof.
3. Do not treat under-18 professionals as standard self-serve operators.
4. If registration status is unclear, record it as unclear. Do not guess.
5. If the category is regulated or safety-sensitive, escalate to manual review before activation.

---

## Shared Intake Fields

Capture these for every manual onboarding record:

- full legal name
- display name or business name
- phone
- WhatsApp
- email
- role family: `customer` or `professional`
- subtype
- primary category
- service areas
- short description
- source of lead
- next follow-up date
- notes on verification status

---

## Customer Intake

Minimum fields:

- full name
- phone
- email
- area
- preferred contact method
- common job categories of interest

Optional fields:

- address
- household/project notes
- urgency level
- repeat customer flag

Use when:

- the person wants to browse or request services
- the person needs help creating an enquiry or booking

Do not collect KYC by default unless:

- they hit trust thresholds
- a dispute or fraud review requires it
- they need access to restricted flows

---

## Student Entrepreneur Intake

Minimum fields:

- full legal name
- display/trading name
- date of birth
- government ID
- phone
- email
- school or programme
- category
- service areas
- short service summary
- sample work or portfolio if available

If under 18, also collect:

- parent/guardian full name
- parent/guardian phone
- parent/guardian email
- parent/guardian consent confirmation
- liability acknowledgement status

Routing rule:

- status must remain `manual_review_required` until consent and ID checks are complete

Red flags:

- regulated trade without adult supervision
- inconsistent identity details
- no guardian response for under-18 operator
- unsafe or prohibited service category

---

## Sole Trader / Freelancer Intake

Minimum fields:

- full legal name
- trading name
- phone
- WhatsApp
- email
- category
- service areas
- short bio
- pricing range
- registration status

Recommended supporting evidence:

- government ID
- proof of work or portfolio
- references
- registration proof if they say they are registered

Registration status options:

- using legal name / registration may not be required
- registration pending
- registered
- unclear

Never display a registration badge unless proof was reviewed.

---

## Registered Business Intake

Minimum fields:

- legal company name
- trading name if different
- contact person
- phone
- WhatsApp
- email
- category
- service areas
- employee range
- short business description
- business registration number or reference

Recommended supporting evidence:

- certificate of registration or incorporation
- website or social links
- logo or cover image
- service list or offering sheet

If they need help registering:

- mark `needs_registration_help`
- send or walk them through the ttconnect / Companies Registry path
- set follow-up reminder

---

## Fast-Track Registration Assist

Use when a professional wants to operate as a registered business but has not completed registration.

Collect:

- full legal name of applicant
- desired business name
- whether they want sole trader or company structure
- phone
- email
- whether a name search has already been done

Guide them to:

- ttconnect Companies Registry
- Registrar General / Companies Registry forms if needed

Admin notes to capture:

- registration_started_at
- expected follow-up date
- proof requested
- proof received

---

## Publishing Checklist

Before setting a professional profile live, confirm:

- contact details verified
- category and service area verified
- identity state recorded
- registration state recorded
- consent state recorded where required
- profile copy and media are safe to publish
- listing status is correct

---

## Contingency Rules

### Underage professional

- do not activate automatically
- require guardian-backed approval
- restrict unsafe or regulated categories

### Claims to be registered but no proof

- leave as unverified
- request proof
- do not award registration trust markers

### No email but has WhatsApp

- onboarding can proceed as draft or assisted profile
- email remains a follow-up requirement for mature workflow use

### Cold-call lead is interested but not ready

- create a lead record only
- do not publish
- schedule a follow-up

### Staff handoff

Every incomplete manual onboarding record must include:

- current status
- missing items
- last contact date
- next action
- owner

---

## Recommended CRM Statuses For Manual Onboarding

- `new_lead`
- `contacted`
- `documents_requested`
- `documents_received`
- `verification_review`
- `ready_to_publish`
- `published`
- `registration_help_needed`
- `stalled`

---

## Source References

- ttconnect Companies Registry: https://www.ttconnect.gov.tt/company-registry
- Registrar General overview: https://agla.gov.tt/registrar-general/
- Registration of Business Names Act, Chap. 82:85: https://agla.gov.tt/downloads/laws/82.85.pdf
