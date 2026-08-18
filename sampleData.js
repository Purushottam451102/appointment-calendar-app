// sampleData.js - Initial demo appointments relative to current month/year

function getSampleAppointments() {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); // 0-indexed
    
    // Helper to format date string YYYY-MM-DD
    const formatDate = (year, month, day) => {
        const m = String(month + 1).padStart(2, '0');
        const d = String(day).padStart(2, '0');
        return `${year}-${m}-${d}`;
    };

    return [
        {
            id: "apt-1",
            title: "Dental Cleaning & Checkup",
            category: "Health & Medical",
            clientName: "Dr. Sarah Jenkins (BrightSmile Clinic)",
            clientContact: "+1 (555) 234-5678 | sarah@brightsmile.com",
            date: formatDate(currentYear, currentMonth, 17), // Today!
            startTime: "09:30",
            endTime: "10:30",
            location: "BrightSmile Dental Clinic, Suite 402",
            priority: "Medium",
            status: "Upcoming",
            notes: "Annual routine checkup and polishing. Bring insurance card.",
            color: "#3b82f6" // blue
        },
        {
            id: "apt-2",
            title: "Project Strategy Sync with Product Team",
            category: "Business Meeting",
            clientName: "Alex Rivera & Product Leads",
            clientContact: "alex.rivera@techcorp.io",
            date: formatDate(currentYear, currentMonth, 17), // Today!
            startTime: "14:00",
            endTime: "15:00",
            location: "Google Meet (https://meet.google.com/xyz-abc-123)",
            priority: "High",
            status: "Upcoming",
            notes: "Review Q3 roadmap milestone deliverables and design specifications.",
            color: "#8b5cf6" // purple
        },
        {
            id: "apt-3",
            title: "Financial Advisory & Tax Consultation",
            category: "Consultation",
            clientName: "Marcus Vance (Vance Financial)",
            clientContact: "m.vance@vancefin.com",
            date: formatDate(currentYear, currentMonth, 18), // Tomorrow
            startTime: "11:00",
            endTime: "12:00",
            location: "Vance Financial HQ, Floor 12",
            priority: "High",
            status: "Upcoming",
            notes: "Quarterly portfolio rebalancing and tax deduction review.",
            color: "#10b981" // emerald
        },
        {
            id: "apt-4",
            title: "UI/UX Client Feedback Session",
            category: "Client Call",
            clientName: "Elena Rostova (Design Director)",
            clientContact: "elena@creativestudio.com",
            date: formatDate(currentYear, currentMonth, 18), // Tomorrow
            startTime: "16:00",
            endTime: "17:00",
            location: "Zoom Call",
            priority: "Medium",
            status: "Upcoming",
            notes: "Present revised wireframes for mobile dashboard navigation.",
            color: "#f59e0b" // amber
        },
        {
            id: "apt-5",
            title: "Car Full Service & Oil Change",
            category: "Personal Maintenance",
            clientName: "AutoPro Service Center",
            clientContact: "+1 (555) 987-6543",
            date: formatDate(currentYear, currentMonth, 20),
            startTime: "08:00",
            endTime: "10:00",
            location: "AutoPro Station, 5th Avenue",
            priority: "Low",
            status: "Upcoming",
            notes: "Routine 10k mile maintenance check and tire rotation.",
            color: "#64748b" // slate
        },
        {
            id: "apt-6",
            title: "Weekly Fitness & Personal Training",
            category: "Personal",
            clientName: "Coach David",
            clientContact: "david.fit@gym.com",
            date: formatDate(currentYear, currentMonth, 22),
            startTime: "17:30",
            endTime: "18:30",
            location: "Equinox Gym - Studio B",
            priority: "Low",
            status: "Upcoming",
            notes: "Strength training session focus on core and shoulders.",
            color: "#ec4899" // pink
        },
        {
            id: "apt-7",
            title: "New Client Intake & Discovery Call",
            category: "Consultation",
            clientName: "Samantha Reed",
            clientContact: "samantha.r@innovate.co",
            date: formatDate(currentYear, currentMonth, 10), // Past
            startTime: "13:00",
            endTime: "14:00",
            location: "Zoom Video Call",
            priority: "High",
            status: "Completed",
            notes: "Discussed project scope, budget constraints, and timeline.",
            color: "#10b981"
        },
        {
            id: "apt-8",
            title: "Legal Document Review & Signing",
            category: "Legal & Regulatory",
            clientName: "Attorney Harrison",
            clientContact: "harrison@legalpartners.com",
            date: formatDate(currentYear, currentMonth, 12), // Past
            startTime: "15:30",
            endTime: "16:30",
            location: "Law Chambers, Room 301",
            priority: "High",
            status: "Completed",
            notes: "Finalized vendor service level agreements.",
            color: "#ef4444" // red
        },
        {
            id: "apt-9",
            title: "Quarterly All-Hands Sync",
            category: "Business Meeting",
            clientName: "Company Wide",
            clientContact: "internal@company.com",
            date: formatDate(currentYear, currentMonth, 25),
            startTime: "10:00",
            endTime: "11:30",
            location: "Main Auditorium & Online Stream",
            priority: "High",
            status: "Upcoming",
            notes: "CEO presentation on Q3 achievements and team highlights.",
            color: "#8b5cf6"
        },
        {
            id: "apt-10",
            title: "Orthodontist Retainer Check",
            category: "Health & Medical",
            clientName: "Dr. Miller",
            clientContact: "+1 (555) 333-2211",
            date: formatDate(currentYear, currentMonth, 28),
            startTime: "14:30",
            endTime: "15:00",
            location: "Apex Dental Clinic",
            priority: "Low",
            status: "Upcoming",
            notes: "Quick checkup for night guard fit.",
            color: "#3b82f6"
        }
    ];
}
