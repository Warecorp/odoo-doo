# 🚀 START HERE - Quick Reference

## ⚡ Easiest Way to Run

```bash
cd ~/odoo-doo
./scripts/start.sh
```

This starts **both** backend and frontend servers. Press `Ctrl+C` to stop.

Then open: **http://localhost:3000**

---

## 📋 Manual Start (Two Terminals)

If you prefer to run them separately:

### Terminal 1 - Backend
```bash
cd ~/odoo-doo/backend
npm run dev
```
Wait for: `✨ Server ready`

### Terminal 2 - Frontend
```bash
cd ~/odoo-doo/frontend
npm run dev
```
Wait for: `Ready in...`

---

## 🐛 Images Not Showing?

Run this diagnostic:
```bash
~/odoo-doo/scripts/test-images.sh
```

**Common issue:** Backend not running!
- Images are served by the backend at `http://localhost:3001/images/...`
- If backend isn't running, no images will load
- Start backend first, then frontend

---

## ✅ Working Features

All pages should work when both servers are running:

- **Dashboard** (`/`) - Stats and charts
- **Employees** (`/employees`) - Directory with avatars
  - Click employee → Full profile with skills
- **Timesheets** (`/timesheets`) - Calendar view
- **Planning** (`/planning`) - Resource calendar
- **Projects** (`/projects`) - Project list
- **CRM** (`/crm`) - Pipeline Kanban
- **AI Chat** (`/ai-chat`) - Claude assistant

**Toggle archived/active on:** Employees, CRM, Projects

---

## 🔧 Quick Fixes

**Backend won't start:**
```bash
cd ~/odoo-doo/backend
rm -rf node_modules
npm install
npm run dev
```

**Frontend errors:**
```bash
cd ~/odoo-doo/frontend
rm -rf .next
npm run dev
```

**Images still not showing after starting backend:**
1. Check backend console shows: `📸 Serving images from: ...`
2. Test: `curl -I http://localhost:3001/images/hr_employee/hr_employee_20_avatar_128.png`
3. Hard refresh browser: `Ctrl+Shift+R`

---

## 📊 What You Have

- ✅ 129,867 records imported
- ✅ 105 employees with avatars
- ✅ 66,121 timesheet entries
- ✅ 106 projects
- ✅ 371 CRM opportunities
- ✅ All features working

---

## 🎯 Remember

**BOTH SERVERS MUST BE RUNNING** for images and all features to work:
1. Backend (port 3001) - Serves API + images
2. Frontend (port 3000) - UI application

Use `./scripts/start.sh` to start both at once!
