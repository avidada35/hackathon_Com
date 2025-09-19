# Lost & Found Portal - Demo Script

This document provides a step-by-step demo script for judges to evaluate all functionality of the Lost & Found Portal.

## 🎯 Demo Overview

**Total Time**: 10-15 minutes  
**Difficulty**: Beginner-friendly  
**Prerequisites**: Web browser, project running on localhost:3000

## 🚀 Setup Instructions (2 minutes)

### Step 1: Start the Application
```bash
cd hackathon
npm install
npm run init-db
npm start
```

### Step 2: Verify Server is Running
- Open browser to http://localhost:3000
- Should redirect to student view automatically
- Verify navigation menu is visible

**Expected Result**: Student interface loads with navigation menu (Current Items, History, Statistics, Admin Login)

---

## 👨‍🎓 Student Experience Demo (5 minutes)

### Step 3: Browse Current Lost Items
- **Action**: Navigate to http://localhost:3000/student/index.html
- **What to show**: 
  - Grid layout of current lost items
  - Item cards with descriptions, locations, and images (where available)
  - Summary statistics at the top (current, collected, archived, total)
  - Auto-archive dates displayed on each item

**Expected Result**: See sample lost items in a responsive grid layout with statistics summary

### Step 4: Test Date Filtering
- **Action**: Use the date filter at the top
- **Steps**:
  1. Click on the date input field
  2. Select a recent date (e.g., 2025-09-01)
  3. Observe how the items list updates
  4. Click "Clear Filter" to reset

**Expected Result**: Items list filters based on date selection and resets when cleared

### Step 5: View Item History
- **Action**: Click "History" in navigation
- **What to show**:
  - Historical items (collected and archived)
  - Status indicators (blue for collected, red for archived)
  - Collection information (who collected, when)
  - Filter options by status
  - Statistics showing collection rates

**Expected Result**: History page shows past items with status information and filtering options

### Step 6: Check Statistics Dashboard
- **Action**: Click "Statistics" in navigation
- **What to show**:
  - Monthly bar chart showing item trends
  - Key metrics (collection rate, average resolution time)
  - Recent trends analysis
  - Overview statistics

**Expected Result**: Statistics page displays Chart.js visualization with monthly data and key metrics

---

## 👨‍💼 Admin Experience Demo (6 minutes)

### Step 7: Admin Login
- **Action**: Click "Admin Login" in navigation
- **Steps**:
  1. Navigate to login page
  2. Enter demo credentials:
     - Username: `admin`
     - Password: `admin123`
  3. Click "Login"

**Expected Result**: Successful login redirects to admin dashboard

### Step 8: Add New Lost Item (Without Image)
- **Action**: Fill out "Add New Lost Item" form
- **Steps**:
  1. Description: "Blue water bottle with sports team logo"
  2. Found Location: "Gymnasium - near basketball court"
  3. Collection Location: "Main office"
  4. Leave image field empty
  5. Click "Add Item"

**Expected Result**: Success message appears, form resets, item appears in current items table below

### Step 9: Add New Lost Item (With Image)
- **Action**: Add another item with an image
- **Steps**:
  1. Description: "Red baseball cap"
  2. Found Location: "Sports field"
  3. Collection Location: "Main office"
  4. Upload any image file (JPG, PNG, etc.)
  5. Verify image preview appears
  6. Click "Add Item"

**Expected Result**: Item added successfully with image, preview shows during upload

### Step 10: Mark Item as Collected
- **Action**: Use the admin dashboard table
- **Steps**:
  1. Scroll to "Current Lost Items" table
  2. Find any item in the table
  3. Click "Mark as Collected" button for that item
  4. Confirm the action

**Expected Result**: Item disappears from current items table (moved to collected status)

### Step 11: Verify Admin Changes in Student View
- **Action**: Test the changes from student perspective
- **Steps**:
  1. Open new browser tab/window
  2. Navigate to http://localhost:3000/student/index.html
  3. Verify new items are visible
  4. Check history page for collected item
  5. Verify statistics updated

**Expected Result**: Student view reflects admin changes immediately (new items visible, collected item in history)

---

## 🔧 Technical Features Demo (2 minutes)

### Step 12: Test Auto-Archive Feature
- **Action**: Demonstrate understanding of auto-archive
- **Explanation**: 
  - Items older than 30 days are automatically archived
  - This happens when API calls are made
  - Sample data includes items of various ages
  - Archive dates are displayed on item cards

**Expected Result**: Explain that items from July would be archived automatically

### Step 13: Test Responsive Design
- **Action**: Resize browser window or use mobile view
- **Steps**:
  1. Open browser developer tools (F12)
  2. Toggle device simulation mode
  3. Test mobile view (iPhone, iPad sizes)
  4. Navigate through different pages

**Expected Result**: Layout adapts to different screen sizes, navigation becomes mobile-friendly

### Step 14: Test Error Handling
- **Action**: Demonstrate error handling
- **Steps**:
  1. Try login with wrong credentials
  2. Try uploading oversized file (if available)
  3. Try uploading non-image file
  4. Test form validation (empty required fields)

**Expected Result**: Appropriate error messages display, good user experience maintained

---

## 🏆 Judge Evaluation Points

### MVP Requirements ✅
- **Admin authentication**: Secure login system
- **Item management**: Add, view, manage items
- **Student access**: Public item viewing
- **Auto-archive**: 30-day automatic archiving
- **Collection tracking**: Mark items as collected

### 3rd-Year Extras ✅
- **Monthly statistics**: Chart.js visualizations
- **Date filtering**: Dynamic filtering capabilities
- **History tracking**: Complete audit trail
- **Image upload**: Photo support with validation
- **Responsive design**: Mobile-friendly interface

### Technical Implementation ✅
- **Node.js + Express**: Modern backend framework
- **SQLite database**: File-based database
- **Vanilla frontend**: No framework dependencies
- **File upload handling**: Multer integration
- **Session management**: Secure authentication
- **API design**: RESTful endpoints

### Code Quality ✅
- **Modular structure**: Organized file hierarchy
- **Error handling**: Comprehensive error management
- **Security**: Input validation, XSS prevention
- **Documentation**: Comprehensive README and comments
- **Beginner-friendly**: Clear code for 3rd-year students

---

## 🐛 Troubleshooting During Demo

### If Login Fails
- Verify database was initialized: `npm run init-db`
- Check console for error messages
- Try refreshing the page

### If Images Don't Load
- Check uploads directory exists
- Verify file permissions
- Check file size (max 1MB)

### If Statistics Don't Show
- Verify sample data loaded correctly
- Check browser console for JavaScript errors
- Refresh the page

### If Server Won't Start
- Check port 3000 is available
- Verify all dependencies installed: `npm install`
- Check Node.js version (14+ required)

---

## 🎬 Demo Script Summary

1. **Student View** (5 min): Browse items, filter, history, statistics
2. **Admin Login** (1 min): Authenticate with demo credentials
3. **Add Items** (2 min): Create new items with/without images
4. **Manage Items** (1 min): Mark items as collected
5. **Verify Changes** (1 min): Confirm updates in student view
6. **Technical Features** (2 min): Responsive design, error handling

**Total**: ~12 minutes + questions

This demo script ensures judges see all major functionality while maintaining a smooth, professional presentation flow.