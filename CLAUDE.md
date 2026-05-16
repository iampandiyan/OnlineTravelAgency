# OTA Platform (Agoda/MakeMyTrip Clone) - Project Specification

## 1. Project Overview
This is a Multi-Vendor Online Travel Agency (OTA) marketplace. Hotel Partners can list their properties and manage inventory. Guests can search globally, filter results, and book rooms. 

**Development Phase:** Demo Phase. The application will be fully functional but will use simulated services for payments and SMS. We will update the code to integrate real production APIs (like Razorpay and Twilio/Msg91) once we get approval from the client.

## 2. Tech Stack
*   **Backend:** Node.js (NestJS or Express) with TypeScript.
*   **Database:** PostgreSQL and Redis.
*   **Frontend:** Next.js 16 (App Router).
*   **Styling & UI:** Tailwind CSS v4, Shadcn UI v4 (@base-ui/react).

## 3. Strict UI/UX Design Principles (Enterprise Grade)
The frontend MUST look like a professional, 15-year-old enterprise OTA (Agoda/MakeMyTrip). Do NOT generate generic "AI-style" UIs. Adhere to these strict rules:

1. **Information Density:** OTAs are data-rich. Do not use massive paddings or excessive whitespace. Use compact tables, tight grids, and dense information hierarchies.
2. **Professional Aesthetics:** 
   - **No gradients**, no excessive box-shadows, no rounded-full pills unless it's a badge. Use subtle borders (`border-border`), crisp edges (`rounded-md`), and solid background colors (`bg-white` on `bg-muted/30`).
   - Use Shadcn CSS variables exclusively (e.g., `text-muted-foreground`, `bg-primary`). Never hardcode colors like `text-gray-500`.
3. **The Agoda Layout:**
   - **Homepage:** Massive hero image with a central, sticky Search Bar (Location, Dates, Guests).
   - **Search Results Page:** 3-column layout. Left sidebar for Filters (Price, Stars, Amenities). Middle column for stacked Hotel Cards. Right column for Ads/Map.
   - **Hotel Detail Page:** Masonry image gallery at the top. Sticky navigation menu (Overview, Rooms, Reviews). A dense "Room Matrix" table showing Room Types, Prices, and a "Select" dropdown.
4. **Navigation:** Use a persistent left-sidebar for Admin/Partner dashboards, and a top-navbar for the Guest-facing site.

## 4. Core Architecture & Data Models
*   **Users:** Roles = `SUPER_ADMIN`, `HOTEL_PARTNER`, `GUEST`. Primary auth is Phone Number.
*   **Hotels:** Belongs to a `HOTEL_PARTNER`. Contains City, Lat/Lng, Star Rating, Policies.
*   **RoomTypes:** Belongs to a `Hotel`. Defines capacity, base price, amenities, and images.
*   **Inventory (Crucial):** Maps `RoomType` to dates. Tracks exactly how many rooms of this type are available to sell on a specific day.
*   **Bookings:** Guest booking a `RoomType` for a date range. Deducts from `Inventory`.

## 5. Mock Services for Demo Phase
**Mock OTP Authentication:**
1. When the user enters their phone number and clicks "Send OTP", generate a static hardcoded OTP (`123456`), save to Redis, and log it to the console. DO NOT integrate a real SMS provider.
2. The user types `123456` into the UI, the backend verifies it, and issues the JWT.

**Mock Payment Gateway (BYOG Simulation):**
1. Instead of loading the Razorpay script, the frontend displays a Shadcn Dialog showing the total price.
2. The Dialog has "Simulate Success" and "Simulate Failure" buttons, which call the backend verification endpoints.

## 6. Coding Instructions for Claude
1. Build iteratively in vertical slices.
2. Ensure strict multi-tenant security: A Hotel Partner MUST NOT view/edit another partner's data.
3. Use Next.js Server Components (RSC) for SEO and fast loading of Hotel listing pages.
4. Store all file uploads (images) locally using Multer and Docker Volumes.