"use strict";
// C:\autoentrepreneur\halal_finder-eu\scripts\getTodayShiaEvent.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTodayShiaEventForPostIt = getTodayShiaEventForPostIt;
const shiaEvents_1 = require("./shiaEvents");
function getTodayShiaEventForPostIt(todayHijri) {
    const eventsToday = shiaEvents_1.shiaEvents.filter((e) => e.hijriDay === todayHijri.day && e.hijriMonth === todayHijri.month);
    if (eventsToday.length === 0)
        return undefined;
    return eventsToday.sort((a, b) => a.priority - b.priority)[0];
}
// Test : 10 Muharram (Achoura)
const testDate = { day: 10, month: 1 };
const testEvent = getTodayShiaEventForPostIt(testDate);
console.log("testDate:", testDate);
console.log("found:", testEvent);
// Debug optionnel : affiche tous les événements qui ont month = 1
const month1 = shiaEvents_1.shiaEvents.filter((e) => e.hijriMonth === 1);
console.log("events with month=1:", month1);
