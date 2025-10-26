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
- [ ] Add industry-specific question templates (SaaS, E-commerce, Healthcare, etc.)
- [ ] Create admin dashboard UI (`/admin/dashboard`)
- [ ] Build "Create Interview" form with all customization options
- [ ] Implement interview type selection (B2B/B2C)
- [ ] Implement industry dropdown with question loading
- [ ] Add custom questions (add/edit/reorder functionality)
- [ ] Add toggle: Allow video disable
- [ ] Add toggle: Require name confirmation
- [ ] Generate unique interview links (nanoid)
- [ ] Implement "Copy Link" functionality
- [ ] Create interview list view with filters

## Milestone 3: Interview Landing & Pre-Interview Flow
- [ ] Create interview landing page (`/interview/[linkId]`)
- [ ] Fetch interview data by linkId
- [ ] Build welcome screen with personalized greeting
- [ ] Implement name confirmation step (conditional)
- [ ] Request camera/microphone permissions
- [ ] Build video preview screen with framing guides
- [ ] Add audio level meter
- [ ] Implement device switching (camera/microphone)
- [ ] Add "Disable Video" toggle (conditional)
- [ ] Create "Start Interview" button with 3-2-1 countdown
- [ ] Handle error states (not found, expired, completed)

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

