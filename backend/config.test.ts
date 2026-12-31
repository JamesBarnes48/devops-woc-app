import { describe, expect, it, vi } from "vitest";
import { getEnvConfig, loadAppConfig } from "./config.ts";

describe("getEnvConfig", () => {
    it("returns default values when env vars are unset", () => {
        expect(getEnvConfig({})).toEqual({
            environment: "development",
            banner: "Running in local development",
            showDebugInfo: false,
        });
    });

    it("reads values from process env", () => {
        expect(
            getEnvConfig({
                APP_ENV: "staging",
                APP_BANNER: "Staging Banner",
                SHOW_DEBUG_INFO: "true",
            })
        ).toEqual({
            environment: "staging",
            banner: "Staging Banner",
            showDebugInfo: true,
        });
    });
});

describe("loadAppConfig", () => {
    it("falls back to env config when connection string is not set", async () => {
        const env: NodeJS.ProcessEnv = {
            APP_ENV: "local",
            APP_BANNER: "Local Banner",
            SHOW_DEBUG_INFO: "true",
        };

        const config = await loadAppConfig({ env });
        expect(config).toEqual({
            environment: "local",
            banner: "Local Banner",
            showDebugInfo: true,
        });
    });

    it("loads settings from Azure App Configuration and updates env", async () => {
        const env: NodeJS.ProcessEnv = {
            AZURE_APP_CONFIG_CONNECTION_STRING: "Endpoint=https://example.azconfig.io;Id=id;Secret=secret",
            AZURE_APP_CONFIG_LABEL: "dev",
        };

        const mockClient = {
            listConfigurationSettings: vi.fn().mockImplementation(async function* () {
                yield { key: "APP_ENV", value: "dev" };
                yield { key: "APP_BANNER", value: "Welcome to DevOps WoC (Development)" };
                yield { key: "SHOW_DEBUG_INFO", value: "true" };
            }),
        };

        const config = await loadAppConfig({ env, client: mockClient });

        expect(mockClient.listConfigurationSettings).toHaveBeenCalledWith({
            labelFilter: "dev",
        });
        expect(config).toEqual({
            environment: "dev",
            banner: "Welcome to DevOps WoC (Development)",
            showDebugInfo: true,
        });
        expect(env.APP_ENV).toBe("dev");
        expect(env.APP_BANNER).toBe("Welcome to DevOps WoC (Development)");
        expect(env.SHOW_DEBUG_INFO).toBe("true");
    });

    it("falls back to env config if Azure App Configuration throws", async () => {
        const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
        const env: NodeJS.ProcessEnv = {
            AZURE_APP_CONFIG_CONNECTION_STRING: "Endpoint=https://example.azconfig.io;Id=id;Secret=secret",
            APP_ENV: "development",
            APP_BANNER: "Fallback Banner",
            SHOW_DEBUG_INFO: "false",
        };

        const mockClient = {
            listConfigurationSettings: vi.fn().mockImplementation(async function* () {
                throw new Error("Network error");
            }),
        };

        const config = await loadAppConfig({ env, client: mockClient });

        expect(config).toEqual({
            environment: "development",
            banner: "Fallback Banner",
            showDebugInfo: false,
        });
        expect(consoleErrorSpy).toHaveBeenCalled();
        consoleErrorSpy.mockRestore();
    });
});
