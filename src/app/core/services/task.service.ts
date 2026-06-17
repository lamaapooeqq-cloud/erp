import { Injectable, signal, computed } from '@angular/core';
import { Task, TaskAttachment, AttachmentType, WorkflowStep, Priority, TaskStatus, JobCategory, DepartmentType, Role } from '../models';
import { EMPLOYEES } from '../data/employees.data';

/* ── helpers ─────────────────────────────────────────────── */
function rPast(d: number): Date { const x = new Date(); x.setDate(x.getDate() - Math.floor(Math.random() * d)); return x; }
function rFuture(d: number): Date { const x = new Date(); x.setDate(x.getDate() + Math.floor(Math.random() * d) + 1); return x; }
function uuid(): string { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }
function byDeptRole(dept: DepartmentType, role: Role) { return EMPLOYEES.filter(e => e.departmentId === dept && e.role === role); }

type StepTemplate = { role: Role; dept: DepartmentType; hours: number };

function makeWorkflow(steps: StepTemplate[], currentStep: number, status: TaskStatus): WorkflowStep[] {
  return steps.map((def, i) => {
    const pool = byDeptRole(def.dept, def.role);
    const isDone    = status === 'done' || i < currentStep;
    const isCurrent = !isDone && i === currentStep;
    return {
      stepId: uuid(),
      role: def.role,
      assigneeId: pool.length ? pick(pool).id : '',
      status: isDone ? 'done' : isCurrent ? 'in_progress' : 'pending',
      startedAt:   isDone || isCurrent ? rPast(14) : undefined,
      completedAt: isDone ? rPast(3) : undefined,
      allocatedHours: def.hours,
      spentHours: isDone ? Math.floor(Math.random() * (def.hours + 8)) + 1
                : isCurrent ? Math.floor(Math.random() * def.hours * 0.6) : undefined,
      comment: isDone ? pick(['Дууссан', 'Баталгаажлаа', 'Зөвшөөрлөө', undefined as any]) : undefined,
    };
  });
}

/* ── Attachment seed ─────────────────────────────────────── */
type AttachDef = { name: string; type: AttachmentType; url: string; size?: string };

const CAT_ATTACHMENTS: Record<JobCategory, AttachDef[][]> = {
  development: [
    [
      { name: 'Figma дизайн — Нэвтрэх хуудас', type: 'figma', url: 'https://figma.com/file/mock/login-design' },
      { name: 'Шаардлагын баримт бичиг.pdf', type: 'pdf', url: '', size: '1.2 MB' },
      { name: 'UI screenshot — mobile.png', type: 'image', url: 'https://picsum.photos/seed/ui-mobile-1/800/500' },
    ],
    [
      { name: 'Figma дизайн — Dashboard', type: 'figma', url: 'https://figma.com/file/mock/dashboard' },
      { name: 'API баримт бичиг.pdf', type: 'pdf', url: '', size: '890 KB' },
      { name: 'Хөгжүүлэлтийн screenshot.png', type: 'image', url: 'https://picsum.photos/seed/dev-screen-2/800/500' },
      { name: 'Тест тайлан.xlsx', type: 'excel', url: '', size: '340 KB' },
    ],
    [
      { name: 'Figma wireframe.fig', type: 'figma', url: 'https://figma.com/file/mock/wireframe' },
      { name: 'Техникийн тодорхойлолт.doc', type: 'doc', url: '', size: '560 KB' },
      { name: 'Database схем.png', type: 'image', url: 'https://picsum.photos/seed/db-schema-3/800/500' },
    ],
    [
      { name: 'UX flow диаграм.png', type: 'image', url: 'https://picsum.photos/seed/ux-flow-4/800/500' },
      { name: 'Шаардлага.pdf', type: 'pdf', url: '', size: '2.1 MB' },
      { name: 'Компонентийн бүтэц.png', type: 'image', url: 'https://picsum.photos/seed/component-5/800/500' },
    ],
  ],
  legal: [
    [
      { name: 'Гэрээний төсөл v1.pdf', type: 'pdf', url: '', size: '3.4 MB' },
      { name: 'Хуулийн дүгнэлт.doc', type: 'doc', url: '', size: '780 KB' },
      { name: 'Нийцлийн шалгах хуудас.xlsx', type: 'excel', url: '', size: '220 KB' },
    ],
    [
      { name: 'Гэрээний эцсийн хувилбар.pdf', type: 'pdf', url: '', size: '4.1 MB' },
      { name: 'Хуулийн зөвлөмж.doc', type: 'doc', url: '', size: '1.2 MB' },
      { name: 'Гарын үсэгт гэрээ scan.png', type: 'image', url: 'https://picsum.photos/seed/legal-doc-1/800/500' },
    ],
    [
      { name: 'Дүрэм журмын нийцлийн тайлан.pdf', type: 'pdf', url: '', size: '2.8 MB' },
      { name: 'Хөтөлбөрийн судалгаа.doc', type: 'doc', url: '', size: '950 KB' },
    ],
  ],
  infrastructure: [
    [
      { name: 'Сүлжээний топологийн диаграм.png', type: 'image', url: 'https://picsum.photos/seed/network-topo-1/800/500' },
      { name: 'Серверийн тохиргоо.pdf', type: 'pdf', url: '', size: '1.8 MB' },
      { name: 'Мониторингийн дэлгэцийн зураг.png', type: 'image', url: 'https://picsum.photos/seed/monitoring-dash-2/800/500' },
    ],
    [
      { name: 'Дэд бүтцийн диаграм.png', type: 'image', url: 'https://picsum.photos/seed/infra-diagram-3/800/500' },
      { name: 'Хяналтын тохиргоо.doc', type: 'doc', url: '', size: '670 KB' },
      { name: 'Prometheus config screenshot.png', type: 'image', url: 'https://picsum.photos/seed/prometheus-4/800/500' },
      { name: 'Server spec sheet.xlsx', type: 'excel', url: '', size: '180 KB' },
    ],
    [
      { name: 'Load balancer тохиргоо.png', type: 'image', url: 'https://picsum.photos/seed/loadbalancer-5/800/500' },
      { name: 'Нөөцлөлтийн журам.pdf', type: 'pdf', url: '', size: '1.1 MB' },
    ],
  ],
  security: [
    [
      { name: 'Эмзэг байдлын сканны тайлан.pdf', type: 'pdf', url: '', size: '5.2 MB' },
      { name: 'Аюулгүй байдлын аудитын дүгнэлт.doc', type: 'doc', url: '', size: '2.3 MB' },
      { name: 'Эрсдэлийн матрикс.xlsx', type: 'excel', url: '', size: '440 KB' },
      { name: 'Penetration test screenshot.png', type: 'image', url: 'https://picsum.photos/seed/pentest-1/800/500' },
    ],
    [
      { name: 'ISO 27001 нийцлийн тайлан.pdf', type: 'pdf', url: '', size: '7.8 MB' },
      { name: 'Хандалтын хяналтын тайлан.xlsx', type: 'excel', url: '', size: '560 KB' },
      { name: 'Security dashboard.png', type: 'image', url: 'https://picsum.photos/seed/security-dash-2/800/500' },
    ],
    [
      { name: 'Эрсдэлийн үнэлгээний тайлан.pdf', type: 'pdf', url: '', size: '3.6 MB' },
      { name: 'Алдааны бүртгэлийн шинжилгээ.png', type: 'image', url: 'https://picsum.photos/seed/log-analysis-3/800/500' },
      { name: 'Засч залруулах төлөвлөгөө.doc', type: 'doc', url: '', size: '1.4 MB' },
    ],
  ],
  project: [
    [
      { name: 'Төслийн хуваарь — Gantt.xlsx', type: 'excel', url: '', size: '890 KB' },
      { name: 'Оролцогч талуудын танилцуулга.pdf', type: 'pdf', url: '', size: '4.5 MB' },
      { name: 'Хуваарийн дэлгэцийн зураг.png', type: 'image', url: 'https://picsum.photos/seed/gantt-chart-1/800/500' },
    ],
    [
      { name: 'Төслийн тайлан Q2.pdf', type: 'pdf', url: '', size: '3.2 MB' },
      { name: 'KPI хяналтын хүснэгт.xlsx', type: 'excel', url: '', size: '670 KB' },
      { name: 'Хурлын тэмдэглэл.doc', type: 'doc', url: '', size: '340 KB' },
      { name: 'Dashboard screenshot.png', type: 'image', url: 'https://picsum.photos/seed/pm-dashboard-2/800/500' },
    ],
    [
      { name: 'Стратегийн төлөвлөгөө.pdf', type: 'pdf', url: '', size: '6.1 MB' },
      { name: 'Эрсдэлийн бүртгэл.xlsx', type: 'excel', url: '', size: '290 KB' },
    ],
  ],
  accounting: [
    [
      { name: 'Төсвийн гүйцэтгэлийн тайлан.xlsx', type: 'excel', url: '', size: '1.4 MB' },
      { name: 'Нягтлан бодох бүртгэлийн тайлан.pdf', type: 'pdf', url: '', size: '2.9 MB' },
      { name: 'Санхүүгийн хяналтын дэлгэц.png', type: 'image', url: 'https://picsum.photos/seed/finance-dash-1/800/500' },
    ],
    [
      { name: 'Нэхэмжлэл №2026-0541.pdf', type: 'pdf', url: '', size: '380 KB' },
      { name: 'Гарцын тооцоо.xlsx', type: 'excel', url: '', size: '560 KB' },
      { name: 'Аудитын баримт бичиг.doc', type: 'doc', url: '', size: '1.1 MB' },
    ],
    [
      { name: 'Жилийн санхүүгийн тайлан.pdf', type: 'pdf', url: '', size: '8.3 MB' },
      { name: 'Элэгдлийн тооцоо.xlsx', type: 'excel', url: '', size: '740 KB' },
    ],
  ],
};

function seedAttachments(taskId: string, cat: JobCategory, uploaderIds: string[]): TaskAttachment[] {
  const sets = CAT_ATTACHMENTS[cat];
  const hash = taskId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const defs = sets[hash % sets.length];
  const past = (d: number) => { const x = new Date(); x.setDate(x.getDate() - d); return x; };
  return defs.map((d, i) => ({
    id: `${taskId}-att-${i}`,
    name: d.name,
    type: d.type,
    url: d.url,
    size: d.size,
    uploadedBy: uploaderIds[i % uploaderIds.length] ?? '',
    uploadedAt: past(Math.floor(hash * (i + 1)) % 20 + 1),
  }));
}

function task(
  id: string, title: string, desc: string,
  systemId: number, dept: DepartmentType, cat: JobCategory,
  steps: StepTemplate[], priority: Priority,
  currentStep: number, status: TaskStatus,
  createdBy: string,
): Task {
  const workflow = makeWorkflow(steps, currentStep, status);
  const uploaderIds = workflow.map(s => s.assigneeId).filter(Boolean);
  return {
    id, title, description: desc,
    systemId, departmentId: dept, jobCategory: cat,
    createdBy,
    createdAt: rPast(45), dueDate: rFuture(20),
    status, priority,
    workflow,
    currentStepIndex: Math.min(currentStep, steps.length - 1),
    tags: [],
    attachments: seedAttachments(id, cat, uploaderIds),
  };
}

/* ── Step templates per category ────────────────────────── */
const DEV_STEPS = (dept: DepartmentType): StepTemplate[] => [
  { role: 'Шинжээч',          dept, hours: 8  },
  { role: 'Ахлах хөгжүүлэгч', dept, hours: 16 },
  { role: 'Хөгжүүлэгч',       dept, hours: 24 },
  { role: 'Тестер',            dept, hours: 40 },
  { role: 'Төслийн менежер',   dept: 'project', hours: 4 },
];

const LEGAL_STEPS: StepTemplate[] = [
  { role: 'Хуульч',           dept: 'project', hours: 8  },
  { role: 'Хуульч',           dept: 'project', hours: 4  },
  { role: 'Нягтлан',          dept: 'project', hours: 3  },
  { role: 'Дарга',            dept: 'project', hours: 2  },
];

const INFRA_STEPS = (role: Role): StepTemplate[] => [
  { role,                     dept: 'infra',   hours: 6  },
  { role: 'Дарга',            dept: 'infra',   hours: 2  },
];

const INFRA_STEPS2 = (role1: Role, role2: Role): StepTemplate[] => [
  { role: role1,              dept: 'infra',   hours: 8  },
  { role: role2,              dept: 'infra',   hours: 4  },
  { role: 'Дарга',            dept: 'infra',   hours: 2  },
];

const SECURITY_STEPS: StepTemplate[] = [
  { role: 'МАБ',                      dept: 'security', hours: 12 },
  { role: 'КАБ',                      dept: 'security', hours: 8  },
  { role: 'Эрсдэл нийцлийн менежер', dept: 'security', hours: 6  },
  { role: 'Дарга',                    dept: 'infra',    hours: 2  },
];

const PROJECT_STEPS: StepTemplate[] = [
  { role: 'Төслийн менежер',  dept: 'project', hours: 12 },
  { role: 'Хуульч',           dept: 'project', hours: 4  },
  { role: 'Дарга',            dept: 'project', hours: 2  },
];

const ACCOUNTING_STEPS: StepTemplate[] = [
  { role: 'Нягтлан',          dept: 'project', hours: 8  },
  { role: 'Хуульч',           dept: 'project', hours: 3  },
  { role: 'Дарга',            dept: 'project', hours: 2  },
];

/* ── Seed ────────────────────────────────────────────────── */
function seed(): Task[] {
  const p = pick<Priority>;
  const pri: Priority[] = ['low','medium','high','critical'];

  // dev1 analysts for createdBy
  const a1 = byDeptRole('dev1','Шинжээч');
  const a2 = byDeptRole('dev2','Шинжээч');
  const la = byDeptRole('project','Хуульч');
  const pm = byDeptRole('project','Төслийн менежер');
  const ia = byDeptRole('infra','Системийн админ');
  const ma = byDeptRole('security','МАБ');
  const ac = byDeptRole('project','Нягтлан');

  const cb1 = a1.length ? pick(a1).id : '';
  const cb2 = a2.length ? pick(a2).id : '';
  const cbl = la.length ? pick(la).id : '';
  const cbp = pm.length ? pick(pm).id : '';
  const cbi = ia.length ? pick(ia).id : '';
  const cbm = ma.length ? pick(ma).id : '';
  const cba = ac.length ? pick(ac).id : '';

  return [
    /* ══ DEVELOPMENT (dev1) ══ */
    task('task-001','EBARIMT нэвтрэлтийн алдаа засах','Хэрэглэгчид нэвтрэх боломжгүй байгааг засах',1,'dev1','development',DEV_STEPS('dev1'),p(pri),2,'in_progress',cb1),
    task('task-002','TAIS тайлангийн модуль шинэчлэх','Улирлын тайлан автоматаар гаргах функц нэмэх',2,'dev1','development',DEV_STEPS('dev1'),p(pri),4,'review',cb1),
    task('task-003','ETAX цахим баримт PDF экспорт','PDF форматаар татаж авах боломж нэмэх',3,'dev1','development',DEV_STEPS('dev1'),p(pri),1,'in_progress',cb1),
    task('task-004','PAYROLL цалин тооцооны алгоритм засах','Илүү цагийн тооцооны алдаа',6,'dev1','development',DEV_STEPS('dev1'),p(pri),0,'in_progress',cb1),
    task('task-005','AUTH хоёр шатлалт баталгаажуулалт','SMS кодоор нэвтрэлт баталгаажуулах',8,'dev1','development',DEV_STEPS('dev1'),p(pri),3,'in_progress',cb1),
    task('task-006','SWS халамжийн тооцоо шинэчлэл','Шинэ дүрмийн дагуу тооцоолол засах',10,'dev1','development',DEV_STEPS('dev1'),p(pri),5,'done',cb1),
    task('task-007','EBALANCE санхүүгийн тайлан Excel','Excel экспорт функц нэмэх',11,'dev1','development',DEV_STEPS('dev1'),'critical',2,'in_progress',cb1),
    task('task-008','TULBUR гүйлгээний лог хадгалах','Аудит лог системд бичих',15,'dev1','development',DEV_STEPS('dev1'),p(pri),4,'review',cb1),
    task('task-009','SGS умартасан нууц үг функц','Цахим шуудангаар сэргээх',17,'dev1','development',DEV_STEPS('dev1'),p(pri),1,'in_progress',cb1),
    task('task-010','ITAX татвар тооцооны шинэчлэл','2026 оны татварын өөрчлөлт',21,'dev1','development',DEV_STEPS('dev1'),'high',0,'in_progress',cb1),
    task('task-011','IIS бараа бүртгэлийн хайлт','Хурдасгасан хайлтын функц',4,'dev1','development',DEV_STEPS('dev1'),p(pri),3,'in_progress',cb1),
    task('task-012','LM хяналтын тайлан dashboard','Статистик харах хэсэг',22,'dev1','development',DEV_STEPS('dev1'),p(pri),5,'done',cb1),

    /* ══ DEVELOPMENT (dev2) ══ */
    task('task-013','LICENSE зөвшөөрлийн хэвлэх функц','QR кодтой сертификат хэвлэх',24,'dev2','development',DEV_STEPS('dev2'),p(pri),2,'in_progress',cb2),
    task('task-014','VACCINE бүртгэлийн интеграци','ХӨСҮТ API-тай холболт',27,'dev2','development',DEV_STEPS('dev2'),'critical',1,'in_progress',cb2),
    task('task-015','E-INVOICE цахим нэхэмжлэл','Автомат илгээх функц',35,'dev2','development',DEV_STEPS('dev2'),p(pri),3,'in_progress',cb2),
    task('task-016','BDIS тайлангийн шинэчлэл','Шинэ метрик нэмэх',38,'dev2','development',DEV_STEPS('dev2'),p(pri),4,'review',cb2),
    task('task-017','EREPORT санхүүгийн тайлан','Нэгдсэн тайлангийн формат',42,'dev2','development',DEV_STEPS('dev2'),p(pri),0,'in_progress',cb2),
    task('task-018','BUDGET төсвийн удирдлага','Батлагдсан төсөв vs гүйцэтгэл',43,'dev2','development',DEV_STEPS('dev2'),'high',2,'in_progress',cb2),
    task('task-019','GAP шилэн данс шинэчлэл','2026 оны мэдээлэл автомат байршуулах',47,'dev2','development',DEV_STEPS('dev2'),p(pri),5,'done',cb2),
    task('task-020','MONITORING хяналтын alert','Критик алдааны мэдэгдэл',50,'dev2','development',DEV_STEPS('dev2'),p(pri),1,'in_progress',cb2),
    task('task-021','SMARTPAYMENT гүйлгээний лимит','Өдрийн лимит тохиргоо нэмэх',51,'dev2','development',DEV_STEPS('dev2'),p(pri),3,'in_progress',cb2),
    task('task-022','LIMS лабораторийн бүртгэл','Дэлгэрэнгүй тайлан хэвлэх',26,'dev2','development',DEV_STEPS('dev2'),p(pri),4,'review',cb2),
    task('task-023','MPC зөвлөлийн хурлын модуль','Онлайн хурал зохион байгуулах',29,'dev2','development',DEV_STEPS('dev2'),p(pri),2,'in_progress',cb2),
    task('task-024','ITC WEB мэдээний хэсэг','Блог болон зарын систем',41,'dev2','development',DEV_STEPS('dev2'),p(pri),0,'in_progress',cb2),
    task('task-025','COMPASS API тестийн автоматжуулалт','Postman collection үүсгэх',39,'dev2','development',DEV_STEPS('dev2'),'high',1,'blocked',cb2),

    /* ══ LEGAL ══ */
    task('task-030','EBARIMT мэдээлэл хамгааллын нийцлийн шалгалт','Хувийн мэдээлэл боловсруулах журмын нийцлийг хянах',1,'project','legal',LEGAL_STEPS,'high',1,'in_progress',cbl),
    task('task-031','VACCINE системийн гэрээний нөхцөл шинэчлэл','ХӨСҮТ-тэй хийх гэрээний нөхцөл хянах ба баталгаажуулах',27,'project','legal',LEGAL_STEPS,'medium',2,'in_progress',cbl),
    task('task-032','LICENSE олгох журмын хуулийн зөвлөмж','Зөвшөөрөл олгох шинэ журамд хуулийн дүгнэлт гаргах',24,'project','legal',LEGAL_STEPS,'high',3,'review',cbl),
    task('task-033','PAYROLL цалингийн хуулийн нийцлийн баталгаа','Хөдөлмөрийн хуулийн шаардлагатай нийцэж буйг шалгах',6,'project','legal',LEGAL_STEPS,'medium',0,'in_progress',cbl),
    task('task-034','TULBUR төлбөрийн гарцын гэрээ','Банктай хийх гэрээний хуулийн шинжилгээ',15,'project','legal',LEGAL_STEPS,'critical',1,'in_progress',cbl),
    task('task-035','AUTH системийн кибер аюулгүй байдлын стандарт','ISO 27001 шаардлагад нийцлийн хуулийн дүгнэлт',8,'project','legal',LEGAL_STEPS,'medium',2,'in_progress',cbl),
    task('task-036','E-INVOICE хуулийн зохицуулалт','Татварын хуулийн шинэ заалтуудад нийцүүлэх',35,'project','legal',LEGAL_STEPS,'high',3,'done',cbl),
    task('task-037','ITC WEB зохиогчийн эрхийн баталгаа','Вэб хуудас дахь контентийн зохиогчийн эрхийн шалгалт',41,'project','legal',LEGAL_STEPS,'low',0,'in_progress',cbl),

    /* ══ INFRASTRUCTURE ══ */
    task('task-040','TAIS серверийн RAM нэмэгдэл','Ачаалал ихэссэнтэй холбоотой нөөц нэмэх',2,'infra','infrastructure',INFRA_STEPS('Системийн админ'),'critical',1,'in_progress',cbi),
    task('task-041','VACCINE VPN холболтын тохиргоо','ХӨСҮТ-ийн сервертэй тусгайлсан шуугүй сувгийг нэмэх',27,'infra','infrastructure',INFRA_STEPS2('Сүлжээний админ','Системийн админ'),'high',0,'in_progress',cbi),
    task('task-042','EBARIMT өгөгдлийн сангийн архив','Хуучин бичлэгүүдийг архив рүү шилжүүлэх',1,'infra','infrastructure',INFRA_STEPS('Өгөгдлийн сангийн админ'),'high',1,'in_progress',cbi),
    task('task-043','MONITORING Prometheus тохиргоо','Шинэ микросервисийг хяналтын системд нэмэх',50,'infra','infrastructure',INFRA_STEPS('Мониторинг инженер'),'medium',0,'in_progress',cbi),
    task('task-044','SMARTPAYMENT өгөгдлийн сангийн оптимизаци','Slow query-ийг тодорхойлж оптимизаци хийх',51,'infra','infrastructure',INFRA_STEPS('Өгөгдлийн сангийн админ'),'high',1,'done',cbi),
    task('task-045','AUTH нөөцлөлтийн системийн шинэчлэл','Автомат нөөцлөлтийн хуваарийг тохируулах',8,'infra','infrastructure',INFRA_STEPS2('Системийн админ','Өгөгдлийн сангийн админ'),'medium',2,'done',cbi),
    task('task-046','LICENSE сүлжээний сегментчлэл','DMZ бүсийн тохиргоо хийх',24,'infra','infrastructure',INFRA_STEPS('Сүлжээний админ'),'medium',0,'in_progress',cbi),
    task('task-047','BDIS өгөгдлийн дамжуулалтын хоолой','ETL процессын гүйцэтгэлийг хурдасгах',38,'infra','infrastructure',INFRA_STEPS2('Дата аналист','Өгөгдлийн сангийн админ'),'high',1,'in_progress',cbi),
    task('task-048','EBALANCE сервер хөтлөх тохиргоо','Load balancer тохируулах',11,'infra','infrastructure',INFRA_STEPS2('Системийн админ','Сүлжээний админ'),'medium',0,'in_progress',cbi),
    task('task-049','ITS WEB CDN тохиргоо','Statik файлуудыг CDN-ээр дамжуулах',41,'infra','infrastructure',INFRA_STEPS('Сүлжээний админ'),'low',1,'in_progress',cbi),

    /* ══ SECURITY ══ */
    task('task-060','EBARIMT хагас жилийн аюулгүй байдлын аудит','Нийт системийн аюулгүй байдлын иж бүрэн аудит',1,'security','security',SECURITY_STEPS,'high',2,'in_progress',cbm),
    task('task-061','AUTH нэвтрэлтийн оролдлогын шинжилгээ','Сүүлийн 90 хоногийн аюулгүй байдлын бүртгэл шинжлэх',8,'security','security',SECURITY_STEPS,'critical',1,'in_progress',cbm),
    task('task-062','TULBUR төлбөрийн системийн эрсдэлийн үнэлгээ','PCI DSS шаардлагад нийцэж буйг шалгах',15,'security','security',SECURITY_STEPS,'high',3,'done',cbm),
    task('task-063','Байгууллагын хандалтын эрхийн хянан шалгалт','Бүх хэрэглэгчийн эрхийн дахин нягталт',8,'security','security',SECURITY_STEPS,'medium',0,'in_progress',cbm),
    task('task-064','PAYROLL мэдээлэл алдагдлын эрсдэл шинжилгээ','Цалингийн мэдээллийн нууцлалын хяналт',6,'security','security',SECURITY_STEPS,'high',2,'in_progress',cbm),
    task('task-065','SMARTPAYMENT нэвтрэлтийн тест','Гаднын мэргэжилтнүүдтэй хамтран pen-test хийх',51,'security','security',SECURITY_STEPS,'critical',1,'in_progress',cbm),

    /* ══ PROJECT MANAGEMENT ══ */
    task('task-070','EBARIMT шинэчлэлтийн төслийн хуваарь','2026 оны шинэчлэлтийн нийт хуваарийг гаргах',1,'project','project',PROJECT_STEPS,'high',1,'in_progress',cbp),
    task('task-071','ITC ERP системийн нэвтрүүлэлтийн менежмент','Дотоод ERP-ийн нэвтрүүлэлтийн ажлын хуваарь',40,'project','project',PROJECT_STEPS,'critical',2,'review',cbp),
    task('task-072','VACCINE хэрэглэгчийн сургалтын зохион байгуулалт','Яам, агентлагуудын хэрэглэгчдэд сургалт хийх',27,'project','project',PROJECT_STEPS,'medium',0,'in_progress',cbp),
    task('task-073','Хөгжүүлэлтийн хоёр жилийн стратегийн төлөвлөгөө','2026-2028 оны технологийн хөгжлийн төлөвлөгөө',40,'project','project',PROJECT_STEPS,'high',1,'in_progress',cbp),
    task('task-074','LICENSE олгох процессын сайжруулалтын төсөл','ЭЗХЯ-тай хамтран ажлын урсгал оновчлох',24,'project','project',PROJECT_STEPS,'medium',2,'done',cbp),
    task('task-075','BDIS мэдээллийн засаглалын нийт хяналт','Хамтарсан яамдуудтай мэдээллийн чанарыг хянах',38,'project','project',PROJECT_STEPS,'high',0,'in_progress',cbp),

    /* ══ ACCOUNTING ══ */
    task('task-080','EBARIMT хөгжүүлэлтийн 2026 оны төсвийн шинжилгээ','Q1 гүйцэтгэлийн мэдээллээр төсвийн дахин тооцоо',1,'project','accounting',ACCOUNTING_STEPS,'high',1,'in_progress',cba),
    task('task-081','Гэрээт ажлын санхүүгийн тайлан','Гэрээт хөгжүүлэгчдийн төлбөрийн баталгаажуулалт',40,'project','accounting',ACCOUNTING_STEPS,'medium',2,'review',cba),
    task('task-082','VACCINE системийн ХӨСҮТ-д төлөх санхүүгийн дүн','API ашиглалтын лицензийн төлбөрийн тооцоо',27,'project','accounting',ACCOUNTING_STEPS,'medium',0,'in_progress',cba),
    task('task-083','Жилийн аудитын санхүүгийн бэлтгэл','Гадаад аудиторуудад зориулсан баримт бичгийн бэлтгэл',40,'project','accounting',ACCOUNTING_STEPS,'high',1,'in_progress',cba),
    task('task-084','Тоног төхөөрөмжийн элэгдлийн тооцоо','Серверийн парк дахь хөрөнгийн дахин үнэлгээ',40,'project','accounting',ACCOUNTING_STEPS,'low',2,'done',cba),
  ];
}

/* ── Service ─────────────────────────────────────────────── */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private _tasks = signal<Task[]>(seed());

  tasks = this._tasks.asReadonly();

  getTask(id: string): Task | undefined {
    return this._tasks().find(t => t.id === id);
  }

  getTasksBySystem(systemId: number) {
    return computed(() => this._tasks().filter(t => t.systemId === systemId));
  }

  getTasksByPerson(personId: string) {
    return computed(() =>
      this._tasks().filter(t => t.workflow.some(s => s.assigneeId === personId))
    );
  }

  getTasksByCategory(cat: JobCategory) {
    return computed(() => this._tasks().filter(t => t.jobCategory === cat));
  }

  createTask(data: Omit<Task, 'id' | 'createdAt'>): Task {
    const t: Task = { ...data, id: `task-${uuid()}`, createdAt: new Date() };
    this._tasks.update(ts => [t, ...ts]);
    return t;
  }

  advanceStep(taskId: string, comment?: string, spentHours?: number): void {
    this._tasks.update(tasks => tasks.map(t => {
      if (t.id !== taskId) return t;
      const u = { ...t, workflow: t.workflow.map(s => ({ ...s })) };
      const cur = u.workflow[u.currentStepIndex];
      if (cur) { cur.status = 'done'; cur.completedAt = new Date(); cur.comment = comment; cur.spentHours = spentHours; }
      const next = u.currentStepIndex + 1;
      if (next < u.workflow.length) {
        u.workflow[next].status = 'in_progress';
        u.workflow[next].startedAt = new Date();
        u.currentStepIndex = next;
        u.status = 'in_progress';
      } else {
        u.status = 'done';
      }
      return u;
    }));
  }

  returnStep(taskId: string, comment: string): void {
    this._tasks.update(tasks => tasks.map(t => {
      if (t.id !== taskId) return t;
      const u = { ...t, workflow: t.workflow.map(s => ({ ...s })) };
      const cur = u.workflow[u.currentStepIndex];
      if (cur) { cur.status = 'returned'; cur.comment = comment; }
      if (u.currentStepIndex > 0) {
        u.currentStepIndex -= 1;
        u.workflow[u.currentStepIndex].status = 'in_progress';
        u.workflow[u.currentStepIndex].startedAt = new Date();
        u.status = 'in_progress';
      }
      return u;
    }));
  }

  getStats() {
    return computed(() => {
      const all = this._tasks();
      return {
        total:      all.length,
        inProgress: all.filter(t => t.status === 'in_progress').length,
        review:     all.filter(t => t.status === 'review').length,
        blocked:    all.filter(t => t.status === 'blocked').length,
        done:       all.filter(t => t.status === 'done').length,
      };
    });
  }

  getCategoryStats() {
    return computed(() => {
      const all = this._tasks();
      const cats: JobCategory[] = ['development','legal','infrastructure','security','project','accounting'];
      return cats.map(c => ({
        category: c,
        total: all.filter(t => t.jobCategory === c).length,
        inProgress: all.filter(t => t.jobCategory === c && t.status === 'in_progress').length,
        done: all.filter(t => t.jobCategory === c && t.status === 'done').length,
      }));
    });
  }
}
