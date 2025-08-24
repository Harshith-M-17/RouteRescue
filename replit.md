# Ambulance Route Finder

## Overview

This is a full-stack web application designed to help ambulance operators find optimal routes to nearby hospitals. The system integrates with Google Maps APIs to provide real-time location services, hospital discovery, and route optimization with traffic-aware navigation. Built with React frontend and Express backend, it features an interactive map interface with hospital listings and detailed route information including estimated arrival times and traffic conditions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Map Integration**: Google Maps JavaScript API with custom utility functions for polyline decoding

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Structure**: RESTful endpoints for hospital search and route calculation
- **Data Validation**: Zod schemas for request/response validation
- **Caching**: In-memory storage with time-based expiration for hospital search results
- **Error Handling**: Centralized error middleware with structured error responses

### Core Components
- **MapContainer**: Interactive Google Maps component with marker management and route visualization
- **HospitalList**: Hospital discovery and selection interface with loading states
- **RouteInfo**: Detailed route information display with traffic conditions
- **RouteInputForm**: Location input and traffic model selection controls

### Data Storage
- **Cache Strategy**: Memory-based caching for temporary hospital search results (5-minute TTL)
- **Database Ready**: Drizzle ORM configured with PostgreSQL schema support for future persistent storage needs
- **Session Management**: PostgreSQL session store configuration available

### API Integration
- **Google Maps Services**: Places API for hospital discovery and Directions API for route calculation
- **Traffic Data**: Real-time traffic information with multiple traffic models (best_guess, pessimistic, optimistic)
- **Geolocation**: Browser-based location services with fallback options

### Development Environment
- **Build System**: Vite with React plugin and TypeScript support
- **Development Server**: Express server with Vite middleware for hot module replacement
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Styling**: Tailwind CSS with custom design system and CSS variables

## External Dependencies

### Google Services
- **Google Maps JavaScript API**: Interactive map rendering and user interface
- **Google Places API**: Hospital location discovery and place details
- **Google Directions API**: Route calculation with traffic-aware timing

### Database & Storage
- **Neon Database**: PostgreSQL database service (configured via DATABASE_URL)
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **Connect PG Simple**: PostgreSQL session store for Express sessions

### UI & Styling
- **Radix UI**: Accessible component primitives for form controls and overlays
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Replit Integration**: Runtime error modal and cartographer plugins for development
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer plugins