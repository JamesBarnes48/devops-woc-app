### outputs.tf
# outputs.tf exposes the values terraform creates or reads after 'apply'
# useful for CI pipelines for example, app_configuration_endpoint can be saved to an environment variable for use later in the job

output "resource_group_name" {
  description = "Name of the managed Azure Resource Group"
  value       = azurerm_resource_group.rg.name
}

output "app_configuration_endpoint" {
  description = "Endpoint URL of the Azure App Configuration store"
  value       = azurerm_app_configuration.config.endpoint
}

output "app_configuration_connection_string" {
  description = "Read-only connection string for the Azure App Configuration store"
  value       = azurerm_app_configuration.config.primary_read_key[0].connection_string
  sensitive   = true
}

output "app_config_values" {
  description = "Key-value pairs managed in Azure App Configuration"
  value = {
    APP_ENV         = azurerm_app_configuration_key.app_env.value
    APP_BANNER      = azurerm_app_configuration_key.app_banner.value
    SHOW_DEBUG_INFO = azurerm_app_configuration_key.show_debug_info.value
  }
}

output "acr_name" {
  description = "Name of the Azure Container Registry"
  value       = azurerm_container_registry.acr.name
}

output "acr_login_server" {
  description = "Login server URL of the Azure Container Registry"
  value       = azurerm_container_registry.acr.login_server
}
