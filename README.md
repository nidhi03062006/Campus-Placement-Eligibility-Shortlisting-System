# Campus Placement Eligibility & Shortlisting System

## Project Overview

The Campus Placement Eligibility & Shortlisting System is a web-based application developed to automate the student placement eligibility and shortlisting process.

The system allows placement coordinators to define company-specific eligibility criteria based on CGPA, aptitude, coding, and communication scores. It evaluates students, identifies eligible candidates, calculates merit scores, ranks students, and manages shortlists.

## Objectives

- Automate student placement eligibility verification.
- Reduce manual errors in shortlisting.
- Calculate merit scores based on student performance.
- Rank eligible students.
- Manage shortlists according to company requirements.
- Provide department-wise statistics.

## Key Features

### 1. Student Management
- Add new student details.
- Validate student information.
- Prevent duplicate student IDs.
- View student records.

### 2. Eligibility Evaluation
- Set minimum CGPA requirements.
- Set aptitude, coding, and communication thresholds.
- Automatically evaluate eligibility.
- Display rejection reasons.

### 3. Merit Score Calculation

The system uses the following weighted formula:

**Merit Score = (Aptitude × 30%) + (Coding × 40%) + (Communication × 30%)**

### 4. Student Ranking
- Rank eligible students based on merit scores.
- Use CGPA as a tie-breaker.
- Display student rankings.

### 5. Shortlist Management
- Manually shortlist eligible students.
- Automatically shortlist top-ranked students.
- Set a maximum shortlist limit.
- Prevent ineligible students from being shortlisted.

### 6. Search and Filtering
- Search students by name or ID.
- Filter students by department.
- View eligible and ineligible students.

### 7. Department Statistics
- Display department-wise student information.
- Calculate eligible and ineligible student counts.

### 8. Data Persistence
- Store student information using Browser LocalStorage.
- Retain data after refreshing the browser.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Styling and layout |
| Bootstrap 5 | Responsive interface |
| JavaScript ES6 | Application logic |
| LocalStorage | Client-side data storage |

## Project Folder Structure

```text
Campus-Placement-Eligibility-Shortlisting-System/
│
├── index.html
├── style.css
├── script.js
├── Readme.md
└── Campus_Placement_System_Presentation.pptx
```

## How to Run the Project

1. Clone or download the repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` in a web browser.
4. Use the sample data to explore the application.
5. Add students and configure eligibility criteria.
6. View eligibility results, rankings, and shortlists.

You can also use the VS Code Live Server extension.

## Sample Eligibility Criteria

| Parameter | Minimum Requirement |
|---|---:|
| CGPA | 7.0 |
| Aptitude Score | 60 |
| Coding Score | 50 |
| Communication Score | 50 |

## Future Enhancements

- Backend integration using Node.js and a database.
- Secure placement coordinator login.
- Company-wise eligibility criteria management.
- CSV import and export.
- Automated email notifications.
- AI-based student performance analysis.
- Cloud deployment.
## Conclusion

The Campus Placement Eligibility & Shortlisting System provides an organized and automated approach to campus placement screening. It simplifies eligibility checking, merit calculation, ranking, and shortlist management using web technologies and JavaScript.
