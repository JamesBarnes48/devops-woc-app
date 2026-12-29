import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDisplayMessage, getGreeting } from "./controller.js";

describe("getGreeting", () => {
    it.each([
        [0, "Good morning"],
        [5, "Good morning"],
        [11, "Good morning"],
    ])("returns %s for hour %i (morning boundaries)", (hour, expected) => {
        const date = new Date(2026, 11, 29, hour, 30, 0);
        expect(getGreeting(date)).toBe(expected);
    });

    it.each([
        [12, "Good afternoon"],
        [15, "Good afternoon"],
        [17, "Good afternoon"],
    ])("returns %s for hour %i (afternoon boundaries)", (hour, expected) => {
        const date = new Date(2026, 11, 29, hour, 0, 0);
        expect(getGreeting(date)).toBe(expected);
    });

    it.each([
        [18, "Good evening"],
        [21, "Good evening"],
        [23, "Good evening"],
    ])("returns %s for hour %i (evening boundaries)", (hour, expected) => {
        const date = new Date(2026, 11, 29, hour, 59, 59);
        expect(getGreeting(date)).toBe(expected);
    });
});

describe("getDisplayMessage", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("formats a morning display message using the mocked clock", () => {
        const fixedDate = new Date(2026, 11, 29, 9, 5, 3);
        vi.setSystemTime(fixedDate);

        const expectedTime = fixedDate.toLocaleTimeString();
        expect(getDisplayMessage()).toBe(`Good morning, the time is ${expectedTime}`);
    });

    it("switches to afternoon at exactly 12:00", () => {
        const fixedDate = new Date(2026, 11, 29, 12, 0, 0);
        vi.setSystemTime(fixedDate);

        expect(getDisplayMessage()).toBe(
            `Good afternoon, the time is ${fixedDate.toLocaleTimeString()}`
        );
    });

    it("switches to evening at exactly 18:00", () => {
        const fixedDate = new Date(2026, 11, 29, 18, 0, 0);
        vi.setSystemTime(fixedDate);

        expect(getDisplayMessage()).toBe(
            `Good evening, the time is ${fixedDate.toLocaleTimeString()}`
        );
    });

    it("uses the exact string returned by Date.prototype.toLocaleTimeString", () => {
        vi.setSystemTime(new Date(2026, 11, 29, 14, 30, 0));
        vi.spyOn(Date.prototype, "toLocaleTimeString").mockReturnValue("2:30:00 PM");

        expect(getDisplayMessage()).toBe("Good afternoon, the time is 2:30:00 PM");
    });
});