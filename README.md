Create a professional, detailed and visually attractive `README.md` file for my hackathon project.

# Project Name
The Lost & Found Detective

# Tagline
"Every Lost Item Has a Way Home."

## Project Overview
The Lost & Found Detective is an AI-powered Lost & Found platform that helps people recover their lost belongings by intelligently matching lost and found item reports.

The platform uses image recognition, text similarity, timestamps, categories and location information to identify potential matches.

It also provides ownership verification, automated notifications and an agentic AI workflow to simplify the recovery process.

## Problem Statement
People frequently lose personal belongings in colleges, public places, offices and other locations. Traditional lost-and-found systems rely on manual searching, making it difficult to identify matching items.

Our solution uses AI to automate the matching process and help reconnect lost belongings with their rightful owners.

## Key Features

1. AI-Powered Smart Matching
   - Image similarity analysis.
   - Description and keyword matching.
   - Date and time compatibility.
   - Location-based matching.
   - AI-generated match scores.

2. Lost Item Reporting
   - Upload item photographs.
   - Enter item descriptions.
   - Add lost date, time and location.
   - Track report status.

3. Found Item Reporting
   - Submit found item details.
   - Upload photographs.
   - Add category and location.
   - Find potential owners.

4. Ownership Verification
   - Secure verification requests.
   - Private identifying questions.
   - Approve or reject claims.
   - Recovery status tracking.

5. Detective AI Agent
   - Analyzes reports.
   - Searches for potential matches.
   - Ranks matching results.
   - Explains why items may match.
   - Initiates verification workflows.
   - Coordinates notifications.

6. Notification System
   - Match alerts.
   - Verification updates.
   - Recovery notifications.

7. Admin Dashboard
   - Monitor reports.
   - Manage users.
   - Review verification requests.
   - Track recovered items.

## Technology Stack

Mention the technologies actually used in the project, such as:

- Frontend: React.js, TypeScript
- Styling: Tailwind CSS
- Backend: Supabase
- Database: PostgreSQL
- Authentication: Supabase Auth
- Storage: Supabase Storage
- AI: Configured vision and language AI services or local matching algorithm
- Icons: Lucide React

Do not claim integrations that are not implemented.

## How It Works

Explain the complete workflow:

Step 1: User reports a lost or found item.

Step 2: The platform analyzes the submitted information.

Step 3: The AI matching engine compares relevant reports.

Step 4: Potential matches are generated with similarity scores.

Step 5: Users receive notifications.

Step 6: Ownership verification takes place.

Step 7: The item is marked as recovered after confirmation.

## Project Architecture

Include a Mermaid architecture diagram showing:

User → React Frontend → Backend / Supabase → AI Matching Engine → Match Results → Ownership Verification → Notifications → Item Recovery.

## Installation and Setup

Provide clear step-by-step instructions:

1. Clone the repository.
2. Navigate into the project folder.
3. Install dependencies using npm install.
4. Configure environment variables.
5. Start the development server using npm run dev.

Include example environment variable names in `.env.example` without exposing real API keys.

## Environment Variables

Document the actual variables required by the project, including Supabase URL, Supabase public key and any configured AI service keys.

Explain that secret API keys must only be stored securely on the server.

## Folder Structure

Generate the actual project folder structure based on the existing codebase. Explain the purpose of important folders and files.

## Screenshots

Create a dedicated screenshots section with placeholders for:
- Landing Page
- User Dashboard
- Lost Item Reporting
- Found Item Reporting
- AI Match Results
- Detective AI Assistant
- Admin Dashboard

Do not invent screenshot links.

## Future Enhancements

- Advanced computer vision.
- More accurate semantic matching.
- Real-time notifications.
- Interactive location maps.
- Multilingual support.
- Mobile application.
- Improved AI-assisted verification.

## Security and Privacy

Explain:
- Secure authentication.
- User-specific report access.
- Private ownership verification.
- Protected API credentials.
- Image upload validation.
- Responsible handling of personal information.

## Hackathon Impact

Explain how this platform:
- Reduces manual searching.
- Saves time.
- Improves the chances of recovering belongings.
- Connects people through technology.
- Uses AI to solve a practical everyday problem.

## Contributors

Add a section for team members with placeholders for names and roles. Do not invent names.

## License

Include an MIT License section only if the project owner chooses that license. Otherwise leave a placeholder.

## README DESIGN REQUIREMENTS

Make the README visually attractive and professional.

Use:
- Clear Markdown headings.
- Relevant emojis.
- Feature tables where useful.
- Mermaid diagrams.
- Clean code blocks.
- GitHub-compatible formatting.
- Badges for technologies actually used.
- A table of contents.
- Consistent formatting.

Use the project's peach aesthetic identity in the branding and descriptions, but keep the README readable and suitable for GitHub.

IMPORTANT:
1. Inspect the existing project before writing the README.
2. Document only features and technologies actually implemented.
3. Clearly distinguish working features from planned features.
4. Do not invent API integrations, screenshots, deployment URLs or contributors.
5. Make the README complete, professional and suitable for a college hackathon presentation.

Finally, create or update the root-level `README.md` file.
