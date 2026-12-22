"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type SiteLanguage = "en" | "bn";
export type SiteTheme = "light" | "dark";

const translations: Record<string, string> = {
  "Home": "হোম",
  "Harvest Batches": "ফসলের ব্যাচ",
  "Harvest Assistant": "ফসল সহায়ক",
  "About": "পরিচিতি",
  "Fruit": "ফল",
  "Vegetable": "সবজি",
  "Rice & Grain": "চাল ও শস্য",
  "Fish": "মাছ",
  "Honey & Dairy": "মধু ও দুগ্ধজাত",
  "Spice": "মসলা",
  "Login": "লগইন",
  "Join KrishiHaat": "কৃষিহাটে যোগ দিন",
  "Dashboard": "ড্যাশবোর্ড",
  "Logout": "লগআউট",
  "Operator": "পরিচালক",
  "Admin": "অ্যাডমিন",
  "Grown with care": "যত্নে উৎপাদিত",
  "Switch to Bangla": "বাংলায় পরিবর্তন করুন",
  "Switch to English": "ইংরেজিতে পরিবর্তন করুন",
  "Switch to dark mode": "ডার্ক মোড চালু করুন",
  "Switch to light mode": "লাইট মোড চালু করুন",
  "Fresh from Bangladesh": "বাংলাদেশের সতেজ ফসল",
  "Direct": "সরাসরি",
  "Seasonal": "মৌসুমি",
  "Local": "স্থানীয়",
  "Pre-order this season's harvest,": "এই মৌসুমের ফসল আগেই অর্ডার করুন,",
  "straight from the farmer.": "সরাসরি কৃষকের কাছ থেকে।",
  "Know where your food comes from. Discover upcoming harvests, reserve fresh produce directly from local farmers, and support the people who grow it.": "আপনার খাবারের উৎস জানুন। আসন্ন ফসল দেখুন, স্থানীয় কৃষকের কাছ থেকে সতেজ পণ্য সংরক্ষণ করুন এবং যারা ফসল ফলান তাদের পাশে থাকুন।",
  "Browse Harvests": "ফসল দেখুন",
  "Sell Your Harvest": "আপনার ফসল বিক্রি করুন",
  "from local farmers": "স্থানীয় কৃষকের কাছ থেকে",
  "harvests, pre-ordered": "আগাম অর্ডারের ফসল",
  "grown in Bangladesh": "বাংলাদেশে উৎপাদিত",
  "The season is growing": "ফসলের মৌসুম চলছে",
  "Picked for your table": "আপনার টেবিলের জন্য বাছাই করা",
  "From farm to home": "খামার থেকে ঘরে",
  "Previous story step": "আগের ধাপ",
  "Next story step": "পরের ধাপ",
  "Show story step": "ধাপ দেখুন",
  "Farm-to-home story steps": "খামার থেকে ঘরে যাত্রার ধাপ",
  "Fresh opportunities": "সতেজ সম্ভাবনা",
  "Open harvest batches": "উন্মুক্ত ফসলের ব্যাচ",
  "Reserve what's growing now, directly from the farms bringing it to your table.": "এখন যে ফসল বেড়ে উঠছে তা সরাসরি খামার থেকে আগাম সংরক্ষণ করুন।",
  "Explore all harvests": "সব ফসল দেখুন",
  "The next harvest is growing": "পরবর্তী ফসল বেড়ে উঠছে",
  "There are no open batches yet. Check back soon for fresh local produce.": "এখনও কোনো ব্যাচ খোলা নেই। স্থানীয় সতেজ ফসলের জন্য পরে আবার দেখুন।",
  "Simple from start to finish": "শুরু থেকে শেষ পর্যন্ত সহজ",
  "How KrishiHaat works": "কৃষিহাট যেভাবে কাজ করে",
  "A straightforward way to plan for fresh food and support the people who grow it.": "সতেজ খাবারের পরিকল্পনা এবং কৃষকের পাশে থাকার সহজ উপায়।",
  "Choose a harvest": "ফসল বেছে নিন",
  "Explore open batches and pick produce grown by local farmers.": "খোলা ব্যাচ দেখুন এবং স্থানীয় কৃষকের ফলানো পণ্য বেছে নিন।",
  "Pre-order in kg": "কেজিতে আগাম অর্ডার",
  "Choose the amount you need while the harvest is still growing.": "ফসল বেড়ে ওঠার সময়ই আপনার প্রয়োজনীয় পরিমাণ বেছে নিন।",
  "Pay securely": "নিরাপদে পেমেন্ট করুন",
  "Place your order with a clear price and a secure checkout.": "স্পষ্ট মূল্য ও নিরাপদ চেকআউটে অর্ডার সম্পন্ন করুন।",
  "Get it delivered after harvest": "ফসল কাটার পর ডেলিভারি নিন",
  "Your fresh produce is delivered after it has been harvested.": "ফসল কাটার পর আপনার সতেজ পণ্য পৌঁছে দেওয়া হবে।",
  "A closer connection to your food": "আপনার খাবারের আরও কাছের সংযোগ",
  "Good food begins with the people who grow it.": "ভালো খাবারের শুরু যারা তা ফলান তাদের হাত ধরে।",
  "KrishiHaat brings farmers and buyers closer, making it easier to plan around the season and know where your next harvest comes from.": "কৃষিহাট কৃষক ও ক্রেতাকে কাছে আনে, মৌসুম অনুযায়ী পরিকল্পনা সহজ করে এবং আপনার পরবর্তী ফসলের উৎস জানায়।",
  "Find your next harvest": "পরবর্তী ফসল খুঁজুন",
  "Know its source": "উৎস জানুন",
  "See the farm and district behind the food you bring home.": "আপনার ঘরে আনা খাবারের খামার ও জেলা সম্পর্কে জানুন।",
  "Fresh by the season": "মৌসুমের সতেজতা",
  "Choose produce based on upcoming local harvests.": "আসন্ন স্থানীয় ফসল অনুযায়ী পণ্য বেছে নিন।",
  "Support local growers": "স্থানীয় কৃষকের পাশে থাকুন",
  "Your pre-order helps farmers plan for a more confident harvest.": "আপনার আগাম অর্ডার কৃষককে আত্মবিশ্বাসের সঙ্গে ফসলের পরিকল্পনা করতে সাহায্য করে।",
  "Straight from local farms": "সরাসরি স্থানীয় খামার থেকে",
  "Harvest batches": "ফসলের ব্যাচ",
  "Explore upcoming harvests, meet the farms behind them, and find fresh produce for your table.": "আসন্ন ফসল দেখুন, খামারগুলোর সঙ্গে পরিচিত হন এবং আপনার টেবিলের জন্য সতেজ পণ্য খুঁজুন।",
  "Search and filter harvests": "ফসল খুঁজুন ও বাছাই করুন",
  "Search by batch title or crop": "ব্যাচের নাম বা ফসল দিয়ে খুঁজুন",
  "Search crops or harvests": "ফসল বা ব্যাচ খুঁজুন",
  "All crop categories": "সব ফসলের ধরন",
  "All districts": "সব জেলা",
  "Sort harvest batches": "ফসলের ব্যাচ সাজান",
  "Newest harvests": "নতুন ফসল",
  "Price: Low to High": "দাম: কম থেকে বেশি",
  "Price: High to Low": "দাম: বেশি থেকে কম",
  "Harvest Date: Soonest": "ফসলের তারিখ: নিকটতম",
  "Search": "খুঁজুন",
  "Clear filters": "ফিল্টার মুছুন",
  "No harvests match these filters": "এই ফিল্টারে কোনো ফসল পাওয়া যায়নি",
  "No open harvests just yet": "এখনও কোনো ফসল খোলা হয়নি",
  "Try another search or clear the filters to see all open harvests.": "অন্যভাবে খুঁজুন অথবা সব খোলা ফসল দেখতে ফিল্টার মুছুন।",
  "Farmers are preparing for the next season. Please check back soon for fresh local harvests.": "কৃষকেরা পরবর্তী মৌসুমের প্রস্তুতি নিচ্ছেন। স্থানীয় সতেজ ফসলের জন্য পরে আবার দেখুন।",
  "Return home": "হোমে ফিরুন",
  "Showing {start}–{end} of {total} open harvests": "মোট {total}টি খোলা ফসলের মধ্যে {start}–{end} দেখানো হচ্ছে",
  "Harvest batch pages": "ফসলের ব্যাচের পৃষ্ঠা",
  "Page {page}": "পৃষ্ঠা {page}",
  "Open profile menu": "প্রোফাইল মেনু খুলুন",
  "Previous": "আগের",
  "Next": "পরের",
  "Sold Out": "বিক্রি শেষ",
  "Sold out": "বিক্রি শেষ",
  "Open": "খোলা",
  "Price / kg": "দাম / কেজি",
  "Available": "মজুত",
  "No reviews yet": "এখনও কোনো রিভিউ নেই",
  "({count} reviews)": "({count}টি রিভিউ)",
  "Farm: {farmName}": "খামার: {farmName}",
  "Harvest {date}": "ফসল: {date}",
  "View Details": "বিস্তারিত দেখুন",
  "All harvests": "সব ফসল",
  "Open for pre-order": "আগাম অর্ডারের জন্য খোলা",
  "Price per kilogram": "প্রতি কেজির দাম",
  "Harvest date": "ফসলের তারিখ",
  "Harvest availability": "ফসলের মজুত",
  "Harvest amount reserved": "সংরক্ষিত ফসলের পরিমাণ",
  "{cropName} grown with care by {farmName}.": "{farmName}-এর যত্নে উৎপাদিত {cropName}।",
  "{available} kg of {total} kg": "{total} কেজির মধ্যে {available} কেজি",
  "{reserved} kg reserved so far": "এখন পর্যন্ত {reserved} কেজি সংরক্ষিত",
  "Minimum order": "সর্বনিম্ন অর্ডার",
  "Delivery charge": "ডেলিভারি চার্জ",
  "Meet the grower": "কৃষকের সঙ্গে পরিচিত হোন",
  "Farm and operator": "খামার ও পরিচালনাকারী",
  "Farm": "খামার",
  "District": "জেলা",
  "Harvest details provided by the farm operator.": "ফসলের তথ্য খামার পরিচালনাকারী দিয়েছেন।",
  "Gemini-powered buyer help": "জেমিনি-চালিত ক্রেতা সহায়তা",
  "Ask about open harvests, quantities, districts, prices, or simple storage tips. Answers about availability use current KrishiHaat listings.": "খোলা ফসল, পরিমাণ, জেলা, দাম বা সংরক্ষণের সহজ উপায় জানতে চান। মজুতের উত্তর কৃষিহাটের বর্তমান তালিকা থেকে দেওয়া হয়।",
  "Ask about this season's harvest": "এই মৌসুমের ফসল সম্পর্কে জানুন",
  "A KrishiHaat buyer assistant": "কৃষিহাটের ক্রেতা সহায়ক",
  "Checking your sign-in…": "আপনার সাইন-ইন যাচাই হচ্ছে…",
  "Sign in as a buyer to chat": "চ্যাট করতে ক্রেতা হিসেবে সাইন-ইন করুন",
  "The assistant uses current harvest listings to help with buyer questions.": "ক্রেতার প্রশ্নে সহায়তা করতে এই সহায়ক বর্তমান ফসলের তালিকা ব্যবহার করে।",
  "Sign in": "সাইন-ইন",
  "Hi! Tell me what you're looking for and I'll check the current open harvests for you.": "হ্যালো! আপনি কী খুঁজছেন বলুন, আমি বর্তমান খোলা ফসল দেখে জানাব।",
  "AI suggestions are based on current listings. Confirm availability and details on the": "এআই পরামর্শ বর্তমান তালিকার ভিত্তিতে। মজুত ও বিস্তারিত নিশ্চিত করুন",
  "harvest batches page": "ফসলের ব্যাচ পৃষ্ঠায়",
  "Your farm's average rating": "আপনার খামারের গড় রেটিং",
  "Log in to KrishiHaat": "কৃষিহাটে লগইন করুন",
  "Welcome back": "আবার স্বাগতম",
  "Sign in to manage your account and keep up with the harvest.": "অ্যাকাউন্ট পরিচালনা ও ফসলের খবর পেতে সাইন-ইন করুন।",
  "Continue with Google": "গুগল দিয়ে চালিয়ে যান",
  "or email": "অথবা ইমেইল",
  "Password": "পাসওয়ার্ড",
  "Enter your password": "আপনার পাসওয়ার্ড লিখুন",
  "Log in": "লগইন",
  "New to KrishiHaat?": "কৃষিহাটে নতুন?",
  "Create an account": "অ্যাকাউন্ট তৈরি করুন",
  "Join the harvest": "ফসলের সঙ্গে যুক্ত হোন",
  "Create your account": "আপনার অ্যাকাউন্ট তৈরি করুন",
  "Connect with local harvests as a buyer, or grow your farmer group with KrishiHaat.": "ক্রেতা হিসেবে স্থানীয় ফসলের সঙ্গে যুক্ত হোন অথবা কৃষিহাটে আপনার কৃষক দলকে এগিয়ে নিন।",
  "I'm joining as": "আমি যুক্ত হচ্ছি",
  "User": "ব্যবহারকারী",
  "Farmer group": "কৃষক দল",
  "Full name": "পূর্ণ নাম",
  "Your full name": "আপনার পূর্ণ নাম",
  "Create a strong password": "শক্তিশালী পাসওয়ার্ড তৈরি করুন",
  "At least 6 characters, with uppercase and lowercase letters.": "কমপক্ষে ৬ অক্ষর; বড় ও ছোট হাতের অক্ষর থাকতে হবে।",
  "Phone number": "ফোন নম্বর",
  "Select your district": "আপনার জেলা বেছে নিন",
  "Farm / group name": "খামার / দলের নাম",
  "Creating your account...": "অ্যাকাউন্ট তৈরি হচ্ছে...",
  "Create account": "অ্যাকাউন্ট তৈরি করুন",
  "Already have an account?": "আগে থেকেই অ্যাকাউন্ট আছে?",
  "Back to KrishiHaat": "কৃষিহাটে ফিরে যান",
  "Explore KrishiHaat": "কৃষিহাট ঘুরে দেখুন",
  "Browse by crop": "ফসল অনুযায়ী দেখুন",
  "Get in touch": "যোগাযোগ করুন",
  "Questions about a harvest? We'd love to hear from you.": "ফসল সম্পর্কে প্রশ্ন আছে? আমাদের সঙ্গে যোগাযোগ করুন।",
  "Fresh from the source": "সরাসরি উৎস থেকে সতেজ",
  "A better harvest starts with a closer connection.": "আরও ভালো ফসলের শুরু আরও কাছের সংযোগে।",
  "Meet the farmers behind your food and reserve what is coming into season.": "আপনার খাবারের পেছনের কৃষকদের সঙ্গে পরিচিত হোন এবং মৌসুমের ফসল সংরক্ষণ করুন।",
  "Explore harvests": "ফসল দেখুন",
  "Follow along": "আমাদের অনুসরণ করুন",
  "Grown with care. Shared with trust.": "যত্নে উৎপাদিত, বিশ্বাসের সঙ্গে ভাগ করা।",
  "I need 10 kg of mango around Dhaka.": "ঢাকার আশেপাশে ১০ কেজি আম চাই।",
  "Which open harvests are available this month?": "এই মাসে কোন ফসলের ব্যাচ খোলা আছে?",
  "How should I store fresh tomatoes?": "সতেজ টমেটো কীভাবে সংরক্ষণ করব?",
  "Write a clear description for buyers.": "ক্রেতাদের জন্য একটি স্পষ্ট বিবরণ লিখুন।",
  "Checking current harvests…": "বর্তমান ফসল দেখা হচ্ছে…",
  "Ask the Harvest Assistant": "ফসল সহায়ককে জিজ্ঞাসা করুন",
  "What are you looking for?": "আপনি কী খুঁজছেন?",
  "Send question": "প্রশ্ন পাঠান",
  "Farm rating {rating} out of 5 from {count} reviews": "{count}টি রিভিউ থেকে খামারের রেটিং ৫-এর মধ্যে {rating}",
  "{rating} / 5 farm rating ({count} reviews)": "খামারের রেটিং {rating} / ৫ ({count}টি রিভিউ)",
  "The farm has no reviews yet": "খামারের এখনও কোনো রিভিউ নেই",
  "Search filters": "অনুসন্ধানের ফিল্টার",
  "Filter by crop category": "ফসলের ধরন অনুযায়ী বাছুন",
  "Filter by district": "জেলা অনুযায়ী বাছুন",
  "View harvest details": "ফসলের বিস্তারিত দেখুন",
  "No harvests": "কোনো ফসল নেই",
  "Enter a valid email address.": "সঠিক ইমেইল ঠিকানা লিখুন।",
  "Enter your password.": "আপনার পাসওয়ার্ড লিখুন।",
  "Hide password": "পাসওয়ার্ড লুকান",
  "Show password": "পাসওয়ার্ড দেখান",
  "Enter your full name.": "আপনার পূর্ণ নাম লিখুন।",
  "Use at least 6 characters.": "কমপক্ষে ৬টি অক্ষর ব্যবহার করুন।",
  "Add at least one uppercase letter.": "অন্তত একটি বড় হাতের অক্ষর দিন।",
  "Add at least one lowercase letter.": "অন্তত একটি ছোট হাতের অক্ষর দিন।",
  "Choose your district.": "আপনার জেলা বেছে নিন।",
  "Enter your farm or group name.": "আপনার খামার বা দলের নাম লিখুন।",
  "Buyer": "ক্রেতা",
  "Select an active crop": "সক্রিয় ফসল বেছে নিন",
  "Choose your district": "আপনার জেলা বেছে নিন",
  "Email address": "ইমেইল ঠিকানা",
  "Phone": "ফোন",
  "Name": "নাম",
  "Pre-order Now": "এখনই আগাম অর্ডার করুন",
  "Quantity (kg)": "পরিমাণ (কেজি)",
  "Total to pay": "মোট পরিশোধ",
  "Continue to SSLCommerz": "SSLCommerz-এ চালিয়ে যান",
  "Cancel": "বাতিল",
  "Submit review": "রিভিউ জমা দিন",
  "Rate this harvest": "এই ফসলের রেটিং দিন",
  "Short review": "সংক্ষিপ্ত রিভিউ",
  "Invoice PDF": "ইনভয়েস PDF",
  "About KrishiHaat": "কৃষিহাট সম্পর্কে",
  "Harvests are temporarily unavailable. Please try again soon.": "ফসলের তালিকা আপাতত পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।",
  "Could not load harvests right now. Please try again soon.": "এখন ফসলের তালিকা লোড করা যায়নি। পরে আবার চেষ্টা করুন।",
  "Harvest data is currently unavailable.": "ফসলের তথ্য আপাতত পাওয়া যাচ্ছে না।",
  "Harvest filters are temporarily unavailable.": "ফসলের ফিল্টার আপাতত পাওয়া যাচ্ছে না।",
  "Could not load harvest filters right now.": "এখন ফসলের ফিল্টার লোড করা যায়নি।",
  "Checking your account...": "আপনার অ্যাকাউন্ট যাচাই হচ্ছে...",
  "We couldn't verify your account. Refresh the page and try again.": "আপনার অ্যাকাউন্ট যাচাই করা যায়নি। পৃষ্ঠা রিফ্রেশ করে আবার চেষ্টা করুন।",
  "Pre-orders are available to buyer accounts only.": "শুধু ক্রেতা অ্যাকাউন্ট থেকে আগাম অর্ডার করা যায়।",
  "Buyer and delivery details": "ক্রেতা ও ডেলিভারির তথ্য",
  "Delivery District": "ডেলিভারির জেলা",
  "Delivery Address": "ডেলিভারির ঠিকানা",
  "House, road, area, and any delivery instructions": "বাড়ি, সড়ক, এলাকা ও ডেলিভারি নির্দেশনা",
  "Enter a whole number of kilograms.": "কেজির পূর্ণ সংখ্যা লিখুন।",
  "The minimum order is {kg} kg.": "সর্বনিম্ন অর্ডার {kg} কেজি।",
  "Only {kg} kg are available.": "মাত্র {kg} কেজি মজুত আছে।",
  "{kg} kg available · minimum {minimum} kg": "{kg} কেজি মজুত · সর্বনিম্ন {minimum} কেজি",
  "Harvest subtotal": "ফসলের উপমোট",
  "Starting secure payment...": "নিরাপদ পেমেন্ট শুরু হচ্ছে...",
  "Log in to pre-order": "আগাম অর্ডার করতে লগইন করুন",
  "SSLCommerz": "SSLCommerz",
  "Payment method": "পেমেন্ট পদ্ধতি",
  "Pay using SSLCommerz": "SSLCommerz দিয়ে পেমেন্ট করুন",
  "Stripe": "Stripe",
  "Pay by card using Stripe": "Stripe দিয়ে কার্ডে পেমেন্ট করুন",
  "Continue with Stripe": "Stripe-এ এগিয়ে যান",
  "Payment": "পেমেন্ট",
  "Cucumber": "শসা",
  "Mango": "আম",
  "Tomato": "টমেটো",
  "Potato": "আলু",
  "Rice": "ধান",
  "Banana": "কলা",
  "Pineapple": "আনারস",
  "Honey": "মধু",
  "Cauliflower": "ফুলকপি",
  "Lentil": "মসুর ডাল",
  "Pumpkin": "মিষ্টি কুমড়া",
  "Barguna": "বরগুনা",
  "Barishal": "বরিশাল",
  "Bhola": "ভোলা",
  "Jhalokati": "ঝালকাঠি",
  "Patuakhali": "পটুয়াখালী",
  "Pirojpur": "পিরোজপুর",
  "Bandarban": "বান্দরবান",
  "Brahmanbaria": "ব্রাহ্মণবাড়িয়া",
  "Chandpur": "চাঁদপুর",
  "Chattogram": "চট্টগ্রাম",
  "Cumilla": "কুমিল্লা",
  "Cox's Bazar": "কক্সবাজার",
  "Feni": "ফেনী",
  "Khagrachhari": "খাগড়াছড়ি",
  "Lakshmipur": "লক্ষ্মীপুর",
  "Noakhali": "নোয়াখালী",
  "Rangamati": "রাঙামাটি",
  "Dhaka": "ঢাকা",
  "Faridpur": "ফরিদপুর",
  "Gazipur": "গাজীপুর",
  "Gopalganj": "গোপালগঞ্জ",
  "Kishoreganj": "কিশোরগঞ্জ",
  "Madaripur": "মাদারীপুর",
  "Manikganj": "মানিকগঞ্জ",
  "Munshiganj": "মুন্সিগঞ্জ",
  "Narayanganj": "নারায়ণগঞ্জ",
  "Narsingdi": "নরসিংদী",
  "Rajbari": "রাজবাড়ী",
  "Shariatpur": "শরীয়তপুর",
  "Tangail": "টাঙ্গাইল",
  "Bagerhat": "বাগেরহাট",
  "Chuadanga": "চুয়াডাঙ্গা",
  "Jashore": "যশোর",
  "Jhenaidah": "ঝিনাইদহ",
  "Khulna": "খুলনা",
  "Kushtia": "কুষ্টিয়া",
  "Magura": "মাগুরা",
  "Meherpur": "মেহেরপুর",
  "Narail": "নড়াইল",
  "Satkhira": "সাতক্ষীরা",
  "Jamalpur": "জামালপুর",
  "Mymensingh": "ময়মনসিংহ",
  "Netrokona": "নেত্রকোনা",
  "Sherpur": "শেরপুর",
  "Bogura": "বগুড়া",
  "Joypurhat": "জয়পুরহাট",
  "Naogaon": "নওগাঁ",
  "Natore": "নাটোর",
  "Chapainawabganj": "চাঁপাইনবাবগঞ্জ",
  "Pabna": "পাবনা",
  "Rajshahi": "রাজশাহী",
  "Sirajganj": "সিরাজগঞ্জ",
  "Dinajpur": "দিনাজপুর",
  "Gaibandha": "গাইবান্ধা",
  "Kurigram": "কুড়িগ্রাম",
  "Lalmonirhat": "লালমনিরহাট",
  "Nilphamari": "নীলফামারী",
  "Panchagarh": "পঞ্চগড়",
  "Rangpur": "রংপুর",
  "Thakurgaon": "ঠাকুরগাঁও",
  "Habiganj": "হবিগঞ্জ",
  "Moulvibazar": "মৌলভীবাজার",
  "Sunamganj": "সুনামগঞ্জ",
  "Sylhet": "সিলেট",
  "Our story": "আমাদের গল্প",
  "A closer connection to the food we share.": "আমাদের খাবারের সঙ্গে আরও নিবিড় সংযোগ।",
  "KrishiHaat helps people discover seasonal harvests and pre-order from local farm operators, bringing clearer information to the journey from field to home.": "কৃষিহাট মানুষকে মৌসুমি ফসল খুঁজে পেতে এবং স্থানীয় খামার পরিচালনাকারীদের কাছ থেকে আগাম অর্ডার করতে সাহায্য করে, মাঠ থেকে ঘর পর্যন্ত যাত্রায় আরও স্পষ্ট তথ্য দেয়।",
  "Become a grower": "কৃষক হিসেবে যুক্ত হোন",
  "Seasonal produce": "মৌসুমি পণ্য",
  "Clear batch details": "ব্যাচের স্পষ্ট তথ্য",
  "Local farm operators": "স্থানীয় খামার পরিচালনাকারী",
  "Rooted in Bangladesh": "বাংলাদেশের মাটিতে শিকড়",
  "Good food starts with knowing where it grows.": "ভালো খাবারের শুরু কোথায় ফলেছে তা জানার মাধ্যমে।",
  "Season by season": "মৌসুমে মৌসুমে",
  "Discover what local farms are preparing.": "স্থানীয় খামারগুলো কী প্রস্তুত করছে তা জানুন।",
  "Why KrishiHaat": "কেন কৃষিহাট",
  "A more thoughtful way to find your next harvest.": "পরবর্তী ফসল খুঁজে পাওয়ার আরও চিন্তাশীল উপায়।",
  "Food connects people, places, and seasons. We make it easier to see the story behind a harvest before it reaches your table.": "খাবার মানুষ, স্থান ও ঋতুকে যুক্ত করে। ফসল আপনার টেবিলে পৌঁছানোর আগেই তার পেছনের গল্প জানতে আমরা সহজ পথ তৈরি করি।",
  "Clarity at every step": "প্রতিটি ধাপে স্বচ্ছতা",
  "See the harvest, farm, district, timing, quantity, and price before you place an order.": "অর্ডারের আগে ফসল, খামার, জেলা, সময়, পরিমাণ ও দাম দেখে নিন।",
  "Rooted in the season": "মৌসুমের সঙ্গে সংযুক্ত",
  "Explore what local farms are preparing, and plan around the harvest rather than the guesswork.": "স্থানীয় খামারগুলো কী প্রস্তুত করছে দেখুন, অনুমানের বদলে ফসলের মৌসুম অনুযায়ী পরিকল্পনা করুন।",
  "Closer to the grower": "কৃষকের আরও কাছে",
  "Bring buyers and farm operators into a more direct, thoughtful connection.": "ক্রেতা ও খামার পরিচালনাকারীদের আরও সরাসরি ও অর্থবহ সংযোগে আনুন।",
  "From discovery to delivery": "খোঁজ থেকে ডেলিভারি",
  "A clear path from farm to table.": "খামার থেকে টেবিল পর্যন্ত সহজ যাত্রা।",
  "Explore, choose, and follow your order with the details you need along the way.": "প্রয়োজনীয় তথ্যসহ ফসল দেখুন, বেছে নিন এবং অর্ডারের অগ্রগতি অনুসরণ করুন।",
  "Discover a harvest": "ফসল খুঁজুন",
  "Browse upcoming produce and learn where it is being grown.": "আসন্ন ফসল দেখুন এবং কোথায় উৎপাদিত হচ্ছে জানুন।",
  "Choose what you need": "আপনার প্রয়োজন বেছে নিন",
  "Select an available quantity and review the total before checkout.": "মজুত পরিমাণ বেছে নিয়ে চেকআউটের আগে মোট মূল্য দেখুন।",
  "Place your order": "অর্ডার করুন",
  "Complete checkout through the available secure payment options.": "নিরাপদ পেমেন্ট পদ্ধতিতে চেকআউট সম্পন্ন করুন।",
  "Follow it to your table": "আপনার টেবিল পর্যন্ত অনুসরণ করুন",
  "Keep track of your order as it moves through the harvest journey.": "ফসলের যাত্রায় আপনার অর্ডারের অবস্থা জেনে রাখুন।",
  "For buyers": "ক্রেতাদের জন্য",
  "Know what you’re bringing home.": "আপনি ঘরে কী আনছেন তা জানুন।",
  "Browse harvests by crop and district, compare batch details, and reserve an amount that fits your needs.": "ফসল ও জেলা অনুযায়ী খুঁজুন, ব্যাচের তথ্য তুলনা করুন এবং প্রয়োজনমতো পরিমাণ সংরক্ষণ করুন।",
  "Browse harvests": "ফসল দেখুন",
  "For growers": "কৃষকদের জন্য",
  "Give your next harvest a place to be found.": "আপনার পরবর্তী ফসলকে খুঁজে পাওয়ার সুযোগ দিন।",
  "Create a clear listing for your farm, share what is coming into season, and connect with people looking for local produce.": "খামারের জন্য স্পষ্ট তালিকা তৈরি করুন, মৌসুমে আসা ফসলের তথ্য দিন এবং স্থানীয় পণ্য খুঁজছেন এমন মানুষের সঙ্গে যুক্ত হোন।",
  "Join as a grower": "কৃষক হিসেবে যুক্ত হোন",
  "Your next harvest starts here": "আপনার পরবর্তী ফসলের শুরু এখানে",
  "Find something good, growing close to home.": "আপনার কাছেই বেড়ে ওঠা ভালো ফসল খুঁজুন।",
  "Grown across Bangladesh": "বাংলাদেশজুড়ে উৎপাদিত",
  "Crops in season": "মৌসুমি ফসল",
  "Explore crops that are in season in Bangladesh this month.": "এই মাসে বাংলাদেশে মৌসুমে থাকা ফসলগুলো দেখুন।",
  "Crops are being added": "ফসলের তালিকা তৈরি হচ্ছে",
  "Please check back soon to explore local produce.": "স্থানীয় পণ্য দেখতে শিগগিরই আবার আসুন।",
  "No crops are in season right now.": "এখন কোনো ফসলের মৌসুম চলছে না।",
  "Check back as seasons change.": "মৌসুম পরিবর্তনের সময় আবার দেখুন।",
  "Season: {season}": "মৌসুম: {season}",
  "Himsagar Mango": "হিমসাগর আম",
  "Lychee": "লিচু",
  "Chinigura Rice": "চিনিগুঁড়া চাল",
  "Sundarbans Honey": "সুন্দরবনের মধু",
  "Year-round": "সারা বছর",
  "May to July": "মে থেকে জুলাই",
  "May to June": "মে থেকে জুন",
  "June to September": "জুন থেকে সেপ্টেম্বর",
  "November to March": "নভেম্বর থেকে মার্চ",
  "December to March": "ডিসেম্বর থেকে মার্চ",
  "December to February": "ডিসেম্বর থেকে ফেব্রুয়ারি",
  "November to January": "নভেম্বর থেকে জানুয়ারি",
  "April to June": "এপ্রিল থেকে জুন",
};

type SitePreferences = {
  language: SiteLanguage;
  theme: SiteTheme;
  setLanguage: (language: SiteLanguage) => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
  t: (text: string) => string;
};

const SitePreferencesContext = createContext<SitePreferences | null>(null);

export function SitePreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SiteLanguage>("en");
  const [theme, setThemeState] = useState<SiteTheme>("light");
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const readPreferences = () => {
      const nextLanguage =
        window.localStorage.getItem("krishihaat-language") === "bn" ? "bn" : "en";
      const storedTheme = window.localStorage.getItem("krishihaat-theme");
      const nextTheme =
        storedTheme === "dark" || storedTheme === "light"
          ? storedTheme
          : window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";

      setLanguageState(nextLanguage);
      setThemeState(nextTheme);
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      document.documentElement.style.colorScheme = nextTheme;
      document.documentElement.dataset.theme = nextTheme;
    };

    const mountedFrame = window.requestAnimationFrame(() => {
      readPreferences();
      setHasMounted(true);
    });
    window.addEventListener("krishihaat-preferences-change", readPreferences);
    window.addEventListener("storage", readPreferences);
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", readPreferences);
    return () => {
      window.cancelAnimationFrame(mountedFrame);
      window.removeEventListener("krishihaat-preferences-change", readPreferences);
      window.removeEventListener("storage", readPreferences);
      mediaQuery.removeEventListener("change", readPreferences);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.classList.toggle("lang-bn", language === "bn");
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setLanguage = useCallback((next: SiteLanguage) => {
    setLanguageState(next);
    window.localStorage.setItem("krishihaat-language", next);
    window.dispatchEvent(new Event("krishihaat-preferences-change"));
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "bn" : "en");
  }, [language, setLanguage]);

  const toggleTheme = useCallback(() => {
    const next = theme === "light" ? "dark" : "light";
    setThemeState(next);
    window.localStorage.setItem("krishihaat-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next;
    document.documentElement.dataset.theme = next;
    window.dispatchEvent(new Event("krishihaat-preferences-change"));
  }, [theme]);

  const value = useMemo<SitePreferences>(
    () => ({
      language,
      theme,
      setLanguage,
      toggleLanguage,
      toggleTheme,
      t: (text) => hasMounted && language === "bn" ? translations[text] ?? text : text,
    }),
    [language, setLanguage, theme, toggleLanguage, toggleTheme, hasMounted],
  );

  return (
    <SitePreferencesContext.Provider value={value}>
      {children}
    </SitePreferencesContext.Provider>
  );
}

export function useSitePreferences() {
  const value = useContext(SitePreferencesContext);
  if (!value) {
    throw new Error("useSitePreferences must be used within SitePreferencesProvider.");
  }
  return value;
}
