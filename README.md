# 🍽️ SmartPantry

## Overview

SmartPantry is an AI-powered restaurant inventory and operations management system designed to help restaurants manage ingredients, track sales, reduce wastage, and make smarter business decisions.

The idea for SmartPantry came from a real problem faced in our family restaurant business. Despite maintaining inventory records, we often noticed situations where ingredients would run out even though the number of dishes sold did not justify the stock consumption. Manual tracking was time-consuming, error-prone, and made it difficult to identify wastage or misuse.

To solve this challenge, we built SmartPantry — a platform that automatically connects sales with inventory, provides real-time stock visibility, and uses AI to assist restaurant managers in their daily operations.

---

## Problem Statement

Restaurant owners often struggle with:

* Manual inventory tracking
* Inventory mismatches and wastage
* Lack of visibility into ingredient consumption
* Difficulty forecasting future demand
* Time-consuming daily reporting
* Managing multiple branches from a single system

These challenges can lead to unnecessary costs, stock shortages, and operational inefficiencies.

---

## Solution

SmartPantry provides a centralized platform that automates inventory management and leverages AI to improve operational efficiency.

By linking dishes with their required ingredients, the system automatically deducts inventory whenever a sale is recorded. Managers receive real-time insights into stock levels, sales performance, and low-stock alerts without manual calculations.

---

## Key Features

### 🔐 Role-Based Authentication

* Separate login access for Admins and Staff
* Secure user authentication
* Controlled access based on user roles

### 📊 Dashboard

* Real-time inventory overview
* Daily sales summary
* Revenue tracking
* Low-stock alerts
* Quick operational insights

### 🍽️ Dish Management

* Add and manage restaurant dishes
* Configure dish pricing
* Maintain a structured menu database

### 🧂 Ingredient Management

* Track raw ingredients
* Update stock quantities
* Set low-stock thresholds

### 🔗 Recipe Mapping

One of the core features of SmartPantry.

Each dish is mapped to the ingredients required to prepare it.

Example:

Paneer Masala:

* Paneer → 200g
* Tomato → 100g
* Oil → 20ml

This mapping enables accurate inventory deduction and consumption tracking.

### 📦 Inventory Management

* Real-time stock monitoring
* Inventory updates when new stock arrives
* Low-stock notifications
* Historical stock visibility

### 💰 Sales Management

Staff can record dish sales manually or through voice commands.

When a sale is recorded:

1. The system checks recipe mappings
2. Calculates ingredient usage
3. Automatically deducts inventory
4. Updates dashboard metrics

This eliminates manual calculations and improves inventory accuracy.

---

## 🤖 AI-Powered Features

### AI Sales Forecasting

Analyzes historical sales trends to predict future demand and help restaurants plan purchases more efficiently.

### AI Meal Planning

Suggests dishes based on currently available ingredients, helping reduce food waste and optimize stock utilization.

### Voice-Based Reports

Managers can listen to daily summaries including:

* Total sales
* Revenue
* Inventory status
* Low-stock alerts

Powered by ElevenLabs Voice AI.

### Voice Command Sales Entry

Users can record sales using natural voice commands such as:

"Add 10 Paneer Masala"

The system automatically processes the request and updates sales records.

---

## 🏢 Multi-Branch Management

SmartPantry supports restaurants operating multiple branches.

Features include:

* Branch-specific inventory tracking
* Separate sales records
* Centralized monitoring for administrators
* Consolidated business insights

---

## How SmartPantry Works

### Step 1: Add Ingredients

Restaurant ingredients such as rice, paneer, oil, and vegetables are added to the inventory.

### Step 2: Create Dishes

Menu items are created along with pricing information.

### Step 3: Configure Recipe Mapping

Each dish is connected to the ingredients required to prepare it.

### Step 4: Update Inventory

Managers add stock whenever new ingredients are purchased.

### Step 5: Record Sales

Sales are entered manually or through voice commands.

### Step 6: Automatic Inventory Deduction

The system calculates ingredient consumption and updates inventory automatically.

### Step 7: AI Insights

SmartPantry generates forecasts, meal suggestions, and operational insights for managers.

---

## Technology Stack

### Frontend

* React
* TypeScript
* Vite

### Backend & Database

* Supabase
* PostgreSQL

### AI & Integrations

* ElevenLabs (Voice Reports)
* RevenueCat (Subscription Management)

### Deployment

* Netlify

### Development Platform

* Bolt.new

---

## Challenges Faced

* Integrating voice-based functionality with ElevenLabs
* Building accurate recipe-to-inventory deduction logic
* Managing real-time inventory updates
* Designing a scalable multi-branch architecture
* Creating an intuitive experience for both restaurant managers and staff

---

## Future Enhancements

* WhatsApp-based notifications
* AI-powered supplier recommendations
* Advanced analytics dashboard
* Mobile application support
* Automated purchase order generation
* Smart inventory anomaly detection

---

## Impact

SmartPantry was inspired by real operational challenges faced in a family-owned restaurant business.

The goal is simple:

Help restaurant owners reduce wastage, improve inventory visibility, save time, and make smarter decisions through automation and AI.

SmartPantry is not just a project—it is a practical solution built for real-world restaurant operations.

---

## Developed By

Arbaj Pathan

Built with ❤️ using Bolt.new and AI-powered development tools.

