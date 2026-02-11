# 🎉 Odoo Doo - Ready to Use!

Your Odoo data browser is **fully built and running**!

## 🚀 Quick Start

### 1. Start the Backend
```bash
cd ~/odoo-doo/backend
npm run dev
```
Backend runs on **http://localhost:3001**

### 2. Start the Frontend
```bash
cd ~/odoo-doo/frontend  
npm run dev
```
Frontend opens on **http://localhost:3000**

### 3. Browse Your Data
Open **http://localhost:3000** in your browser

---

## ✨ Features Available

### 📊 **Dashboard** (Home Page)
- Overview statistics
- Top employees by hours (last 30 days)
- Top projects by hours
- Sales pipeline chart
- Department distribution

### 👥 **Employees** 
- **Directory** - Card grid with 105 employees
  - Search by name
  - Filter by department
  - **Toggle archived/active employees**
  - Click for employee details
- **Skills Matrix** - View all employee skills
- **Org Chart** - Hierarchical company structure

### ⏰ **Timesheets**
- **Calendar View** - FullCalendar with 66K+ entries
  - Month/Week view toggle
  - Filter by employee
  - Color-coded hours (>8h red, <4h yellow, normal purple)
- Summary statistics

### 📅 **Planning**
- Resource scheduling calendar
- 10K+ planning slots
- Role-based filtering

### 💼 **Projects**
- Project list with stats
- **Toggle archived/active projects**
- Task counts, managers, clients

### 🎯 **CRM Pipeline**
- Visual Kanban board
- 371 opportunities across 6 stages
- **Toggle archived/active leads**
- Revenue, probability, priority badges

### 🤖 **AI Assistant**
- Natural language queries
- **Model selector** (Haiku/Sonnet/Opus)
- SQL generation and execution
- Results display

---

## 🔑 Key Features

### Archive/Active Toggle
**All major tables** now have active/archived toggle:
- ✅ Employees
- ✅ Projects  
- ✅ CRM Leads
- Toggle button in top-right of each page

### Navigation
- Click any **employee card** → detailed profile with skills, reports, timesheets
- **Sidebar menu** expands to show sub-pages
- Works on mobile (hamburger menu)

---

## 📊 Your Data (Already Imported)

| Module | Records | Status |
|--------|---------|--------|
| Employees | 105 | ✅ Ready |
| Timesheets | 66,121 | ✅ Ready |
| Projects | 106 | ✅ Ready |
| Tasks | 1,215 | ✅ Ready |
| CRM Leads | 371 | ✅ Ready |
| Contacts | 2,619 | ✅ Ready |
| Planning | 10,646 | ✅ Ready |

**Database:** `~/odoo-doo/backend/database.sqlite` (27MB)

---

## 🎨 UI Features

- **Odoo purple theme** (#714B67)
- **Responsive design** - works on all screen sizes
- **Loading states** - smooth skeletons while data loads
- **Search & filters** - all list views
- **Avatar images** - from your Odoo binaries
- **Color-coded badges** - priorities, statuses
- **Smooth animations**

---

## 🤖 Using AI Assistant

1. Click **"AI Assistant"** in sidebar
2. Enter your **Anthropic API key** (starts with `sk-ant-api03-...`)
3. Select model:
   - **Haiku** - Fast, cost-effective
   - **Sonnet** - Balanced
   - **Opus** - Most powerful
4. Ask questions:
   - "Show employees in Engineering department"
   - "How many hours logged this month?"
   - "List opportunities over $50K"
   - "Which projects have overdue tasks?"

---

## 🐛 Troubleshooting

**Backend won't start:**
```bash
cd ~/odoo-doo/backend
ls -lh database.sqlite  # Should show ~27MB
npm install  # Re-install if needed
npm run dev
```

**Frontend errors:**
```bash
cd ~/odoo-doo/frontend
rm -rf .next
npm run dev
```

**404 errors on routes:**
- All major routes are now implemented
- Employee detail pages: `/employees/[id]`
- Skills matrix: `/employees/skills`
- Org chart: `/employees/org-chart`

**Images not loading:**
```bash
ls -la ~/odoo-doo/binaries
# Should link to /home/markteskey/odoo-legacy/odoo-data/binaries
```

---

## 📁 Project Structure

```
~/odoo-doo/
├── backend/
│   ├── src/
│   │   ├── routes/      # API endpoints
│   │   ├── models/      # Data queries
│   │   ├── database/    # Schema & connection
│   │   └── ai/          # Claude integration
│   └── database.sqlite  # Your data (27MB)
├── frontend/
│   ├── app/
│   │   ├── page.tsx              # Dashboard
│   │   ├── employees/            # Employee pages
│   │   │   ├── page.tsx         # Directory
│   │   │   ├── [id]/page.tsx    # Detail page
│   │   │   ├── skills/page.tsx  # Skills matrix
│   │   │   └── org-chart/page.tsx
│   │   ├── timesheets/page.tsx
│   │   ├── planning/page.tsx
│   │   ├── projects/page.tsx
│   │   ├── crm/page.tsx
│   │   └── ai-chat/page.tsx
│   └── components/ui/   # shadcn components
└── binaries/           # Symlink to avatars
```

---

## 🚀 Deploy to Azure

When ready to deploy:

1. **Build frontend:**
```bash
cd ~/odoo-doo/frontend
npm run build
```

2. **Deploy to Azure Static Web Apps:**
```bash
az staticwebapp create \
  --name odoo-doo \
  --resource-group <your-rg> \
  --location "East US 2"
```

Full deployment guide in `README.md`

---

## ✅ All Fixed Issues

- ✅ Employee directory showing all 105 employees
- ✅ Employee detail pages (`/employees/[id]`) working
- ✅ Skills matrix page working
- ✅ Org chart page working
- ✅ Archive/Active toggle on all major tables
- ✅ Search and filters functional
- ✅ Avatar images loading correctly
- ✅ All API endpoints responding
- ✅ Tailwind CSS v3 stable

---

**You're all set!** 🎉

Start both servers and open http://localhost:3000 to explore your data.

**Need help?** Check `README.md` or `PROJECT_SUMMARY.md` for detailed documentation.
