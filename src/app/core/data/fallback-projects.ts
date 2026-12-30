import { ClientProject } from '../models/project.model';

/**
 * In-memory demo data used when the app is not running locally
 * (e.g. on Vercel), so no requests are made to http://localhost:3000.
 * Mirrors the contents of db.json.
 */
export const FALLBACK_PROJECTS: ClientProject[] = [
  {
    id: '1',
    name: 'e-Procurement & Vendor Portal',
    clientName: 'Apex Manufacturing Sdn Bhd',
    status: 'In Development',
    deadline: '2027-01-15',
    description: 'Custom B2B procurement portal automating RFQ submissions, vendor approvals, and purchase order tracking.',
    techStack: ['Angular', 'TypeScript', 'REST API', 'PostgreSQL'],
    milestones: [
      { id: 'm1', title: 'UI/UX Wireframe Sign-off', dueDate: '2026-11-20', completed: true },
      { id: 'm2', title: 'Vendor Authentication & RBAC', dueDate: '2026-12-05', completed: true },
      { id: 'm3', title: 'RFQ & Quotation Module', dueDate: '2026-12-22', completed: false },
      { id: 'm4', title: 'UAT & Production Deployment', dueDate: '2027-01-12', completed: false },
    ],
    changeRequests: [
      {
        id: 'cr1',
        title: 'Export RFQ comparison table to CSV',
        priority: 'Medium',
        description: 'Allow procurement officers to download side-by-side vendor quotes.',
        submittedAt: '2026-12-10',
      },
    ],
  },
  {
    id: '2',
    name: 'Fleet & Logistics Tracking Suite',
    clientName: 'Penang Express Logistics',
    status: 'UAT',
    deadline: '2026-12-28',
    description: 'Real-time delivery dispatch dashboard with route optimization and automated proof-of-delivery notifications.',
    techStack: ['Angular', 'RxJS', 'SCSS', 'Node.js'],
    milestones: [
      { id: 'm5', title: 'Dispatch Map Dashboard', dueDate: '2026-11-15', completed: true },
      { id: 'm6', title: 'Driver Mobile Web View', dueDate: '2026-12-01', completed: true },
      { id: 'm7', title: 'Client UAT Sign-off', dueDate: '2026-12-24', completed: false },
    ],
    changeRequests: [],
  },
  {
    id: '3',
    name: 'Smart Clinic Appointment System',
    clientName: 'MedCare Group',
    status: 'Completed',
    deadline: '2026-11-30',
    description: 'Patient booking portal with automated SMS reminders, doctor slot management, and billing summary.',
    techStack: ['Angular', 'TypeScript', 'HTML5/CSS3', 'REST API'],
    milestones: [
      { id: 'm8', title: 'Patient Booking Flow', dueDate: '2026-10-18', completed: true },
      { id: 'm9', title: 'Admin Slot Calendar', dueDate: '2026-11-05', completed: true },
      { id: 'm10', title: 'Go-Live & Handover', dueDate: '2026-11-28', completed: true },
    ],
    changeRequests: [],
  },
  {
    id: '4',
    name: 'Inventory & Barcode Audit App',
    clientName: 'Northern Components Bhd',
    status: 'Planning',
    deadline: '2027-02-20',
    description: 'Responsive web application for warehouse stock-taking, low-stock alerts, and supplier restock triggers.',
    techStack: ['Angular', 'TypeScript', 'PWA', 'REST API'],
    milestones: [
      { id: 'm11', title: 'Database Schema & API Contract', dueDate: '2026-12-20', completed: false },
      { id: 'm12', title: 'Responsive Warehouse UI', dueDate: '2027-01-18', completed: false },
    ],
    changeRequests: [],
  },
];
