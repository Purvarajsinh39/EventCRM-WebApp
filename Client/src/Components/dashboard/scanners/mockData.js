export const initialPendingRequests = [
  {
    id: 1,
    name: "Rahul Patel",
    email: "rahul@example.com",
    phone: "+91 98765 43210",
    companyCode: "ABC-2026-3939",
    event: "Tech Fest",
    requestedAt: "10 minutes ago",
    status: "Pending"
  },
  {
    id: 2,
    name: "Jay Shah",
    email: "jay@example.com",
    phone: "+91 98765 43211",
    companyCode: "ABC-2026-3939",
    event: "Garba Night",
    requestedAt: "25 minutes ago",
    status: "Pending"
  },
  {
    id: 3,
    name: "Neha Patel",
    email: "neha@example.com",
    phone: "+91 98765 43212",
    companyCode: "ABC-2026-3939",
    event: "College Fest",
    requestedAt: "1 hour ago",
    status: "Pending"
  }
];

export const initialActiveScanners = [
  {
    id: 4,
    name: "Amit Shah",
    email: "amit@example.com",
    event: "Tech Fest",
    scansToday: 82,
    totalScans: 420,
    lastScan: "2 minutes ago",
    status: "Active",
    device: "Android Scanner #01",
    phone: "+91 98765 43213"
  },
  {
    id: 5,
    name: "Kunal Patel",
    email: "kunal@example.com",
    event: "Garba Night",
    scansToday: 64,
    totalScans: 318,
    lastScan: "8 minutes ago",
    status: "Active",
    device: "iOS Scanner #04",
    phone: "+91 98765 43214"
  }
];

export const mockScanTimeline = [
  { id: 10492, event: "Tech Fest", time: "2 minutes ago", result: "Valid" },
  { id: 10491, event: "Tech Fest", time: "4 minutes ago", result: "Valid" },
  { id: 10488, event: "Tech Fest", time: "7 minutes ago", result: "Already Scanned" },
  { id: 10485, event: "Tech Fest", time: "12 minutes ago", result: "Invalid" },
];
