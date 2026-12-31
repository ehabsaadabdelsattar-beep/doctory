import {
  AppointmentRecord,
  AppointmentSource,
  ClinicQueueSession,
  DoctorProfile,
  FamilyMember,
  PatientAccount,
  VerifiedReview,
  VisitType,
} from "./types";

interface DoctoryStore {
  patient: PatientAccount;
  doctors: DoctorProfile[];
  clinics: Record<string, ClinicQueueSession>;
  appointments: AppointmentRecord[];
}

const globalForStore = globalThis as unknown as {
  __doctoryStoreV2?: DoctoryStore;
};

function createInitialStore(): DoctoryStore {
  return {
    patient: {
      id: "u1",
      fullName: "محمد أحمد",
      phone: "01001234567",
      email: "mohamed@gmail.com",
      area: "القاهرة — مدينة نصر",
      familyMembers: [
        { id: "fm1", name: "أحمد محمود", relation: "الوالد", age: 62 },
        { id: "fm2", name: "منى عبد الله", relation: "الوالدة", age: 57 },
      ],
    },
    doctors: [
      {
        id: "d1",
        clinicId: "c1",
        name: "د. أحمد فتحي",
        title: "أخصائي الباطنة العامة",
        specialty: "باطنة",
        area: "مدينة نصر",
        address: "42 شارع عباس العقاد، الدور الثالث",
        clinicPhone: "0222740001",
        lat: 30.0561,
        lng: 31.3396,
        distanceKm: 0.8,
        yearsExperience: 10,
        consultationFee: 350,
        followUpFee: 100,
        followUpDays: 14,
        avgMinutesPerPatient: 12,
        avgRating: 4.8,
        reviewCount: 128,
        availableNow: true,
        bio: "أخصائي الباطنة العامة بخبرة 10 سنوات في علاج أمراض الباطنة والكبد والجهاز الهضمي والسكر والضغط.",
        schedules: [
          { day: "السبت", hours: "05:00 م – 09:30 م" },
          { day: "الأحد", hours: "05:00 م – 09:30 م" },
          { day: "الإثنين", hours: "05:00 م – 09:30 م" },
          { day: "الأربعاء", hours: "04:00 م – 08:30 م" },
        ],
        reviews: [
          {
            id: "r1",
            appointmentId: "seed-1",
            userName: "كريم محمود",
            overallRating: 5,
            waitTimeRating: 5,
            comment: "دكتور محترم جداً وشرحه مبسط، ودخلت في دوري بالظبط.",
            createdAt: "منذ يومين",
          },
          {
            id: "r2",
            appointmentId: "seed-2",
            userName: "هدى حسن",
            overallRating: 5,
            waitTimeRating: 4,
            comment: "متابعة الدور على التطبيق وفرت عليا ساعتين انتظار.",
            createdAt: "منذ أسبوع",
          },
        ],
      },
      {
        id: "d2",
        clinicId: "c2",
        name: "د. محمد خالد",
        title: "استشاري جراحة العظام",
        specialty: "عظام",
        area: "الدقي",
        address: "18 شارع التحرير، برج الأطباء، الدور الخامس",
        clinicPhone: "0233360003",
        lat: 30.0389,
        lng: 31.2131,
        distanceKm: 2.4,
        yearsExperience: 14,
        consultationFee: 450,
        followUpFee: 150,
        followUpDays: 14,
        avgMinutesPerPatient: 15,
        avgRating: 4.7,
        reviewCount: 88,
        availableNow: true,
        bio: "متخصص في إصابات الملاعب، آلام العمود الفقري، ومناظير الركبة والكتف.",
        schedules: [
          { day: "السبت", hours: "06:00 م – 10:00 م" },
          { day: "الثلاثاء", hours: "06:00 م – 10:00 م" },
          { day: "الخميس", hours: "03:00 م – 07:00 م" },
        ],
        reviews: [
          {
            id: "r3",
            appointmentId: "seed-3",
            userName: "طارق علي",
            overallRating: 5,
            waitTimeRating: 5,
            comment: "تشخيص دقيق من أول زيارة والعيادة منظمة.",
            createdAt: "منذ 3 أيام",
          },
        ],
      },
      {
        id: "d3",
        clinicId: "c3",
        name: "د. سارة محمد",
        title: "استشاري النساء والتوليد",
        specialty: "نساء وتوليد",
        area: "المعادي",
        address: "12 شارع 9، بجوار محطة المعادي",
        clinicPhone: "0223580002",
        lat: 29.9602,
        lng: 31.2569,
        distanceKm: 3.1,
        yearsExperience: 12,
        consultationFee: 400,
        followUpFee: 120,
        followUpDays: 14,
        avgMinutesPerPatient: 15,
        avgRating: 4.9,
        reviewCount: 96,
        availableNow: true,
        bio: "استشاري النساء والتوليد ومتابعة الحمل والولادة بدون ألم.",
        schedules: [
          { day: "الأحد", hours: "04:00 م – 08:30 م" },
          { day: "الثلاثاء", hours: "04:00 م – 08:30 م" },
          { day: "الخميس", hours: "04:00 م – 08:30 م" },
        ],
        reviews: [
          {
            id: "r4",
            appointmentId: "seed-4",
            userName: "مريم عادل",
            overallRating: 5,
            waitTimeRating: 5,
            comment: "مستمعة جيدة جداً وتعامل راقي.",
            createdAt: "منذ 4 أيام",
          },
        ],
      },
      {
        id: "d4",
        clinicId: "c4",
        name: "د. نورهان علي",
        title: "أخصائي طب وتجميل الأسنان",
        specialty: "أسنان",
        area: "مصر الجديدة",
        address: "25 شارع الميرغني، الدور الثاني",
        clinicPhone: "0224150004",
        lat: 30.0866,
        lng: 31.3225,
        distanceKm: 1.9,
        yearsExperience: 8,
        consultationFee: 300,
        followUpFee: 0,
        followUpDays: 7,
        avgMinutesPerPatient: 20,
        avgRating: 4.6,
        reviewCount: 76,
        availableNow: false,
        bio: "علاج الجذور بدون ألم وتركيبات الزيركون وتقويم الأسنان.",
        schedules: [
          { day: "السبت", hours: "02:00 م – 07:00 م" },
          { day: "الإثنين", hours: "02:00 م – 07:00 م" },
          { day: "الأربعاء", hours: "02:00 م – 07:00 م" },
        ],
        reviews: [
          {
            id: "r5",
            appointmentId: "seed-5",
            userName: "أحمد سعيد",
            overallRating: 5,
            waitTimeRating: 4,
            comment: "تعقيم ممتاز ويد خفيفة جداً.",
            createdAt: "منذ أسبوع",
          },
        ],
      },
    ],
    clinics: {
      c1: {
        clinicId: "c1",
        clinicName: "عيادة د. أحمد فتحي — مدينة نصر",
        doctorId: "d1",
        currentNumber: 3,
        lastIssuedNumber: 5,
        paused: false,
        delayMinutes: 0,
      },
      c2: {
        clinicId: "c2",
        clinicName: "مركز د. محمد خالد للعظام — الدقي",
        doctorId: "d2",
        currentNumber: 2,
        lastIssuedNumber: 4,
        paused: false,
        delayMinutes: 0,
      },
      c3: {
        clinicId: "c3",
        clinicName: "عيادة د. سارة محمد — المعادي",
        doctorId: "d3",
        currentNumber: 1,
        lastIssuedNumber: 2,
        paused: false,
        delayMinutes: 0,
      },
      c4: {
        clinicId: "c4",
        clinicName: "عيادة د. نورهان علي — مصر الجديدة",
        doctorId: "d4",
        currentNumber: 0,
        lastIssuedNumber: 1,
        paused: false,
        delayMinutes: 0,
      },
    },
    appointments: [
      {
        id: "a1",
        clinicId: "c1",
        doctorId: "d1",
        queueNumber: 1,
        patientName: "محمود إبراهيم",
        source: "app",
        visitType: "consultation",
        feeAtBooking: 350,
        paymentStatus: "pay_at_clinic",
        status: "completed",
        qrToken: "QR-1001",
        isMine: false,
        reviewed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "a2",
        clinicId: "c1",
        doctorId: "d1",
        queueNumber: 2,
        patientName: "سلمى طارق",
        source: "walk_in",
        visitType: "consultation",
        feeAtBooking: 350,
        paymentStatus: "pay_at_clinic",
        status: "completed",
        qrToken: "QR-1002",
        isMine: false,
        reviewed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "a3",
        clinicId: "c1",
        doctorId: "d1",
        queueNumber: 3,
        patientName: "حسام الدين",
        source: "app",
        visitType: "consultation",
        feeAtBooking: 350,
        paymentStatus: "pay_at_clinic",
        status: "in_progress",
        qrToken: "QR-1003",
        isMine: false,
        reviewed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "a4",
        clinicId: "c1",
        doctorId: "d1",
        queueNumber: 4,
        patientName: "نادية فؤاد",
        source: "phone",
        visitType: "follow_up",
        feeAtBooking: 100,
        paymentStatus: "pay_at_clinic",
        status: "checked_in",
        qrToken: "QR-1004",
        isMine: false,
        reviewed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "a5",
        clinicId: "c1",
        doctorId: "d1",
        queueNumber: 5,
        patientName: "محمد أحمد",
        source: "app",
        visitType: "consultation",
        feeAtBooking: 350,
        paymentStatus: "pay_at_clinic",
        status: "booked",
        qrToken: "QR-1005",
        isMine: true,
        reviewed: false,
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

export function getStore(): DoctoryStore {
  if (!globalForStore.__doctoryStoreV2) {
    globalForStore.__doctoryStoreV2 = createInitialStore();
  }
  return globalForStore.__doctoryStoreV2;
}

export function issueTicket(
  clinicId: string,
  patientName: string,
  source: AppointmentSource,
  isMine: boolean,
  visitType: VisitType = "consultation"
): AppointmentRecord {
  const store = getStore();
  const clinic = store.clinics[clinicId];
  if (!clinic) throw new Error("العيادة غير موجودة");
  const doc = store.doctors.find((d) => d.id === clinic.doctorId);

  clinic.lastIssuedNumber += 1;
  const ticket: AppointmentRecord = {
    id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    clinicId,
    doctorId: clinic.doctorId,
    queueNumber: clinic.lastIssuedNumber,
    patientName,
    source,
    visitType,
    feeAtBooking:
      visitType === "follow_up"
        ? doc?.followUpFee ?? 0
        : doc?.consultationFee ?? 0,
    paymentStatus: "pay_at_clinic",
    status: source === "walk_in" ? "checked_in" : "booked",
    qrToken: `QR-${clinic.lastIssuedNumber}${Math.floor(10 + Math.random() * 89)}`,
    isMine,
    reviewed: false,
    createdAt: new Date().toISOString(),
  };
  store.appointments.push(ticket);
  return ticket;
}

export function advanceClinicQueue(clinicId: string) {
  const store = getStore();
  const clinic = store.clinics[clinicId];
  if (!clinic) throw new Error("العيادة غير موجودة");

  const clinicAppts = store.appointments.filter((a) => a.clinicId === clinicId);
  const current = clinicAppts.find((a) => a.status === "in_progress");
  if (current) current.status = "completed";

  const next = clinicAppts.find(
    (a) =>
      a.queueNumber > clinic.currentNumber &&
      (a.status === "booked" || a.status === "checked_in")
  );
  if (next) {
    next.status = "in_progress";
    clinic.currentNumber = next.queueNumber;
  }
  return clinic;
}

export function cancelAppointment(appointmentId: string) {
  const store = getStore();
  const appt = store.appointments.find((a) => a.id === appointmentId);
  if (!appt) throw new Error("الحجز غير موجود");
  if (appt.status === "completed") {
    throw new Error("لا يمكن إلغاء حجز مكتمل");
  }
  appt.status = "cancelled";
  return appt;
}

export function addFamilyMember(
  name: string,
  relation: string,
  age: number
): FamilyMember {
  const store = getStore();
  const member: FamilyMember = {
    id: `fm-${Date.now()}`,
    name,
    relation,
    age,
  };
  store.patient.familyMembers.push(member);
  return member;
}

export function addVerifiedReview(
  appointmentId: string,
  overallRating: number,
  waitTimeRating: number,
  comment: string
): VerifiedReview {
  const store = getStore();
  const appt = store.appointments.find((a) => a.id === appointmentId);
  if (!appt) throw new Error("الحجز غير موجود");
  if (appt.status !== "completed") {
    throw new Error("لا يمكن التقييم إلا بعد إتمام الكشف الفعلي");
  }
  if (appt.reviewed) {
    throw new Error("تم تقييم هذه الزيارة من قبل");
  }

  const doc = store.doctors.find((d) => d.id === appt.doctorId);
  if (!doc) throw new Error("الطبيب غير موجود");

  const review: VerifiedReview = {
    id: `r-${Date.now()}`,
    appointmentId,
    userName: appt.patientName,
    overallRating,
    waitTimeRating,
    comment,
    createdAt: "الآن",
  };
  doc.reviews.unshift(review);
  doc.reviewCount += 1;
  appt.reviewed = true;
  return review;
}
