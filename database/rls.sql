-- =============================================================================
-- Doctory (دكتوري) — Supabase Row-Level Security (RLS) Policies
-- Based on supabase/agent-skills & supabase-rls-auth-architect best practices:
--   1. Wrap auth.uid() in (select auth.uid()) for initPlan caching
--   2. Harden SECURITY DEFINER helpers with SET search_path = public
--   3. Strict tenant/clinic/patient isolation
-- =============================================================================

-- Helper: Check if current user is super_admin
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM users
        WHERE id = (select auth.uid()) AND role = 'super_admin' AND is_active = TRUE
    );
$$;

-- Helper: Check if current user can manage a given clinic (owner doctor or active secretary)
CREATE OR REPLACE FUNCTION can_manage_clinic(p_clinic_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM clinics c
        JOIN doctors d ON d.id = c.doctor_id
        WHERE c.id = p_clinic_id AND d.user_id = (select auth.uid())
    )
    OR EXISTS (
        SELECT 1 FROM clinic_staff cs
        WHERE cs.clinic_id = p_clinic_id
          AND cs.user_id = (select auth.uid())
          AND cs.is_active = TRUE
    )
    OR is_super_admin();
$$;

-- -----------------------------------------------------------------------------
-- Enable RLS on all tables
-- -----------------------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Public Read Catalogs (Areas, Specialties, Approved Doctors, Active Clinics)
-- -----------------------------------------------------------------------------
CREATE POLICY "areas_public_read" ON areas FOR SELECT USING (TRUE);
CREATE POLICY "specialties_public_read" ON specialties FOR SELECT USING (TRUE);

CREATE POLICY "doctors_public_read_approved" ON doctors
FOR SELECT USING (
    verification_status = 'approved'
    OR user_id = (select auth.uid())
    OR is_super_admin()
);

CREATE POLICY "clinics_public_read_active" ON clinics
FOR SELECT USING (
    is_active = TRUE
    OR can_manage_clinic(id)
);

CREATE POLICY "schedules_public_read" ON clinic_schedules
FOR SELECT USING (TRUE);

CREATE POLICY "exceptions_public_read" ON clinic_exceptions
FOR SELECT USING (TRUE);

-- -----------------------------------------------------------------------------
-- Users & Family Members
-- -----------------------------------------------------------------------------
CREATE POLICY "users_self_select" ON users
FOR SELECT USING (id = (select auth.uid()) OR is_super_admin());

CREATE POLICY "users_self_update" ON users
FOR UPDATE USING (id = (select auth.uid()))
WITH CHECK (id = (select auth.uid()));

CREATE POLICY "family_owner_all" ON family_members
FOR ALL USING (owner_user_id = (select auth.uid()))
WITH CHECK (owner_user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Clinic Management (Doctors & Secretaries)
-- -----------------------------------------------------------------------------
CREATE POLICY "clinics_manage_owner" ON clinics
FOR ALL USING (can_manage_clinic(id))
WITH CHECK (can_manage_clinic(id));

CREATE POLICY "queue_sessions_read_all" ON queue_sessions
FOR SELECT USING (TRUE);

CREATE POLICY "queue_sessions_manage_clinic" ON queue_sessions
FOR ALL USING (can_manage_clinic(clinic_id))
WITH CHECK (can_manage_clinic(clinic_id));

-- -----------------------------------------------------------------------------
-- Appointments
-- -----------------------------------------------------------------------------
CREATE POLICY "appointments_select_patient_or_clinic" ON appointments
FOR SELECT USING (
    booked_by_user_id = (select auth.uid())
    OR can_manage_clinic(clinic_id)
);

CREATE POLICY "appointments_insert_patient_or_clinic" ON appointments
FOR INSERT WITH CHECK (
    booked_by_user_id = (select auth.uid())
    OR can_manage_clinic(clinic_id)
);

CREATE POLICY "appointments_update_clinic_or_cancel_patient" ON appointments
FOR UPDATE USING (
    can_manage_clinic(clinic_id)
    OR (booked_by_user_id = (select auth.uid()) AND status = 'booked')
);

-- -----------------------------------------------------------------------------
-- Verified Reviews
-- -----------------------------------------------------------------------------
CREATE POLICY "reviews_public_read_published" ON reviews
FOR SELECT USING (
    status = 'published'
    OR user_id = (select auth.uid())
    OR can_manage_clinic(clinic_id)
);

CREATE POLICY "reviews_insert_owner_only" ON reviews
FOR INSERT WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "reviews_doctor_reply" ON reviews
FOR UPDATE USING (can_manage_clinic(clinic_id));

-- -----------------------------------------------------------------------------
-- AI Conversations, Health Documents & Medication Reminders (Strictly Private)
-- -----------------------------------------------------------------------------
CREATE POLICY "ai_conversations_owner_all" ON ai_conversations
FOR ALL USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "ai_messages_owner_all" ON ai_messages
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM ai_conversations c
        WHERE c.id = ai_messages.conversation_id AND c.user_id = (select auth.uid())
    )
);

CREATE POLICY "health_documents_owner_all" ON health_documents
FOR ALL USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "medication_reminders_owner_all" ON medication_reminders
FOR ALL USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "medication_logs_owner_all" ON medication_logs
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM medication_reminders r
        WHERE r.id = medication_logs.reminder_id AND r.user_id = (select auth.uid())
    )
);
