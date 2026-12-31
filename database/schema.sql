-- =============================================================================
-- Doctory (دكتوري) — PostgreSQL / Supabase Core Schema
-- Includes: Identity, Doctors & Clinics, Atomic Live Queue, Verified Reviews,
--           AI Health Assistant, Health Records & Medications, Labs & Pharmacies
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ENUMS
-- -----------------------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM (
        'patient', 'doctor', 'secretary', 'lab_admin', 'pharmacy_admin', 'super_admin'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE gender_type AS ENUM ('male', 'female');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE verification_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE booking_mode AS ENUM ('queue_number', 'time_slot');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE staff_role AS ENUM ('secretary', 'assistant');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE exception_status AS ENUM ('closed', 'delayed', 'custom_hours');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE queue_session_status AS ENUM ('not_started', 'running', 'paused', 'ended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE appointment_source AS ENUM ('app', 'walk_in', 'phone');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE visit_type AS ENUM ('consultation', 'follow_up', 'telemedicine');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE appointment_status AS ENUM (
        'booked', 'checked_in', 'in_progress', 'completed', 'skipped', 'cancelled', 'no_show'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('pay_at_clinic', 'paid_online', 'refunded');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE review_status AS ENUM ('published', 'flagged', 'hidden');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE ai_context_type AS ENUM (
        'symptom_check', 'prescription_ocr', 'lab_analysis', 'imaging_help'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE document_type AS ENUM ('prescription', 'lab_test', 'imaging');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 2. IDENTITY, FAMILY, AREAS & SPECIALTIES (MVP)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone       TEXT UNIQUE NOT NULL,
    email       TEXT UNIQUE,
    full_name   TEXT NOT NULL,
    role        user_role NOT NULL DEFAULT 'patient',
    avatar_url  TEXT,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS family_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name       TEXT NOT NULL,
    relation        TEXT NOT NULL,
    birth_year      INT CHECK (birth_year BETWEEN 1900 AND 2100),
    gender          gender_type,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS areas (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    governorate TEXT NOT NULL,
    name_ar     TEXT NOT NULL,
    name_en     TEXT,
    center_lat  DOUBLE PRECISION,
    center_lng  DOUBLE PRECISION,
    UNIQUE (governorate, name_ar)
);

CREATE TABLE IF NOT EXISTS specialties (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id   UUID REFERENCES specialties(id) ON DELETE SET NULL,
    name_ar     TEXT NOT NULL,
    name_en     TEXT,
    slug        TEXT UNIQUE NOT NULL,
    icon        TEXT,
    sort_order  INT NOT NULL DEFAULT 0
);

-- -----------------------------------------------------------------------------
-- 3. DOCTORS, CLINICS & SCHEDULES (MVP)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctors (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    display_name        TEXT NOT NULL DEFAULT '',
    specialty_id        UUID NOT NULL REFERENCES specialties(id),
    title               TEXT NOT NULL, -- أخصائي، استشاري، أستاذ دكتور
    license_number      TEXT,
    license_doc_url     TEXT,
    bio                 TEXT,
    years_experience    INT NOT NULL DEFAULT 0 CHECK (years_experience >= 0),
    avg_rating          NUMERIC(2,1) NOT NULL DEFAULT 0.0 CHECK (avg_rating BETWEEN 0 AND 5),
    review_count        INT NOT NULL DEFAULT 0 CHECK (review_count >= 0),
    verification_status verification_status NOT NULL DEFAULT 'pending',
    is_featured         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinics (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id               UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    name                    TEXT NOT NULL,
    area_id                 UUID NOT NULL REFERENCES areas(id),
    address                 TEXT NOT NULL,
    lat                     DOUBLE PRECISION NOT NULL,
    lng                     DOUBLE PRECISION NOT NULL,
    phone                   TEXT,
    consultation_fee        NUMERIC(10,2) NOT NULL CHECK (consultation_fee >= 0),
    follow_up_fee           NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (follow_up_fee >= 0),
    follow_up_days          INT NOT NULL DEFAULT 14,
    booking_mode            booking_mode NOT NULL DEFAULT 'queue_number',
    avg_minutes_per_patient INT NOT NULL DEFAULT 15 CHECK (avg_minutes_per_patient BETWEEN 3 AND 120),
    is_active               BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinic_staff (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id   UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    staff_role  staff_role NOT NULL DEFAULT 'secretary',
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (clinic_id, user_id)
);

CREATE TABLE IF NOT EXISTS clinic_schedules (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id    UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    day_of_week  SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time   TIME NOT NULL,
    end_time     TIME NOT NULL,
    max_patients INT CHECK (max_patients > 0),
    is_active    BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (end_time > start_time)
);

CREATE TABLE IF NOT EXISTS clinic_exceptions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id       UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    exception_date  DATE NOT NULL,
    status          exception_status NOT NULL,
    delay_minutes   INT NOT NULL DEFAULT 0 CHECK (delay_minutes >= 0),
    note            TEXT,
    UNIQUE (clinic_id, exception_date)
);

-- -----------------------------------------------------------------------------
-- 4. LIVE QUEUE & APPOINTMENTS (MVP)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS queue_sessions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clinic_id           UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    session_date        DATE NOT NULL,
    current_number      INT NOT NULL DEFAULT 0 CHECK (current_number >= 0),
    last_issued_number  INT NOT NULL DEFAULT 0 CHECK (last_issued_number >= 0),
    status              queue_session_status NOT NULL DEFAULT 'not_started',
    delay_minutes       INT NOT NULL DEFAULT 0 CHECK (delay_minutes >= 0),
    started_at          TIMESTAMPTZ,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (clinic_id, session_date)
);

CREATE TABLE IF NOT EXISTS appointments (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    queue_session_id    UUID NOT NULL REFERENCES queue_sessions(id) ON DELETE CASCADE,
    clinic_id           UUID NOT NULL REFERENCES clinics(id),
    doctor_id           UUID NOT NULL REFERENCES doctors(id),
    booked_by_user_id   UUID REFERENCES users(id) ON DELETE SET NULL,
    family_member_id    UUID REFERENCES family_members(id) ON DELETE SET NULL,
    patient_name        TEXT NOT NULL,
    patient_phone       TEXT,
    appointment_date    DATE NOT NULL,
    queue_number        INT NOT NULL CHECK (queue_number > 0),
    source              appointment_source NOT NULL DEFAULT 'app',
    visit_type          visit_type NOT NULL DEFAULT 'consultation',
    status              appointment_status NOT NULL DEFAULT 'booked',
    fee_at_booking      NUMERIC(10,2) NOT NULL DEFAULT 0,
    payment_status      payment_status NOT NULL DEFAULT 'pay_at_clinic',
    checkin_qr_token    TEXT UNIQUE DEFAULT encode(gen_random_bytes(12), 'hex'),
    checked_in_at       TIMESTAMPTZ,
    started_at          TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (queue_session_id, queue_number)
);

CREATE INDEX IF NOT EXISTS idx_appointments_clinic_date ON appointments(clinic_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments(booked_by_user_id, appointment_date DESC);

-- -----------------------------------------------------------------------------
-- 5. VERIFIED REVIEWS (MVP)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id       UUID UNIQUE NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    doctor_id            UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    clinic_id            UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
    user_id              UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    overall_rating       SMALLINT NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
    wait_time_rating     SMALLINT CHECK (wait_time_rating BETWEEN 1 AND 5),
    cleanliness_rating   SMALLINT CHECK (cleanliness_rating BETWEEN 1 AND 5),
    communication_rating SMALLINT CHECK (communication_rating BETWEEN 1 AND 5),
    comment              TEXT,
    doctor_reply         TEXT,
    status               review_status NOT NULL DEFAULT 'published',
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 6. AI HEALTH ASSISTANT, HEALTH RECORDS & MEDICATIONS (MVP + P2)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_conversations (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    context_type             ai_context_type NOT NULL DEFAULT 'symptom_check',
    recommended_specialty_id UUID REFERENCES specialties(id),
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_messages (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id   UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
    sender            TEXT NOT NULL CHECK (sender IN ('user', 'assistant')),
    content           TEXT NOT NULL,
    attachment_url    TEXT,
    structured_result JSONB,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS health_documents (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    family_member_id  UUID REFERENCES family_members(id) ON DELETE SET NULL,
    appointment_id    UUID REFERENCES appointments(id) ON DELETE SET NULL,
    doc_type          document_type NOT NULL,
    title             TEXT NOT NULL,
    file_url          TEXT NOT NULL,
    ai_summary        JSONB,
    document_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescriptions (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id    UUID UNIQUE NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    doctor_id         UUID NOT NULL REFERENCES doctors(id),
    patient_user_id   UUID REFERENCES users(id),
    diagnosis         TEXT,
    notes             TEXT,
    next_visit_date   DATE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescription_items (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prescription_id   UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
    item_type         TEXT NOT NULL CHECK (item_type IN ('medicine', 'lab_test', 'imaging')),
    name              TEXT NOT NULL,
    dosage            TEXT,
    duration_days     INT
);

CREATE TABLE IF NOT EXISTS medication_reminders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prescription_id UUID REFERENCES prescriptions(id) ON DELETE SET NULL,
    medicine_name   TEXT NOT NULL,
    dosage          TEXT NOT NULL,
    schedule_times  TIME[] NOT NULL,
    start_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date        DATE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS medication_logs (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reminder_id   UUID NOT NULL REFERENCES medication_reminders(id) ON DELETE CASCADE,
    scheduled_at  TIMESTAMPTZ NOT NULL,
    status        TEXT NOT NULL CHECK (status IN ('taken', 'snoozed', 'missed')),
    acted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 7. LABS & PHARMACIES ECOSYSTEM (P2 & P3)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS labs (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_user_id       UUID REFERENCES users(id),
    name                TEXT NOT NULL,
    logo_url            TEXT,
    verification_status verification_status NOT NULL DEFAULT 'pending',
    avg_rating          NUMERIC(2,1) NOT NULL DEFAULT 0.0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lab_branches (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_id              UUID NOT NULL REFERENCES labs(id) ON DELETE CASCADE,
    area_id             UUID NOT NULL REFERENCES areas(id),
    address             TEXT NOT NULL,
    lat                 DOUBLE PRECISION NOT NULL,
    lng                 DOUBLE PRECISION NOT NULL,
    supports_home_visit BOOLEAN NOT NULL DEFAULT TRUE,
    home_visit_fee      NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS lab_test_catalog (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code        TEXT UNIQUE NOT NULL,
    name_ar     TEXT NOT NULL,
    name_en     TEXT NOT NULL,
    category    TEXT
);

CREATE TABLE IF NOT EXISTS lab_prices (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lab_id           UUID NOT NULL REFERENCES labs(id) ON DELETE CASCADE,
    test_id          UUID NOT NULL REFERENCES lab_test_catalog(id) ON DELETE CASCADE,
    price            NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    turnaround_hours INT NOT NULL DEFAULT 24,
    UNIQUE (lab_id, test_id)
);

CREATE TABLE IF NOT EXISTS lab_orders (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    branch_id        UUID NOT NULL REFERENCES lab_branches(id),
    prescription_id  UUID REFERENCES prescriptions(id),
    is_home_visit    BOOLEAN NOT NULL DEFAULT FALSE,
    total_price      NUMERIC(10,2) NOT NULL DEFAULT 0,
    status           TEXT NOT NULL DEFAULT 'booked',
    result_file_url  TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacies (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_user_id       UUID REFERENCES users(id),
    name                TEXT NOT NULL,
    verification_status verification_status NOT NULL DEFAULT 'pending',
    avg_rating          NUMERIC(2,1) NOT NULL DEFAULT 0.0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_branches (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pharmacy_id     UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    area_id         UUID NOT NULL REFERENCES areas(id),
    address         TEXT NOT NULL,
    lat             DOUBLE PRECISION NOT NULL,
    lng             DOUBLE PRECISION NOT NULL,
    is_24_hours     BOOLEAN NOT NULL DEFAULT FALSE,
    delivers        BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS pharmacy_orders (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prescription_id  UUID REFERENCES prescriptions(id),
    prescription_img TEXT,
    delivery_address TEXT,
    status           TEXT NOT NULL DEFAULT 'awaiting_quotes',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pharmacy_order_quotes (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id          UUID NOT NULL REFERENCES pharmacy_orders(id) ON DELETE CASCADE,
    pharmacy_id       UUID NOT NULL REFERENCES pharmacies(id) ON DELETE CASCADE,
    total_price       NUMERIC(10,2) NOT NULL,
    availability_note TEXT,
    eta_minutes       INT,
    is_accepted       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 8. ATOMIC QUEUE & VERIFIED REVIEW FUNCTIONS / TRIGGERS
-- -----------------------------------------------------------------------------

-- Atomic ticket issuance: guarantees no two patients (app, walk_in, phone) get the same queue_number
CREATE OR REPLACE FUNCTION issue_queue_ticket(
    p_clinic_id         UUID,
    p_appointment_date  DATE,
    p_patient_name      TEXT,
    p_patient_phone     TEXT DEFAULT NULL,
    p_user_id           UUID DEFAULT NULL,
    p_family_member_id  UUID DEFAULT NULL,
    p_source            appointment_source DEFAULT 'app',
    p_visit_type        visit_type DEFAULT 'consultation'
) RETURNS appointments
LANGUAGE plpgsql
AS $$
DECLARE
    v_session   queue_sessions;
    v_clinic    clinics;
    v_next_num  INT;
    v_appt      appointments;
BEGIN
    SELECT * INTO v_clinic FROM clinics WHERE id = p_clinic_id AND is_active = TRUE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Clinic not found or inactive';
    END IF;

    INSERT INTO queue_sessions (clinic_id, session_date)
    VALUES (p_clinic_id, p_appointment_date)
    ON CONFLICT (clinic_id, session_date) DO NOTHING;

    SELECT * INTO v_session
    FROM queue_sessions
    WHERE clinic_id = p_clinic_id AND session_date = p_appointment_date
    FOR UPDATE;

    v_next_num := v_session.last_issued_number + 1;

    UPDATE queue_sessions
    SET last_issued_number = v_next_num,
        updated_at = NOW()
    WHERE id = v_session.id;

    INSERT INTO appointments (
        queue_session_id, clinic_id, doctor_id, booked_by_user_id, family_member_id,
        patient_name, patient_phone, appointment_date, queue_number, source, visit_type,
        fee_at_booking
    ) VALUES (
        v_session.id, p_clinic_id, v_clinic.doctor_id, p_user_id, p_family_member_id,
        p_patient_name, p_patient_phone, p_appointment_date, v_next_num, p_source, p_visit_type,
        CASE WHEN p_visit_type = 'follow_up' THEN v_clinic.follow_up_fee ELSE v_clinic.consultation_fee END
    )
    RETURNING * INTO v_appt;

    RETURN v_appt;
END;
$$;

-- Enforce verified reviews: appointment must be completed and belong to the reviewing user
CREATE OR REPLACE FUNCTION enforce_verified_review()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_appt appointments;
BEGIN
    SELECT * INTO v_appt FROM appointments WHERE id = NEW.appointment_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment does not exist';
    END IF;

    IF v_appt.status <> 'completed' THEN
        RAISE EXCEPTION 'Cannot review an appointment that is not completed';
    END IF;

    IF v_appt.booked_by_user_id IS DISTINCT FROM NEW.user_id THEN
        RAISE EXCEPTION 'Only the patient who booked this completed visit can review it';
    END IF;

    NEW.doctor_id := v_appt.doctor_id;
    NEW.clinic_id := v_appt.clinic_id;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_verified_review ON reviews;
CREATE TRIGGER trg_enforce_verified_review
BEFORE INSERT ON reviews
FOR EACH ROW EXECUTE FUNCTION enforce_verified_review();

-- Automatically recalculate doctor avg_rating & review_count
CREATE OR REPLACE FUNCTION refresh_doctor_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_doctor_id UUID := COALESCE(NEW.doctor_id, OLD.doctor_id);
BEGIN
    UPDATE doctors d
    SET avg_rating = COALESCE((
            SELECT ROUND(AVG(r.overall_rating)::NUMERIC, 1)
            FROM reviews r
            WHERE r.doctor_id = v_doctor_id AND r.status = 'published'
        ), 0.0),
        review_count = (
            SELECT COUNT(*)
            FROM reviews r
            WHERE r.doctor_id = v_doctor_id AND r.status = 'published'
        )
    WHERE d.id = v_doctor_id;
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_refresh_doctor_rating ON reviews;
CREATE TRIGGER trg_refresh_doctor_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION refresh_doctor_rating();
