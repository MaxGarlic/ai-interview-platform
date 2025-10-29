# AI Interview Platform - Project TODO (Version 3)

## Milestone 1: Foundation & Video Proof-of-Concept
- [x] Install Daily.co dependencies (@daily-co/daily-react, @daily-co/daily-js)
- [ ] Configure Daily.co API key in environment (requires user input)
- [x] Create test page `/test-video` with camera/mic permissions
- [x] Implement Daily.co room creation
- [x] Implement start/stop recording functionality
- [ ] Test 5-minute video recording with playback (requires API key)
- [ ] Verify 1080p video quality (requires API key)
- [ ] Verify recording URL accessibility (requires API key)

## Milestone 2: Database & Interview Creation
- [x] Create database schema (interviews, recordings, interview_responses, interview_access_logs)
- [x] Add industry-specific question templates (SaaS, E-commerce, Healthcare, etc.)
- [x] Create admin dashboard UI (`/admin/dashboard`)
- [x] Build "Create Interview" form with all customization options
- [x] Implement interview type selection (B2B/B2C)
- [x] Implement industry dropdown with question loading
- [x] Add custom questions (add/edit/reorder functionality)
- [x] Add toggle: Allow video disable
- [x] Add toggle: Require name confirmation
- [x] Generate unique interview links (nanoid)
- [x] Implement "Copy Link" functionality
- [x] Create interview list view with filters

## Milestone 3: Interview Landing & Pre-Interview Flow
- [x] Create interview landing page (`/interview/[linkId]`)
- [x] Fetch interview data by linkId
- [x] Build welcome screen with personalized greeting
- [x] Implement name confirmation step (conditional)
- [x] Request camera/microphone permissions
- [x] Build video preview screen with framing guides
- [ ] Add audio level meter (basic implementation)
- [x] Implement device switching (camera/microphone)
- [x] Add "Disable Video" toggle (conditional)
- [x] Create "Start Interview" button with 3-2-1 countdown
- [x] Handle error states (not found, expired, completed)

## Future Milestones (Post-POC)
- [ ] Milestone 4: Daily.co Recording Integration
- [ ] Milestone 5: ElevenLabs AI Voice Integration
- [ ] Milestone 6: Local Recording Backup
- [ ] Milestone 7: Admin Recording Viewer
- [ ] Milestone 8: Polish & Error Handling
- [ ] Milestone 9: Testing & Launch

## Technical Setup
- [x] Initialize Next.js project with Manus template
- [x] Configure database (MySQL/TiDB with Drizzle ORM)
- [x] Setup authentication (email/password)
- [ ] Configure S3 storage for video uploads
- [ ] Setup environment variables for API keys

## GitHub Integration
- [ ] Push completed POC to GitHub
- [ ] Document setup instructions in README



## Documentation
- [x] Create progress.md with comprehensive project status
- [ ] Create README.md with setup instructions
- [ ] Document API endpoints
- [ ] Add deployment guide



## Bugs to Fix
- [x] Fix Daily.co room permissions - "You are not allowed to join this meeting" error
- [x] Update room creation to allow public access for testing


- [x] Fix Daily.co start recording API endpoint - "api endpoint does not exist" error
- [x] Update recording start/stop API calls to match Daily.co v1 API


- [x] Fix test page to join Daily.co room before starting recording
- [x] Update recording flow: create room → join room → start recording


- [x] Rebuild stop recording button from scratch with proper event handling


- [ ] Fix recordingId not being captured from start recording API response


- [x] Fix Daily.co recording ID by listening to 'recording-started' client event
- [x] Add event listener for recording-started event to capture recordingId from Daily.co



## Recording Verification
- [ ] Test if stopped recording is accessible via Daily.co API
- [ ] Verify recording download link works
- [ ] Check video quality (1080p)
- [ ] Test playback in browser
- [ ] Test playback in VLC




## New Feature Requests - Business User Dashboard

### Interview Types
- [x] Add interview type field to database (initial, deep-dive)
- [x] Add audio-only interview support
- [x] Update interview creation form with interview type selection
- [x] Add audio-only recording format option to creation form
- [x] Update interview schema to support audio-only flag

### Business User Dashboard (New)
- [x] Create business user role (separate from admin)
- [x] Create business user dashboard page (`/business/dashboard`)
- [x] Display user name in dashboard
- [x] Show interview statistics:
  - [x] Total Interviews
  - [x] Interviews Requested
  - [x] Interviews In Progress
  - [x] Interviews Completed
- [x] Interview list with grouping:
  - [x] Group by type (initial, deep-dive)
  - [x] Show audio-only indicator
  - [x] Show status badges
- [x] All interviews list view
- [ ] Interview detail view for business users
- [ ] Add filtering capabilities
- [ ] Different permissions: Admin (creates interviews) vs Business User (views results)

### Database Schema Updates
- [x] Add `interviewType` field (initial, deep-dive)
- [x] Add `audioOnly` boolean field
- [x] Add `business` role to users table
- [ ] Update interview status tracking




## Super Admin Business Management (NEW REQUEST)

### Database Schema
- [x] Create `businesses` table (id, name, ownerEmail, category, status, createdAt)
- [x] Add business categories enum (saas, ecommerce, healthcare, finance, etc.)
- [x] Link users to businesses (add businessId to users table)
- [x] Add super_admin role to users

### Super Admin Dashboard
- [x] Create super admin dashboard page (`/super-admin/dashboard`)
- [x] List all businesses with key info (name, owner email, category, status)
- [x] Sort businesses alphabetically by name
- [x] Sort businesses by category
- [x] Filter businesses by category
- [x] Search businesses by name or email

### Business Creation
- [x] Create "Add Business" form
- [x] Fields: business name, owner email, business category
- [x] Validate email format
- [ ] Send invitation email to business owner (TODO: email integration)
- [x] Create business record in database

### Business Management
- [ ] View individual business details
- [ ] Access business dashboard from super admin
- [ ] Edit business information
- [ ] Deactivate/activate businesses
- [ ] View business statistics (total interviews, etc.)

### Email Integration
- [ ] Set up email sending for business invitations
- [ ] Create invitation email template
- [ ] Include login link in invitation
- [ ] Track invitation status (sent, accepted, pending)

### Access Control
- [ ] Restrict super admin dashboard to super admin role only
- [ ] Business owners can only access their own business dashboard
- [ ] Update authentication to check business ownership




## Enhanced Interview Creation (NEW REQUEST)

### Database Schema Updates
- [x] Add `intervieweePhone` field (cell phone number)
- [x] Add `intervieweeDescription` field (context about interviewee)
- [x] Add `internalContact` field (point of contact name)
- [x] Add `internalContactEmail` field (point of contact email)
- [x] Enhance `goals` field structure (already exists, verified)
- [x] Enhance `customQuestions` field structure (already exists, verified)

### Interview Creation Form Enhancements
- [x] Add cell phone input field with validation
- [x] Add description textarea for interviewee context
- [x] Add internal point of contact section (name + email)
- [x] Goals input UI (array-based, functional)
- [x] Questions input UI (array-based with drag-and-drop, functional)
- [x] Add form validation for all new fields
- [x] Update form layout with organized sections

### Interview Display
- [ ] Show all new fields in interview list
- [ ] Display new fields in interview detail view
- [ ] Update business dashboard to show new information



## Bugs to Fix
- [x] Video feed not showing up on interview landing page
- [x] Debug camera/microphone permissions flow - improved error handling
- [x] Check Daily.co integration on interview page - added device detection




## Quick Interview Creation (NEW REQUEST)
- [x] Add "Quick Create" button to admin dashboard
- [x] Create quick interview form with only interviewee name required
- [x] Generate interview link immediately with minimal data
- [ ] Add "incomplete" status flag to track interviews needing more info (optional)
- [ ] Add "Edit Interview" functionality to add details later (TODO)
- [ ] Show incomplete badge on interview list (optional)
- [x] Quick create tRPC procedure implemented



## Bugs to Fix
- [ ] Interview countdown completes but shows "Interview not set up" error
- [ ] Check InterviewLanding.tsx validation logic for quick-created interviews
- [ ] Ensure quick-created interviews can proceed to interview without all fields




## Interview Recording Implementation (NEW REQUEST)
- [x] Create Daily.co room when countdown finishes
- [x] Join interviewee to Daily.co room
- [x] Start recording automatically when interview begins
- [x] Show recording interface with video feed (Daily.co iframe)
- [ ] Add recording controls (pause, stop) - using Daily.co built-in controls
- [x] Save recording ID to state (captured via event)
- [x] Update interview status to in_progress
- [ ] End interview and stop recording (TODO: add end button)
- [ ] Update interview status to completed
- [ ] Store recording URL in database



## Interview Completion Flow (NEW BUG FIX)
- [x] Listen for "left-meeting" event from Daily.co
- [x] Stop recording when user leaves
- [x] Update interview status to "completed" automatically
- [ ] Save recording URL and metadata to database (TODO: add recording table)
- [x] Clean up Daily.co call object after interview ends




## Admin Dashboard Button Testing (NEW)
- [x] Test all buttons on admin dashboard page
- [x] Replace "View Details" with "Copy Link" and "Open" buttons
- [x] Verify interview link generation works correctly
- [x] Fix interview landing page to load quick-created interviews
- [x] Ensure database queries properly fetch interviews by uniqueLink
- [x] Add toast notification when copying interview link




## Interview Completion UX Improvements (NEW)
- [x] Create dedicated "Interview Completed" page instead of showing error
- [x] Show thank you message with better styling
- [x] Distinguish between "completed" and "not found" states
- [x] Show completion date
- [x] Use green theme for success state instead of red error theme




## Recording Playback and Download (NEW REQUEST)
- [x] Fetch recording URL from Daily.co after interview completes
- [x] Store recording URL in database (recordings table)
- [x] Add video player to interview completion page
- [x] Add download button for completed recordings
- [x] Handle recording processing delay (Daily.co takes time to process)
- [x] Show loading state while recording is being processed
- [x] Add auto-refresh to check recording status every 5 seconds
- [x] Save recording ID when interview completes
- [x] Create tRPC endpoints for recording management




## BUG: Recording Buttons Disappeared (NEW)
- [x] Investigate why interview recording button disappeared
- [x] Investigate why end interview recording button disappeared
- [x] Added custom "End Interview" button overlay on Daily.co iframe
- [x] Added recording indicator showing when recording is active
- [x] Enabled Daily.co UI controls (showLeaveButton, showFullscreenButton, etc.)
- [x] Fixed z-index to ensure custom controls appear above iframe




## BUG: Latest Completed Interviews Not Showing in Dashboard (NEW)
- [x] Check admin dashboard query sorting (should show newest first)
- [x] Fixed query to sort by createdAt DESC
- [x] Added desc import from drizzle-orm
- [x] Verified interviews now appear in reverse chronological order
- [x] Latest interviews now show at the top of the dashboard




## Enhanced Interview Management Dashboard (NEW REQUEST)
- [x] Add "View Recording" button to completed interviews in admin dashboard
- [x] Create interview detail modal showing:
  - [x] Video player for completed recordings
  - [x] Download recording button
  - [x] Recording date and timestamp
  - [x] Recording duration and file size
  - [x] Recording status (processing/ready/failed)
- [x] Add release/approval workflow:
  - [x] "Release" checkbox for admins to approve recordings
  - [x] Track release status in database (released, releasedAt, releasedBy)
  - [x] Show release checkbox in dashboard
- [x] Expand interview status options:
  - [x] "designed" - Interview created/designed
  - [x] "sent" - Invitation sent to interviewee
  - [x] "started" - Interviewee started the interview
  - [x] "following_up" - Admin following up with interviewee
  - [x] "short_interview" - Short/initial interview completed
  - [x] "request_long_interview" - Requesting deep-dive interview
  - [x] "long_interview" - Deep-dive interview completed
  - [x] "send_to_tacklebox" - Ready to send to Tacklebox
  - [x] "sent_to_tacklebox" - Sent to Tacklebox
- [x] Update database schema to support new statuses and release tracking
- [x] Add status dropdown selector in admin dashboard for each interview
- [x] Color-code different statuses for easy visual identification
- [ ] Add status change history/audit log (future enhancement)




## BUG: Recordings Not Being Captured (CRITICAL)
- [x] Fix recording start when interview begins
- [x] Ensure recording ID is captured from Daily.co API response
- [x] Use ref to store recording ID to avoid closure issues in event handlers
- [x] Save recording to database when interview completes
- [x] Add comprehensive logging for debugging
- [x] Fetch recording URL from Daily.co API after completion (auto-fetches every 5s)
- [ ] Test end-to-end recording flow with real interview
- [ ] Verify recordings appear in viewer modal




## CRITICAL: Recording Not Processing After 3 Hours
- [x] Check if recording is actually being started by Daily.co
- [x] Verify recording ID is being saved to database
- [x] Check Daily.co API for recording status - FOUND: No tracks captured
- [x] Review Daily.co configuration and API key
- [x] Add delay before starting recording to ensure participant media is ready
- [x] Add participant media check before starting recording
- [x] Update Daily.co recording configuration with layout preset
- [ ] Test new recording flow with real interview
- [ ] Verify recordings now have tracks and download URLs




## BUG: Recording Controls Disappeared After Media Check
- [x] Recording start/stop indicators still present in code
- [x] End Interview button still present in code
- [x] Added timeout to media check (max 5 seconds) to prevent infinite waiting
- [x] Recording controls render properly in interview step
- [x] Updated Daily.co join to explicitly enable audio and video sources
- [ ] Test that controls appear correctly with real microphone/camera




## BUG: Auto Recording Not Starting
- [ ] Recording not starting automatically when interview begins
- [ ] Check if startRecording mutation is being called
- [ ] Verify Daily.co API response
- [ ] Add error handling for recording start failures
- [ ] Show user feedback when recording starts/fails

## ElevenLabs Voice Agent Integration (NEW REQUEST)
- [x] Integrate ElevenLabs Conversational AI agent
- [x] Configure agent to join Daily.co room automatically
- [x] Create ElevenLabs API integration module
- [x] Add database fields for conversation tracking
- [x] Create Settings page for agent configuration
- [x] Add agent ID input in Settings
- [x] Store agent ID in localStorage
- [x] Start agent automatically when interview begins
- [x] Add tRPC endpoints for agent management
- [ ] Capture conversation transcript after interview ends
- [ ] Display transcript in admin dashboard
- [ ] Test agent interaction with real interviewee




## CRITICAL: Permanent Fix for Recording and Controls
- [x] Diagnose why auto recording is not starting - Added comprehensive logging
- [x] Diagnose why End Interview button is missing - Always visible now
- [x] Add comprehensive error logging for recording start - Every step logged
- [x] Add visual indicators when recording starts/fails - Top bar shows status
- [x] Ensure controls are always visible regardless of recording state - Fixed z-index
- [x] Make recording non-blocking - Interview continues even if recording fails
- [x] Add step-by-step logging for debugging - All 7 steps logged
- [x] Wrap each async operation in try-catch - Graceful error handling
- [x] Create always-visible top control bar - Black bar with status + End button
- [x] Show recording status (Recording/Not Recording) - Visual indicator
- [ ] Test with real interview to verify fixes work
- [ ] Add recording status indicator in admin dashboard
- [ ] Document the recording flow for future maintenance

