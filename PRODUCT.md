# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

IIIT Sri City students signing in with college Google accounts, choosing their course sections and preparing for exams. The owner confirmed this audience on 2026-12-04. The initial catalog covers semesters 1–4 for CSE, AI & Data Science and ECE, sourced from the institute's website.

## Product Purpose

Recap answers questions from students' course slides and notes, including handwriting, with citations to the original page. Success means weekly campus use and measured answer quality.

## Operating Context

Students enroll in sections identified by course, instructor and term. Material and conversations remain inside the enrolled section. The first release targets web; Expo mobile and voice follow later.

## Capabilities and Constraints

React 19/Vite web, Express 5 API, Supabase Auth, Postgres/pgvector and Drizzle. Local development uses Docker. Google sign-in requires OAuth configuration. Public curricula supply course metadata, not current teaching assignments. Do not invent instructors, sections, term dates, student counts or quality metrics.

## Brand Commitments

The name is Recap. The owner confirmed there are no existing brand assets. Aceternity UI and React Bits are component research references; they do not set the visual identity.

## Evidence on Hand

The requirements and architecture live in `docs/`. Official curriculum source links will accompany the catalog. There are no uploaded pilot slides or measured answer-quality results yet.

## Product Principles

- Cite original pages so students can check answers.
- Keep course-section access explicit and enforced.
- Abstain when the material does not support an answer.
- Represent setup, empty and failure states truthfully.

## Accessibility & Inclusion

Support mobile browsers, keyboard access, screen readers and sufficient contrast. Future spoken answers need visible captions and a text fallback.
