Design a premium, production-ready SaaS dashboard UI for an AI-powered enterprise knowledge platform called:

SAARTHI
"Multi-Agent Enterprise Knowledge Intelligence"

The product is an AI-enabled knowledge platform where users upload enterprise documents, search their knowledge base, ask questions, and receive grounded answers from a multi-agent RAG system.

IMPORTANT:
Use the attached reference image as the PRIMARY visual inspiration for the interface.

Match its overall design language closely:
- Minimal premium SaaS aesthetic
- Soft monochrome / off-white background
- Large rounded containers
- Subtle glassmorphism
- Soft shadows
- Thin light-gray borders
- Black/dark charcoal typography
- Warm orange accent color
- Very clean spacious layout
- Rounded pill buttons
- Large editorial-style headings
- Minimal icons
- Data-rich but visually calm
- Apple/Vercel/Linear-level polish
- Avoid excessive gradients
- Avoid neon colors
- Avoid generic "AI futuristic" visuals
- Avoid overly technical-looking dashboards
- Avoid clutter

The final interface should feel like a sophisticated enterprise AI product rather than a student project.

==================================================
GLOBAL VISUAL SYSTEM
==================================================

Canvas:
Desktop-first responsive SaaS dashboard.

Primary background:
Very light warm gray / off-white.

Main content:
Large white or slightly translucent surfaces.

Sidebar:
Dark charcoal/graphite panel with subtle gradient and soft rounded outer edges, inspired by the reference.

Accent:
Warm orange / burnt orange.

Typography:
Use Inter, Geist, or a similar modern sans-serif.

Headings:
Large, bold, clean, slightly tight letter spacing.

Body:
Neutral gray, highly readable.

Cards:
Large 20–28px border radius.
Very subtle shadows.
1px low-contrast borders.

Buttons:
Rounded pill or 12–16px radius.
Primary CTA uses warm orange.
Secondary actions use white/gray.

Icons:
Minimal monochrome line icons.
Use Lucide-style icons.

==================================================
APPLICATION STRUCTURE
==================================================

Create a complete multi-page SaaS application.

Main navigation:

1. Dashboard
2. Knowledge Base
3. Ask Saarthi
4. Agents
5. Documents
6. Analytics
7. Settings

Bottom sidebar:
- User profile
- Organization/workspace
- Settings
- Logout

Sidebar should resemble the reference:
dark vertical panel,
rounded edges,
minimal circular icon containers,
active item highlighted with a subtle light/orange treatment.

==================================================
PAGE 1: DASHBOARD
==================================================

Create a dashboard inspired strongly by the reference image.

Top-left:

Large heading:

"Good morning, Narayan."

Subheading:

"Your knowledge workspace is ready."

Top-right:

Pill:
"● Saarthi AI"

Below this, create a large horizontal AI activity card.

Example:

"What's happening in your knowledge base?"

Show:
"12 documents indexed"
"428 chunks retrieved"
"96.4% grounded responses"

Use small circular/orange indicators.

==================================================
MAIN DASHBOARD CARDS
==================================================

Create a large "Knowledge Overview" card.

Show:

Documents
128

Knowledge Chunks
4,820

Active Sources
17

Retrieval Accuracy
94.8%

Use clean typography and subtle visual indicators.

Next create a "Recent Activity" section.

Example rows:

"Annual Report 2026.pdf"
Indexed 8 minutes ago

"Engineering Handbook.pdf"
Indexed 1 hour ago

"Product Documentation.pdf"
Updated yesterday

Use tiny orange status indicators.

==================================================
AI INSIGHTS CARD
==================================================

Create a large premium card:

"AI Knowledge Insights"

Text:

"Saarthi analyzed your recent knowledge activity."

Show three insight cards:

Most searched topic
"Engineering Policies"

Most retrieved source
"Employee Handbook"

Knowledge gap
"Cloud deployment guidelines"

Use subtle charts and orange micro-accents.

==================================================
BOTTOM SECTION
==================================================

Create a clean analytics area:

Retrieval Activity
7 days

Show a minimalist bar/line visualization.

Metrics:

Queries
1,248

Avg. Response Time
1.8s

Grounded Answers
96.4%

Failed Retrievals
3.1%

Keep the charts extremely minimal and elegant.

==================================================
PAGE 2: ASK SAARTHI
==================================================

This is the PRIMARY EXPERIENCE.

Create a large conversational AI workspace.

Header:

"Ask Saarthi"

Subheading:

"Search your organization's knowledge with grounded AI."

Top-right pill:

"● 3 agents online"

Main chat area should be spacious.

Example conversation:

USER:

"What is our remote work policy?"

SAARTHI:

"According to the Employee Handbook, employees can work remotely up to three days per week, subject to team approval."

Below the answer show:

Sources
Employee Handbook.pdf · Page 42
HR Policy 2026.pdf · Page 8

Add a small "View sources" expandable control.

Below the answer:

Agent trace:

Router Agent → Retrieval Agent → Verification Agent

This should be subtle and elegant, not a developer console.

Bottom:

Large rounded chat input:

"Ask anything about your knowledge base..."

Attachment icon
Search icon
Send button

==================================================
PAGE 3: KNOWLEDGE BASE
==================================================

Heading:

"Knowledge Base"

Subheading:

"Everything Saarthi knows about your organization."

Top-right:

"+ Add documents"

Create large statistics:

128 Documents
4,820 Chunks
17 Sources
94.8% Retrieval Quality

Document grid/list.

Each document card should contain:

PDF icon
Document name
Document type
Number of pages
Number of chunks
Last indexed
Status

Example:

Employee Handbook 2026
PDF · 84 pages
342 chunks
Indexed 12 minutes ago
● Ready

Add search and filter controls.

==================================================
PAGE 4: DOCUMENT UPLOAD
==================================================

Create a premium upload experience.

Large centered drop zone:

"Drop your documents here"

"PDF, DOCX, TXT, CSV"

Button:

"Browse files"

Below:

"Documents are automatically parsed, chunked, embedded and indexed."

Show an upload processing state:

Employee_Handbook.pdf

Uploading
████████████░░░░
82%

Then:

✓ Parsed
✓ Chunked
✓ Embedded
✓ Indexed

This page should visually communicate the RAG ingestion pipeline without becoming technical-looking.

==================================================
PAGE 5: AGENTS
==================================================

Heading:

"Agent Workspace"

Subheading:

"See how Saarthi reasons through your questions."

Create three large agent cards.

1. ROUTER AGENT

Icon:
Compass

Description:
"Determines the best workflow for each user request."

Status:
● Active

2. RETRIEVAL AGENT

Icon:
Search

Description:
"Finds the most relevant knowledge from your indexed sources."

Status:
● Active

3. VERIFICATION AGENT

Icon:
Shield Check

Description:
"Validates retrieved evidence before generating the final answer."

Status:
● Active

Below them create a visual flow:

User Query
↓
Router Agent
↓
Retrieval Agent
↓
Verification Agent
↓
Saarthi Response

Use elegant curved connectors and small orange activity indicators.

==================================================
PAGE 6: ANALYTICS
==================================================

Heading:

"Knowledge Analytics"

Subheading:

"Understand how your organization interacts with its knowledge."

Top metrics:

Total Queries
1,248

Successful Retrievals
1,207

Grounded Responses
96.4%

Average Latency
1.8s

Create minimalist charts:

Query Volume
Retrieval Success
Agent Usage
Response Latency

Add a "Most queried topics" card.

==================================================
PAGE 7: SETTINGS
==================================================

Clean settings page.

Sections:

Workspace
- Workspace name
- Organization
- Members

AI Configuration
- Model
- Temperature
- Retrieval Top-K
- Chunk size
- Chunk overlap

Security
- Authentication
- API access
- Role permissions

Appearance
- Light
- Dark
- System

Keep everything visually minimal.

==================================================
MICROINTERACTIONS
==================================================

Add subtle professional interactions:

- Cards slightly lift on hover
- Buttons have soft hover states
- Sidebar active item transitions smoothly
- Orange status indicators gently pulse
- Upload progress animates
- Chat responses stream naturally
- Source cards expand smoothly
- Agent pipeline nodes illuminate sequentially during retrieval
- Loading states use elegant skeletons
- No excessive animations

==================================================
RESPONSIVE DESIGN
==================================================

Desktop:
Primary target.

Tablet:
Collapse sidebar.

Mobile:
Bottom navigation or compact hamburger navigation.

Cards should stack intelligently.

==================================================
DESIGN QUALITY BAR
==================================================

The design should look like a real funded AI SaaS startup.

Think:

Linear
Notion
Vercel
Raycast
Perplexity
Modern enterprise SaaS

but with the exact visual direction of the provided reference:

- soft gray
- white
- charcoal
- warm orange
- oversized typography
- rounded cards
- subtle glass
- generous whitespace

Do NOT make it look like:
- ChatGPT clone
- Generic admin dashboard
- Cyberpunk AI interface
- Neon AI dashboard
- Overly colorful startup UI
- Student portfolio project

==================================================
BRANDING
==================================================

Product name:

SAARTHI

Logo:
Minimal abstract symbol representing a guide/path/navigation system.

Possible visual concept:
A simple continuous path or two intersecting lines forming a subtle "S" shape.

Wordmark:
SAARTHI

Tagline:

"Navigate your knowledge."

Use the orange accent sparingly.

==================================================
FIGMA REQUIREMENTS
==================================================

Create reusable components and variants for:

- Sidebar
- Navigation item
- Metric card
- Document card
- Agent card
- Status badge
- Button
- Search bar
- Chat message
- Source citation
- Upload component
- Progress bar
- Chart card
- Modal
- Dropdown
- Input
- Avatar

Use Auto Layout throughout.

Create a consistent spacing system.

Use an 8px spacing grid.

Use reusable color/text/effect styles.

Ensure components are structured so the design can later be implemented directly in React + Tailwind CSS.

Prioritize pixel-level consistency, hierarchy, accessibility, readability and realistic product content.

The final result should look like a polished production SaaS product that could genuinely be shown in a Cognizant Ace Frontier Engineer interview.