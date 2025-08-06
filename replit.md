# Overview

This is a newsroom AI analysis platform built with React and Express. The application provides real-time content analysis capabilities for journalists, including sentiment analysis, fact-checking, bias detection, and multi-language processing. It features a modern dashboard interface with live monitoring, file upload capabilities, and WebSocket-based real-time updates for analysis jobs.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Custom component library based on shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with dark theme support and CSS custom properties
- **Real-time Updates**: WebSocket client for live job status updates

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Real-time Communication**: WebSocket server for broadcasting analysis job updates
- **File Handling**: Multer for multipart form data and file uploads
- **API Design**: RESTful endpoints with structured error handling

## Database Schema
- **ORM**: Drizzle ORM with PostgreSQL dialect configuration
- **Tables**: 
  - Users (authentication and roles)
  - Analysis Jobs (processing status and metadata)
  - Analysis Results (individual task outcomes)
  - System Stats (dashboard metrics)
- **Migration System**: Drizzle Kit for schema management

## Authentication & Authorization
- **User Roles**: Role-based system (journalist, admin)
- **Session Management**: Configured for PostgreSQL session store
- **Default User**: Built-in demo user for development

## Processing Pipeline
- **Analysis Service**: Orchestrates multiple AI analysis tasks per job
- **Task Types**: Sentiment analysis, bias detection, fact-checking, language detection
- **Progress Tracking**: Real-time job progress with WebSocket broadcasting
- **Error Handling**: Graceful failure handling for individual analysis tasks

# External Dependencies

## AI Services
- **HuggingFace API**: Primary AI model provider for NLP tasks
- **Models Used**: 
  - Sentiment analysis: cardiffnlp/twitter-roberta-base-sentiment-latest
  - Various other models for bias detection, classification, etc.
- **API Configuration**: Requires HUGGINGFACE_API_KEY environment variable

## Database
- **PostgreSQL**: Production database (configured via DATABASE_URL)
- **Neon Database**: Serverless PostgreSQL driver for cloud deployment
- **Session Store**: PostgreSQL-based session management

## Development Tools
- **Vite**: Development server and build tool with HMR
- **Replit Integration**: Custom plugins for Replit environment
- **Error Overlay**: Runtime error modal for development

## UI Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Lucide React**: Icon library
- **Date-fns**: Date manipulation utilities
- **Class Variance Authority**: Utility for component variant management