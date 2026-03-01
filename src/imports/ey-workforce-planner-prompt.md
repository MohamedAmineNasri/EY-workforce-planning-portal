Here's the full, polished prompt ready to paste into Figma Make or v0:

🖥️ EY Internal Workforce Planning Portal — Full Design Prompt
📌 Project Overview
Design a complete, production-ready web application called "EY Workforce Planner" — an internal department workforce planning portal for a Digital Engineering team at EY. It replaces an Excel-based weekly attendance tracker. The tool is used by Engineers, Managers, and Partners to plan, monitor, and analyze weekly team presence (On-Site, WFH, Leave, etc.).
The application is desktop-first (enterprise), with tablet support. No mobile required.

🎨 EY Color System (Strict)
Use only these colors throughout the entire UI:
RoleColorHexPrimary AccentEY Yellow#FFE600Dark Background / NavbarEY Dark#161D23Body BackgroundWhite#FFFFFFPrimary TextNear Black#333333Secondary TextMedium Gray#999999Borders / DividersLight Gray#CCCCCCCard BackgroundOff-White#F5F5F5Sidebar Background#1A2128 (dark navy)Sidebar Active Item#FFE600 text on #2A3340Hover States#FFF3B0 (light yellow tint)
Status badge colors (muted, professional):
StatusColorOn-Site#2E7D32 (dark green)Work From Home#1565C0 (dark blue)Study / Alternance#6A1B9A (dark purple)Paid Leave#E65100 (burnt orange)Sick Leave#B71C1C (dark red)Public Holiday#37474F (slate)Unpaid Leave#78909C (blue-gray)Training#00695C (teal)
All badges: white text, border-radius: 4px, font-size: 11px, font-weight: 600, padding: 2px 8px.

🔤 Typography

Font: EY uses a custom font but default to "EY Interstate" or fallback Inter / IBM Plex Sans
Headings: Bold, dark (#333333), no uppercase
Body: Regular, #333333
Labels/Captions: #999999, 12px
Yellow accent used only for key CTAs, active states, and highlights — never as a background for large areas


🧭 Layout & Navigation
Left Sidebar (fixed, 240px wide, dark #1A2128):

Top: EY logo (yellow triangle + "EY" wordmark in white) + app name "Workforce Planner" in small gray text
Navigation items with icons (Lucide or similar):

📊 Dashboard
📅 Weekly Planning
🏢 Department Overview (Manager & Partner)
⚙️ Status Management (Manager only)
📁 Reports
🕐 History
👤 Profile
🚪 Logout (bottom, separated)


Active item: yellow left border 4px solid #FFE600, light background #2A3340, yellow text
Inactive items: gray text #999999, hover → white text

Top Header Bar (white, 64px, subtle bottom border #CCCCCC):

Page title (bold, 20px)
Right side: week selector, notification bell, user avatar + name + role badge


🔐 Authentication Page
Login screen — centered card on dark background (#161D23):

EY logo centered at top (yellow triangle + "EY")
Subtitle: "Workforce Planner — Digital Engineering"
Email + Password fields (clean, bordered, focus ring in #FFE600)
Primary CTA button: #FFE600 background, #333333 text, bold — "Sign In"
Optional SSO button: outlined, white text on transparent, "Sign in with Microsoft"
Footer: "© 2025 EY Internal Tools"


👤 Role-Based Pages
1. Engineer Dashboard

Welcome card: "Good morning, [Name]" with current week badge
3 summary cards (white, shadow, yellow left-border accent):

This Week's Status Summary (pie chart or color blocks)
Days Remaining to Submit
Current Mission / Project


Quick action: Yellow button "Edit My Planning"
Mini history table: last 4 weeks, compact

2. Manager Dashboard

4 KPI cards (top row):

👥 On-Site Today (number + icon)
🏠 WFH Today
🚫 On Leave Today
⚠️ Missing Submissions


Office Capacity Bar Chart: Mon–Fri, stacked bars by status type
Department Planning Table (see Weekly Grid below)
Filters: Mission/Project dropdown, Status filter, Week picker

3. Partner Dashboard

Executive-level, read-only, no editing controls
Monthly trend line chart: On-Site vs WFH over past 3 months
Donut chart: WFH vs On-Site ratio this month
Bar chart: Leave distribution by type
Table: Attendance % by Mission/Project
All charts use EY yellow as the primary data series color


📅 Weekly Planning Grid (Core Component)
Full-width table:
EmployeeMissionMonTueWedThuFriActionsAvatar + NameProject Alpha🟢 On-Site🔵 WFH🟡 Study—🔴 LeaveEdit

Each cell = colored status badge (pill)
Empty cells shown as — in gray
Locked rows shown with 🔒 icon and grayed-out cells
Engineer view: only own row is editable (inline click → dropdown)
Manager view: all rows editable + lock/unlock toggle per row
Row hover: light yellow tint #FFF3B0
Table header: sticky, #F5F5F5 background, bold labels
Week navigation: < Previous Week / Next Week > arrows + week label "Week 12 — Mar 17–21, 2025"

Status Selection Dropdown (when editing a cell):

Clean popover dropdown with all active statuses as colored rows
Each row: status color dot + label
"Clear" option at bottom


⚙️ Status Management Page (Manager Only)
Page layout: Two-column — status list left, detail/edit panel right (or modal)
Status list table:
ColorNameTypeActiveActions🟢On-SiteSystem✅View only🔵Work From HomeSystem✅View only🟣TrainingCustom✅Edit / Deactivate

System statuses: locked (no delete/edit name)
Custom statuses: full edit + deactivate + delete

Create/Edit Modal:

Status name (text input)
Color picker (predefined palette of 12 professional colors)
Active toggle
Save / Cancel buttons


🧱 Component Library (Design All of These)
ComponentSpecsStatus BadgePill, colored bg, white text, 4px radius, 11px boldKPI CardWhite bg, subtle shadow, yellow left-border, title + large number + trend indicatorWeekly Grid RowAvatar + name, mission tag, 5 status cells, action buttonPrimary Button#FFE600 bg, #333333 text, bold, 4px radius, 40px heightSecondary ButtonWhite bg, #333333 border + text, same sizeDanger Button#B71C1C bg, white textInput FieldWhite bg, #CCCCCC border, focus ring #FFE600, 40px heightDropdownSame as input, chevron icon, options list with hover stateModal DialogCentered overlay, white card, 8px radius, dark header, action buttons bottom-rightWeek PickerLeft/right arrows + "Week XX — Date Range" label, compactFilter BarHorizontal row of dropdown filters + search input + "Reset" linkToast/AlertTop-right notification, color-coded by type (success = green, warning = yellow, error = red)Data TableSticky header, zebra rows (white / #F9F9F9), sortable columnsChart CardsWhite card with chart title, recharts-style, yellow as primary colorAvatar Cell32px circle avatar (initials fallback), name bold, role tag small grayMission TagSmall pill, gray bg #EEEEEE, dark text, 3px radius

📐 Spacing & Style Rules

Base spacing unit: 8px
Card padding: 24px
Card border-radius: 6px
Card shadow: 0 1px 4px rgba(0,0,0,0.08)
No decorative gradients — flat, clean surfaces only
No rounded avatars over 50% (keep square with slight radius or circle only for avatars)
Page max-width: 1440px, centered
Content area padding: 32px horizontal


📄 Pages to Design (Full List)

Login — Auth screen
Engineer Dashboard — Personal overview
Engineer Weekly Planning — Own row editable grid
Manager Dashboard — Operational overview + KPIs
Manager Department Overview — Full team grid + filters
Manager Status Management — Status CRUD page
Partner Dashboard — Executive analytics
Reports Page — Export + history filters
Profile Page — Name, role, mission, avatar
Component Sheet — All reusable components