import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { BPStatus } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getBPStatus(systolic: number, diastolic: number): BPStatus {
  if (systolic >= 140 || diastolic >= 90) return "high";
  if (systolic < 90 || diastolic < 60) return "low";
  return "normal";
}

export function getBPLabel(status: BPStatus): string {
  switch (status) {
    case "high":
      return "HIGH";
    case "low":
      return "LOW";
    case "normal":
      return "NORMAL";
  }
}

export function getBPColor(status: BPStatus): string {
  switch (status) {
    case "high":
      return "text-red-600 bg-red-50";
    case "low":
      return "text-amber-600 bg-amber-50";
    case "normal":
      return "text-emerald-600 bg-emerald-50";
  }
}

export function getBPDotColor(status: BPStatus): string {
  switch (status) {
    case "high":
      return "bg-red-500";
    case "low":
      return "bg-amber-500";
    case "normal":
      return "bg-emerald-500";
  }
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatDateShort(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(date: string | Date): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatRelativeDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning!";
  if (hour < 17) return "Good afternoon!";
  return "Good evening!";
}

export function getFullDate(): string {
  const now = new Date();
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
}

export function getDayOfWeek(): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[new Date().getDay()];
}

export function formatRecordingTime(seconds: number): string {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(seconds % 60).padStart(2, "0")
  );
}
