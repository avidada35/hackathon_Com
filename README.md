# Lost & Found Portal

A comprehensive web-based Lost & Found system for schools with admin and student functionality, built as a hackathon project for 3rd-year computer science students.

## 🌟 Features

### MVP Features (Core Requirements)
- ✅ **Admin Authentication**: Secure login system for teachers/staff
- ✅ **Item Management**: Add, view, and manage lost items with image upload
- ✅ **Student Access**: Public view of current lost items without authentication
- ✅ **Auto-Archive**: Automatic archiving of items after 30 days
- ✅ **Collection Tracking**: Mark items as collected with timestamp and staff info

### 3rd-Year Extras (Advanced Features)
- ✅ **Monthly Statistics**: Visual charts showing lost item trends over time
- ✅ **Date Filtering**: Filter items by date ranges
- ✅ **History Tracking**: Complete history of collected and archived items
- ✅ **Image Upload**: Photo support for lost items (1MB max, multiple formats)
- ✅ **Responsive Design**: Mobile-friendly interface
- ✅ **Real-time Updates**: Dynamic content loading without page refresh

## 🛠️ Technology Stack

- **Backend**: Node.js + Express.js
- **Database**: SQLite3 (file-based, no setup required)
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (no frameworks)
- **File Uploads**: Multer middleware
- **Charts**: Chart.js (CDN)
- **Authentication**: Express-session with bcrypt
- **Styling**: Custom responsive CSS with Grid and Flexbox

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ and npm installed
- Web browser (Chrome, Firefox, Safari, Edge)

### Installation & Setup

1. **Clone or extract the project**:
   ```bash
   cd hackathon
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Initialize the database**:
   ```bash
   npm run init-db
   ```

4. **Start the server**:
   ```bash
   npm start
   ```

5. **Open your browser**:
   - Main application: http://localhost:3000
   - Student view: http://localhost:3000/student/index.html
   - Admin login: http://localhost:3000/admin/login.html

## 🔐 Demo Credentials

**Admin Login:**
- Username: `admin`
- Password: `admin123`

## 📁 Project Structure

```
hackathon/
├── server.js              # Main Express server
├── package.json            # Dependencies and scripts
├── database/
│   ├── init.js            # Database initialization
│   ├── sample_data.sql    # Test data
│   └── lost_found.db      # SQLite database (created after init)
├── routes/
│   ├── admin.js           # Admin API routes
│   └── public.js          # Public API routes
├── middleware/
│   ├── auth.js            # Authentication middleware
│   └── upload.js          # File upload middleware
├── utils/
│   └── database.js        # Database utility functions
├── public/
│   ├── css/
│   │   └── style.css      # Main stylesheet
│   ├── js/
│   │   └── common.js      # Shared JavaScript utilities
│   ├── admin/
│   │   ├── login.html     # Admin login page
│   │   └── dashboard.html # Admin dashboard
│   └── student/
│       ├── index.html     # Main student view
│       ├── history.html   # Historical items
│       └── stats.html     # Statistics and charts
├── uploads/               # Uploaded images (created automatically)
├── README.md              # This file
├── demo_script.md         # Step-by-step demo guide
└── .gitignore            # Git ignore rules
```

## 🎯 API Endpoints

### Public Endpoints
- `GET /` - Redirect to student view
- `GET /items` - Get current lost items (with optional date filter)
- `GET /items/history` - Get collected/archived items
- `GET /stats/monthly` - Get monthly statistics
- `GET /summary` - Get item count summary
- `GET /health` - Health check

### Admin Endpoints (Authentication Required)
- `POST /admin/login` - Admin login
- `POST /admin/logout` - Admin logout
- `GET /admin/check-auth` - Check authentication status
- `GET /admin/user` - Get current user info
- `POST /admin/items` - Add new lost item (with optional image)
- `GET /admin/items` - Get current items (admin view)
- `POST /admin/items/:id/collect` - Mark item as collected

## 📱 User Guide

### For Students
1. **Browse Items**: Visit the main page to see current lost items
2. **Filter by Date**: Use the date filter to narrow down results
3. **View Details**: Click on items to see location and collection info
4. **Check History**: View past collected/archived items
5. **See Statistics**: Check monthly trends and statistics

### For Administrators
1. **Login**: Use admin credentials to access the dashboard
2. **Add Items**: Fill out the form with item details and optional photo
3. **Manage Items**: View all current items in a table format
4. **Mark as Collected**: Click the button when someone claims an item
5. **Auto-Archive**: Items are automatically archived after 30 days

## 🔧 Configuration

### Environment Variables (Optional)
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment mode

### Database Location
- SQLite database is stored at `database/lost_found.db`
- Uploaded images are stored in `uploads/` directory

### Session Configuration
- Session secret: `hackathon-lost-found-secret-key`
- Session duration: 24 hours
- Secure cookies: disabled (enable for production with HTTPS)

## 🧪 Sample Data

The system includes sample data for demonstration:
- 13 test lost items with various statuses and dates
- Items from different months to show statistics
- Mix of current, collected, and archived items
- Default admin account pre-created

## 📊 Key Metrics

The system tracks several important metrics:
- **Collection Rate**: Percentage of items successfully claimed
- **Average Resolution Time**: Days from report to collection
- **Monthly Trends**: Visual charts of item volume over time
- **Auto-Archive**: Items older than 30 days are automatically archived

## 🎨 Design Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Clean, professional interface with card-based layouts
- **Color-Coded Status**: Visual indicators for item status
- **Image Support**: Photo uploads with preview and validation
- **Progressive Enhancement**: Works with JavaScript disabled (basic functionality)

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **Session Management**: Secure server-side sessions
- **File Upload Validation**: Type, size, and content validation
- **SQL Injection Protection**: Parameterized queries
- **XSS Prevention**: HTML escaping and content security

## 🚀 Production Deployment

For production deployment:

1. **Environment Setup**:
   - Set `NODE_ENV=production`
   - Use HTTPS and enable secure cookies
   - Configure proper session secret
   - Set up process manager (PM2, forever)

2. **Database**:
   - Consider PostgreSQL or MySQL for production
   - Implement proper backup strategy
   - Set up database migrations

3. **Security**:
   - Enable HTTPS/SSL
   - Add rate limiting
   - Implement CSRF protection
   - Add input validation middleware

4. **Performance**:
   - Enable gzip compression
   - Add Redis for sessions
   - Implement caching strategies
   - Optimize images and assets

## 🐛 Troubleshooting

### Common Issues

1. **Database not found**: Run `npm run init-db` first
2. **Permission errors**: Check file system permissions for database and uploads directories
3. **Images not displaying**: Verify uploads directory exists and is writable
4. **Login fails**: Check database was initialized with sample data

### Debug Mode
Set environment variable `DEBUG=true` for detailed logging.

## 🤝 Contributing

This is a hackathon project designed for educational purposes. Feel free to:
- Fork and modify for your own hackathon
- Add new features and improvements
- Fix bugs and optimize performance
- Extend with additional functionality

## 📄 License

MIT License - see package.json for details.

## 👥 Team

Built for the Computer Science Hackathon 2025 - designed for 3rd-year students to showcase full-stack development skills using AI coding assistance.

---

**Happy Coding! 🎉**

For detailed demo instructions, see `demo_script.md`.
