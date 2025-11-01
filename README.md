# StreamLive - Multi-Platform Live Streaming Application

StreamLive is a comprehensive multi-platform live streaming application that allows users to stream simultaneously to YouTube, Facebook, Instagram, and TikTok from a single interface.

## Features

### Core Functionality
- **Multi-Platform Streaming**: Stream to up to 4 platforms simultaneously
- **Free Trial**: 3 free streams to up to 2 platforms for new users
- **Subscription Model**: ₦10,000/month via Paystack for unlimited streaming
- **WebRTC Video Capture**: Browser-based camera and microphone capture
- **Network Quality Monitoring**: Real-time adaptive bitrate adjustment
- **Unified Comment Feed**: View and respond to comments from all platforms in one place

### Technical Features
- **Authentication**: Email/password authentication with session management
- **Secure Database**: Supabase PostgreSQL with Row Level Security (RLS)
- **Payment Integration**: Paystack payment gateway integration
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- **Real-time Updates**: Live stream status and quality monitoring

## Tech Stack

- **Frontend**: Next.js 13, React, TypeScript
- **UI Components**: shadcn/ui, Radix UI, Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Custom session-based auth with bcryptjs
- **Payment**: Paystack
- **Streaming**: WebRTC (browser capture)
- **Icons**: Lucide React

## Database Schema

### Tables
- **users**: User accounts with trial tracking
- **connected_accounts**: OAuth tokens for social platforms
- **streams**: Stream sessions and history
- **subscriptions**: Payment and subscription records
- **sessions**: User authentication sessions

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account
- Paystack account (for payments)

### Environment Variables

Create a `.env` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
PAYSTACK_SECRET_KEY=your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=your_paystack_public_key
```

### Installation

```bash
npm install
npm run dev
```

The application will be available at `http://localhost:3000`

### Build

```bash
npm run build
npm start
```

## Application Flow

### 1. User Registration/Login
- Users can sign up with email/password
- Authentication uses secure session cookies
- Sessions stored in database with expiration

### 2. Platform Connection
- Connect social media accounts (YouTube, Facebook, Instagram, TikTok)
- OAuth tokens stored securely in database
- Platform eligibility checks (e.g., TikTok follower requirements)

### 3. Going Live
- Select connected platforms
- Enter stream title and description
- Preview camera/microphone
- System checks trial status:
  - First 3 streams: Free (up to 2 platforms)
  - After 3 streams: Requires subscription
- Network quality monitoring with adaptive bitrate

### 4. Subscription
- Paystack checkout for ₦10,000/month
- Webhook verification for payment confirmation
- Automatic subscription activation

## Key Components

### Authentication (`lib/auth.ts`)
- Password hashing with bcryptjs
- Session token generation
- User authentication helpers

### Network Quality Monitor (`lib/webrtc-quality.ts`)
- Real-time WebRTC statistics monitoring
- Adaptive bitrate/resolution adjustment
- Quality indicators (Excellent, Good, Fair, Poor, Critical)

### API Routes
- `/api/auth/*`: Authentication endpoints
- `/api/streams/*`: Stream management
- `/api/accounts/*`: Platform connections
- `/api/paystack/*`: Payment processing

## Security Features

- Row Level Security (RLS) on all database tables
- HTTP-only session cookies
- Password hashing with bcryptjs
- CSRF protection via cookie-based sessions
- Paystack webhook signature verification

## Business Rules

1. **Free Trial**: Each user gets 3 free streams to up to 2 platforms
2. **Subscription Required**: After 3 streams, users must subscribe
3. **Platform Limits**: Free trial limited to 2 simultaneous platforms
4. **Platform Eligibility**: Some platforms have requirements (e.g., TikTok needs 1000+ followers)
5. **Payment**: ₦10,000/month via Paystack

## Future Enhancements

### Streaming Infrastructure
- Separate signaling/relay server with Node.js + Socket.io
- FFmpeg integration for RTMP conversion
- SFU (Selective Forwarding Unit) for better performance
- Support for OBS and other streaming software

### Platform Integration
- Full OAuth implementation for all platforms
- Live comment fetching from platform APIs
- Automated stream key rotation
- Stream analytics and viewer statistics

### Features
- Recording and VOD storage
- Stream scheduling
- Custom RTMP endpoints
- Stream overlays and graphics
- Team collaboration features

## Production Deployment

### Requirements
1. Set up Supabase production database
2. Configure Paystack live keys
3. Set up OAuth apps for each platform
4. Deploy signaling server separately
5. Configure HTTPS/SSL certificates
6. Set up CDN for static assets

### Recommended Services
- **Frontend**: Vercel, Netlify
- **Signaling Server**: AWS EC2, DigitalOcean
- **Database**: Supabase (managed)
- **Media Server**: Ant Media Server, Wowza

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
