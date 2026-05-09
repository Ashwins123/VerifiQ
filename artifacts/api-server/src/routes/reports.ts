import { Router } from "express";

const router = Router();

const MOCK_REPORTS = [
  { id: 1, type: "candidate", name: "Candidate Verification Report - May 2025", generatedAt: new Date().toISOString(), status: "ready", downloadUrl: null },
  { id: 2, type: "revenue", name: "Revenue Analytics Report - Q1 2025", generatedAt: new Date().toISOString(), status: "ready", downloadUrl: null },
  { id: 3, type: "invoice", name: "Invoice Summary Report - April 2025", generatedAt: new Date().toISOString(), status: "ready", downloadUrl: null },
  { id: 4, type: "sla", name: "SLA Performance Report - May 2025", generatedAt: new Date().toISOString(), status: "processing", downloadUrl: null },
  { id: 5, type: "user_activity", name: "User Activity Report - May 2025", generatedAt: new Date().toISOString(), status: "ready", downloadUrl: null },
];

router.get("/reports", (req, res) => {
  const { type } = req.query as { type?: string };
  const reports = type ? MOCK_REPORTS.filter(r => r.type === type) : MOCK_REPORTS;
  res.json(reports);
});

router.get("/reports/revenue", (_req, res) => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const data = months.slice(0, now.getMonth() + 1).map((month, i) => ({
    month,
    value: Math.floor(120000 + Math.random() * 80000 + i * 10000),
    secondary: Math.floor(80000 + Math.random() * 40000 + i * 5000),
  }));
  res.json(data);
});

export default router;
