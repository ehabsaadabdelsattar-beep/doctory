-- =============================================================================
-- Doctory (دكتوري) — Initial Seed Data (Cairo / Egypt)
-- =============================================================================

-- 1. Areas (Cairo & Giza)
INSERT INTO areas (governorate, name_ar, name_en, center_lat, center_lng) VALUES
    ('القاهرة', 'مدينة نصر', 'Nasr City', 30.0511, 31.3656),
    ('القاهرة', 'المعادي', 'Maadi', 29.9602, 31.2569),
    ('القاهرة', 'مصر الجديدة', 'Heliopolis', 30.0866, 31.3225),
    ('الجيزة', 'الدقي', 'Dokki', 30.0385, 31.2119),
    ('القاهرة', 'التجمع الخامس', 'New Cairo', 30.0074, 31.4913)
ON CONFLICT (governorate, name_ar) DO NOTHING;

-- 2. Specialties
INSERT INTO specialties (name_ar, name_en, slug, icon, sort_order) VALUES
    ('باطنة', 'Internal Medicine', 'internal-medicine', 'heart-pulse', 1),
    ('عظام', 'Orthopedics', 'orthopedics', 'bone', 2),
    ('أطفال', 'Pediatrics', 'pediatrics', 'baby', 3),
    ('نساء وتوليد', 'OB/GYN', 'obgyn', 'stethoscope', 4),
    ('أسنان', 'Dentistry', 'dentistry', 'tooth', 5),
    ('جلدية', 'Dermatology', 'dermatology', 'sparkles', 6),
    ('أنف وأذن', 'ENT', 'ent', 'ear', 7)
ON CONFLICT (slug) DO NOTHING;

-- 3. Sample Users (Doctors, Secretary, Patient)
INSERT INTO users (id, phone, email, full_name, role) VALUES
    ('11111111-1111-1111-1111-111111111101', '+201000000101', 'ahmed.fathy@doctory.eg', 'د. أحمد فتحي', 'doctor'),
    ('11111111-1111-1111-1111-111111111102', '+201000000102', 'sara.mohamed@doctory.eg', 'د. سارة محمد', 'doctor'),
    ('11111111-1111-1111-1111-111111111103', '+201000000103', 'mohamed.khaled@doctory.eg', 'د. محمد خالد', 'doctor'),
    ('11111111-1111-1111-1111-111111111104', '+201000000104', 'norhan.ali@doctory.eg', 'د. نورهان علي', 'doctor'),
    ('22222222-2222-2222-2222-222222222201', '+201000000201', 'sec@doctory.eg', 'أ. منى (سكرتارية)', 'secretary'),
    ('33333333-3333-3333-3333-333333333301', '+201000000301', 'mohamed@gmail.com', 'محمد أحمد', 'patient')
ON CONFLICT (phone) DO NOTHING;

-- 4. Doctors
INSERT INTO doctors (id, user_id, specialty_id, title, bio, years_experience, avg_rating, review_count, verification_status)
SELECT
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '11111111-1111-1111-1111-111111111101',
    s.id,
    'أخصائي الباطنة العامة',
    'أخصائي الباطنة العامة بخبرة 10 سنوات في علاج أمراض الباطنة والكبد والجهاز الهضمي والسكر والضغط.',
    10, 4.8, 128, 'approved'
FROM specialties s WHERE s.slug = 'internal-medicine'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO doctors (id, user_id, specialty_id, title, bio, years_experience, avg_rating, review_count, verification_status)
SELECT
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
    '11111111-1111-1111-1111-111111111102',
    s.id,
    'استشاري النساء والتوليد',
    'استشاري النساء والتوليد ومتابعة الحمل والولادة بدون ألم.',
    12, 4.9, 96, 'approved'
FROM specialties s WHERE s.slug = 'obgyn'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO doctors (id, user_id, specialty_id, title, bio, years_experience, avg_rating, review_count, verification_status)
SELECT
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    '11111111-1111-1111-1111-111111111103',
    s.id,
    'استشاري جراحة العظام والمفاصل',
    'متخصص في إصابات الملاعب، آلام العمود الفقري، ومناظير الركبة والكتف.',
    14, 4.7, 88, 'approved'
FROM specialties s WHERE s.slug = 'orthopedics'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO doctors (id, user_id, specialty_id, title, bio, years_experience, avg_rating, review_count, verification_status)
SELECT
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
    '11111111-1111-1111-1111-111111111104',
    s.id,
    'أخصائي طب وتجميل الأسنان',
    'علاج الجذور، تركيبات الزيركون، وتقويم الأسنان.',
    8, 4.6, 76, 'approved'
FROM specialties s WHERE s.slug = 'dentistry'
ON CONFLICT (user_id) DO NOTHING;

-- 5. Clinics
INSERT INTO clinics (id, doctor_id, name, area_id, address, lat, lng, phone, consultation_fee, follow_up_fee, avg_minutes_per_patient)
SELECT
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    'عيادة د. أحمد فتحي — مدينة نصر',
    a.id,
    '42 شارع عباس العقاد، الدور الثالث، مدينة نصر',
    30.0561, 31.3396, '0222740001', 350.00, 100.00, 12
FROM areas a WHERE a.name_ar = 'مدينة نصر'
ON CONFLICT DO NOTHING;

INSERT INTO clinics (id, doctor_id, name, area_id, address, lat, lng, phone, consultation_fee, follow_up_fee, avg_minutes_per_patient)
SELECT
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    'مركز د. محمد خالد للعظام — الدقي',
    a.id,
    '18 شارع التحرير، برج الأطباء، الدقي',
    30.0389, 31.2131, '0233360003', 450.00, 150.00, 15
FROM areas a WHERE a.name_ar = 'الدقي'
ON CONFLICT DO NOTHING;

-- 6. Standard Lab Test Catalog (for price comparison in P2)
INSERT INTO lab_test_catalog (code, name_ar, name_en, category) VALUES
    ('CBC', 'صورة دم كاملة', 'Complete Blood Count (CBC)', 'دم'),
    ('HBA1C', 'السكر التراكمي', 'HbA1c', 'سكر'),
    ('VITD', 'فيتامين د', 'Vitamin D (25-OH)', 'فيتامينات'),
    ('LFT', 'وظائف كبد', 'Liver Function Tests', 'كبد'),
    ('KFT', 'وظائف كلى', 'Kidney Function Tests', 'كلى')
ON CONFLICT (code) DO NOTHING;
