import { AppConfigurationClient } from '@azure/app-configuration';

export interface AppConfig {
    environment: string;
    banner: string;
    showDebugInfo: boolean;
}

type AppConfigClient = Pick<AppConfigurationClient, 'listConfigurationSettings'>;

export function getEnvConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
    return {
        environment: env.APP_ENV || 'development',
        banner: env.APP_BANNER || 'Running in local development',
        showDebugInfo: env.SHOW_DEBUG_INFO === 'true',
    };
}

export async function loadAppConfig(options?: {
    env?: NodeJS.ProcessEnv;
    client?: AppConfigClient;
}): Promise<AppConfig> {
    const env = options?.env ?? process.env;
    const config = getEnvConfig(env);
    const connectionString = env.AZURE_APP_CONFIG_CONNECTION_STRING;

    if (!connectionString && !options?.client) {
        return config;
    }

    const labelFilter = env.AZURE_APP_CONFIG_LABEL || env.APP_ENV || 'dev';

    try {
        const client = options?.client ?? new AppConfigurationClient(connectionString!);
        let loadedCount = 0;

        for await (const setting of client.listConfigurationSettings({ labelFilter })) {
            if (setting.value === undefined) {
                continue;
            }

            if (setting.key === 'APP_ENV') {
                config.environment = setting.value;
                env.APP_ENV = setting.value;
                loadedCount++;
            } else if (setting.key === 'APP_BANNER') {
                config.banner = setting.value;
                env.APP_BANNER = setting.value;
                loadedCount++;
            } else if (setting.key === 'SHOW_DEBUG_INFO') {
                config.showDebugInfo = setting.value === 'true';
                env.SHOW_DEBUG_INFO = setting.value;
                loadedCount++;
            }
        }

        console.log(
            `Loaded ${loadedCount} setting(s) from Azure App Configuration (label: ${labelFilter})`,
        );
    } catch (error) {
        console.error(
            'Failed to load settings from Azure App Configuration, falling back to environment variables:',
            error,
        );
    }

    return config;
}
