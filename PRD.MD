Product Requirements Document (PRD · Final Version)
Project Name

Gesture Page – Interactive Gesture Display Web System

1. Background & Objectives
1.1 Background

Users want to quickly generate a shareable personalized web page to display:

Gesture-triggered text content

Video background effects

Image albums (VIP feature)

Meanwhile, the page should:

Not require viewers to register

Support private access

Allow access to be revoked at any time

Control how the page is shared

1.2 Project Objectives

Build a system based on Node.js + Express + Redis + MariaDB, deployed via Docker, to achieve:

User login and page configuration

Generation of independent static HTML pages

Access control using tokens

VIP paid feature expansion

Secure page sharing with third parties

2. Technical Architecture
2.1 Technology Stack
Module	Technology
Frontend	HTML / CSS / JavaScript
Backend	Node.js + Express
Database	MariaDB
Cache	Redis
Web Server	Nginx
Process Manager	PM2
Deployment	Docker / Docker Compose
2.2 Access Architecture
Browser
  ↓
Nginx
  ↓
Node.js (Token Validation)
  ↓
Static HTML File


⚠️ Static HTML files must not be directly accessible and must always pass through Node.js validation.

3. User System
3.1 User Roles
Role	Description
Regular User	Basic page configuration, shareable page generation
VIP User	Image upload, advanced token control
3.2 Registration & Login
Login Method

Username + password

Password stored using hashing (bcrypt)

Session Management

Sessions / tokens stored in Redis

Automatic expiration for inactive sessions

4. Page Content Configuration
4.1 Left-Hand Gesture Text Configuration

Users can configure 5 text blocks, each corresponding to one left-hand gesture.

Gesture	Field	Description
Gesture 1	text_1	≤ 24 characters
Gesture 2	text_2	≤ 24 characters
Gesture 3	text_3	≤ 24 characters
Gesture 4	text_4	≤ 24 characters
Gesture 5	text_5	≤ 24 characters
Default Examples

Hello

Zhao Bihan’s Album

Zhao Bicheng’s Album

Make an album, love you!

I LOVE YOU

4.2 Video Background Opacity

Range: 1 – 100

Default: 80

Frontend rendering logic:

opacity = value / 100

5. VIP Features
5.1 VIP Purchase

VIP upgrade entry available in UI

Third-party payment integration (API reserved)

User status updated after successful payment

5.2 VIP Privileges
Feature	Regular User	VIP
Text configuration	✅	✅
Background opacity	✅	✅
Image upload	❌	✅
Max images	-	≤ 15
Max image size	-	≤ 15MB
Token control	Basic	Advanced
6. Image Upload (VIP Only)
6.1 Upload Rules

Formats: jpg / png / webp

Max size per image: 15MB

Max images: 15

Storage path:

/uploads/{user_id}/

7. Static HTML Page Generation
7.1 Generation Logic

Triggered after user submits configuration

Backend generates an independent static HTML page from template

Page includes:

Five gesture text blocks

Video background opacity

Image album (VIP users)

7.2 Page Storage Path
/static-pages/{page_id}/index.html

8. Access Token Control (Core Feature)
8.1 Design Principles

No passwords embedded in HTML

Access controlled dynamically by backend

Sharing equals authorization

Access can be revoked at any time

8.2 Access URL Format
https://domain.com/p/{page_id}?token={access_token}

8.3 Token Rules
Item	Description
Token length	32–64 random characters
Bound to	page_id
Revocable	Yes
Expirable	Yes
Visit limit	Yes
8.4 Access Validation Flow

Receive page request

Validate page_id existence

Validate token match

Check expiration

Check visit count

Success → return static HTML

8.5 Token Permission Differences
Regular Users

Fixed token

Never expires

Cannot modify

VIP Users

Configurable expiration

Configurable visit limits

Token reset support

Multiple tokens per page

9. Database Design (Core Tables)
9.1 users
Field	Type
id	int
username	varchar
password	varchar
is_vip	boolean
created_at	datetime
9.2 page_configs
Field	Type
page_id	varchar
user_id	int
text_1 ~ text_5	varchar(24)
opacity	int
created_at	datetime
9.3 page_access
Field	Type
page_id	varchar
access_token	varchar
expires_at	datetime
max_visits	int
visit_count	int
created_at	datetime
10. Redis Usage

Session storage

Token validation cache

Rate limiting / abuse prevention

11. Deployment Plan
11.1 Docker Services
Service	Container
Nginx	nginx
Node API	node-app
MariaDB	mariadb
Redis	redis
11.2 Deployment Goals

One-command startup

Persistent data volumes

Horizontal scalability support

12. Security Requirements

High-entropy token generation

SQL injection protection

XSS protection

Immediate token invalidation

Static files blocked from direct access

13. Deliverables

Backend source code

Frontend templates

Docker Compose configuration

Database initialization scripts

Deployment documentation

14. Future Extensions

Page access analytics

Template marketplace

Token access logs

QR code sharing

AI-generated text & albums