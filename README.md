# T@ZUL'S CARE Student Portal

A premium frontend student portal made with HTML, CSS, and JavaScript.

## How to run in VS Code

1. Download and unzip the project.
2. Open the folder in VS Code.
3. Install the VS Code extension: **Live Server**.
4. Right-click `index.html`.
5. Click **Open with Live Server**.

## Demo Login

### Admin
- Username: `admin`
- Password: `admin123`

### Student
- User ID: `STU001`
- Password: `student123`

Another demo:
- User ID: `STU002`
- Password: `student123`

## Features

- Premium education website homepage
- Student login panel
- Admin login panel
- Admin dashboard
- Add / edit / delete student information
- Admin-only website logo upload/change
- Crop, zoom, move, and resize website logo from admin panel
- Admin-only student profile picture upload/change
- Crop, zoom, move, and resize student profile photos from admin panel
- Add attendance
- Add weekly exam results
- Add annual results
- Upload/re-upload documents
- Teacher notice/control panel
- Change portal name, theme color, and website logo
- Printable student profile/result

## Important Note

This is a frontend demo and stores data in browser localStorage.
For real school use, add a backend such as Laravel, PHP/MySQL, Node.js, or Firebase with secure authentication.


## Latest Cleanup Update

- Login page does not display demo username/password on screen.
- Login inputs are empty and password inputs are hidden/masked.
- Admin-side password fields are masked.
- Logo/photo upload uses clean custom buttons so selected file-name text does not appear under images.
- Image editor preview no longer draws instruction text over/below the uploaded image.


## Student Login ID & Password Management

- Admin can create or reset student login passwords from a separate Student Login IDs panel.
- Admin can create a new student login account with student ID and password.
- Admin can generate a strong password for any student.
- Passwords are not shown on the public login page.


## Monthly Fees / Salary Management

- Admin can add, edit, and delete monthly student fee/salary records.
- Admin can track who paid, who has not paid, partial payments, and outstanding arrears.
- Each fee record includes month, year, due amount, paid amount, payment date, receiver name, status, and admin note.
- Student portal shows monthly fee/payment history, payment date, receiver name, yearly total deposited, and outstanding balance.
- If payment is complete, student fee status shows Active/Paid. If payment is missing or partial, it shows Inactive/Arrears.


## Admin Password Reset

Admin username: `admin`
Admin password: `Admin@12345`

This version automatically resets the admin password when opened, even if the browser already has old localStorage data.


## Student Profile School Name Update

- Student profile now shows the school/portal name under the student name.
- If admin changes the portal/school name from Settings, it updates automatically in the student profile.


## Fixed safe static version

This version includes repair checks for old browser localStorage data, keeps the admin password reset active, and prevents old saved data from breaking newer portal features.

Admin login:
- Username: `admin`
- Password: `Admin@12345`


## Class Based Data System

- Admin Panel now includes `Class Based Data`.
- Categories included: Class 6, Class 7, Class 8, Class 9, SSC.
- Each class shows only the students of that class.
- Class page also shows related fee records, weekly exam records, and attendance records.
- Student add/edit form now uses class/category dropdown.


## Class Sheet PDF and Class Routine System

- Admin Panel now includes `Class PDFs`.
- Admin can upload, edit, replace, and delete class-based PDF sheets.
- PDF sheets are separated by class/category: Class 6, Class 7, Class 8, Class 9, SSC.
- Student portal shows only the PDF sheets for the student's own class.
- Admin Panel now includes `Class Routines`.
- Admin can set class-based routine by day, time, subject, teacher, room, and note.
- Student portal shows the routine for the student's own class.
